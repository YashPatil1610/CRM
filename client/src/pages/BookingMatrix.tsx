import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, money } from "../api";
import { Card } from "../components/ui";

const ACCENT = "#b91c1c";

function tomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function BookingMatrix() {
  const navigate = useNavigate();
  const { data: svc } = useQuery({ queryKey: ["services"], queryFn: api.services });
  const [bandId, setBandId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [reg, setReg] = useState("");
  const [date, setDate] = useState(tomorrowStr());
  const [hour, setHour] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: slots } = useQuery({ queryKey: ["slots", date], queryFn: () => api.slots(date) });

  const band = svc?.bands.find((b) => b.id === bandId) ?? svc?.bands.find((b) => b.name === "HUV") ?? svc?.bands[0] ?? null;

  const cart = useMemo(() => {
    if (!svc || !band) return [];
    const all = svc.groups.flatMap((g) => g.services);
    return all.filter((s) => picked.has(s.id)).map((s) => ({ ...s, price: s.pricesByBand[band.name] }));
  }, [svc, band, picked]);
  const subtotal = cart.reduce((a, c) => a + c.price, 0);
  const total = Math.round(subtotal * 1.18);

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function submit(confirm: boolean) {
    if (!band || !customerName || !phone || !reg || !make || !model || cart.length === 0) {
      setError("Fill in customer, vehicle and at least one service.");
      return;
    }
    if (!confirm) {
      window.alert(`Quote for ${customerName}\n${make} ${model} (${band.name}) · ${reg}\n\nTotal: ${money(total)} incl. GST\n\n(Not booked — this is a quote only.)`);
      return;
    }
    if (hour == null) {
      setError("Pick a time slot to confirm the booking.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const slotLabel = slots?.find((s) => s.hour === hour)?.time ?? "";
      const result = await api.createBooking({
        customerName,
        phone,
        vehicle: { make, model, regNumber: reg, carBandId: band.id },
        serviceIds: [...picked],
        date,
        hour,
        slotLabel,
      });
      const jobId = (result as any).job.id as string;
      navigate(`/jobs/${jobId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!svc || !band) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-.3px" }}>New booking</div>
        <div style={{ fontSize: 11.5, color: "#78716c" }}>Every band at once — quote over the phone without clicking through steps.</div>
        <Link to="/booking" style={{ marginLeft: "auto", fontSize: 11.5, color: ACCENT, fontWeight: 600 }}>
          Switch to step wizard →
        </Link>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 18, marginTop: 18, alignItems: "start" }}>
        <Card style={{ overflow: "auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `1.5fr repeat(${svc.bands.length},1fr)`,
              background: "#fafaf9",
              borderBottom: "1px solid rgba(0,0,0,.06)",
            }}
          >
            <div style={{ padding: "10px 14px", font: "600 10.5px ui-monospace,Menlo,monospace", color: "#78716c", textTransform: "uppercase" }}>
              Service
            </div>
            {svc.bands.map((b) => (
              <div
                key={b.id}
                onClick={() => setBandId(b.id)}
                style={{
                  padding: "10px 8px",
                  font: "600 10.5px ui-monospace,Menlo,monospace",
                  textAlign: "right",
                  cursor: "pointer",
                  background: band.id === b.id ? ACCENT : "transparent",
                  color: band.id === b.id ? "#fff" : "#a8a29e",
                }}
              >
                {b.name}
              </div>
            ))}
          </div>
          {svc.groups.flatMap((g) => g.services).map((s) => {
            const on = picked.has(s.id);
            return (
              <div
                key={s.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: `1.5fr repeat(${svc.bands.length},1fr)`,
                  borderBottom: "1px solid rgba(0,0,0,.05)",
                  background: on ? "rgba(185,28,28,.03)" : "transparent",
                }}
              >
                <div onClick={() => toggle(s.id)} style={{ padding: "11px 14px", display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
                  <div
                    style={{
                      width: 15,
                      height: 15,
                      flex: "none",
                      borderRadius: 4,
                      border: `1.5px solid ${on ? ACCENT : "rgba(0,0,0,.2)"}`,
                      background: on ? ACCENT : "transparent",
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 10.5, color: "#78716c", marginTop: 2 }}>{svc.groups.find((g) => g.services.includes(s))?.name}</div>
                  </div>
                </div>
                {svc.bands.map((b) => (
                  <div
                    key={b.id}
                    style={{
                      padding: "11px 8px",
                      textAlign: "right",
                      fontSize: b.id === band.id ? 12.5 : 12,
                      fontWeight: b.id === band.id ? 600 : 400,
                      color: b.id === band.id ? "#18181b" : "#a8a29e",
                      background: b.id === band.id ? "rgba(185,28,28,.05)" : "transparent",
                    }}
                  >
                    {money(s.pricesByBand[b.name])}
                  </div>
                ))}
              </div>
            );
          })}
        </Card>

        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 11, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>Booking</div>
          <input placeholder="Customer name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} style={{ ...inputStyle, marginTop: 12 }} />
          <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ ...inputStyle, marginTop: 8 }} />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input placeholder="Make" value={make} onChange={(e) => setMake(e.target.value)} style={inputStyle} />
            <input placeholder="Model" value={model} onChange={(e) => setModel(e.target.value)} style={inputStyle} />
          </div>
          <input
            placeholder="MH 12 JQ 8841"
            value={reg}
            onChange={(e) => setReg(e.target.value)}
            style={{ ...inputStyle, marginTop: 8, fontFamily: "ui-monospace,Menlo,monospace" }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
            <select value={hour ?? ""} onChange={(e) => setHour(e.target.value ? Number(e.target.value) : null)} style={{ ...inputStyle, width: 100 }}>
              <option value="">Time</option>
              {slots?.map((s) => (
                <option key={s.hour} value={s.hour} disabled={s.full}>
                  {s.time}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(0,0,0,.06)", display: "flex", flexDirection: "column", gap: 8, fontSize: 12 }}>
            {cart.map((c) => (
              <div key={c.id} style={{ display: "flex" }}>
                <div>{c.name}</div>
                <div style={{ marginLeft: "auto", fontWeight: 600 }}>{money(c.price)}</div>
              </div>
            ))}
            {cart.length === 0 && <div style={{ color: "#a8a29e" }}>No services picked yet.</div>}
            <div style={{ display: "flex", fontSize: 17, fontWeight: 600, paddingTop: 10, borderTop: "1px solid rgba(0,0,0,.06)" }}>
              <div>{money(total)}</div>
              <div style={{ marginLeft: "auto", fontSize: 11, color: "#78716c", fontWeight: 400, alignSelf: "flex-end" }}>incl. GST</div>
            </div>
          </div>
          {error && <div style={{ marginTop: 10, fontSize: 11.5, color: ACCENT }}>{error}</div>}
          <div
            onClick={() => submit(true)}
            style={{
              marginTop: 14,
              height: 36,
              background: ACCENT,
              color: "#fff",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: submitting ? "wait" : "pointer",
              opacity: submitting ? 0.7 : 1,
            }}
          >
            Confirm booking
          </div>
          <div
            onClick={() => submit(false)}
            style={{
              marginTop: 8,
              height: 36,
              border: "1px solid rgba(0,0,0,.12)",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Send quote only
          </div>
        </Card>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  height: 34,
  border: "1px solid rgba(0,0,0,.12)",
  borderRadius: 8,
  padding: "0 10px",
  fontSize: 12,
  width: "100%",
};
