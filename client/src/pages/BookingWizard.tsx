import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, money } from "../api";
import { Card } from "../components/ui";

const ACCENT = "#b91c1c";

function tomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function BookingWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerMode, setCustomerMode] = useState<"existing" | "new">("new");
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [make, setMake] = useState("Toyota");
  const [model, setModel] = useState("Fortuner");
  const [reg, setReg] = useState("");
  const [colour, setColour] = useState("");
  const [bandId, setBandId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [date, setDate] = useState(tomorrowStr());
  const [hour, setHour] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: svc } = useQuery({ queryKey: ["services"], queryFn: api.services });
  const { data: customers } = useQuery({ queryKey: ["customers"], queryFn: api.customers });
  const { data: slots } = useQuery({ queryKey: ["slots", date], queryFn: () => api.slots(date), enabled: step === 3 });

  const band = svc?.bands.find((b) => b.id === bandId) ?? svc?.bands[1] ?? null;
  useEffect(() => {
    if (!bandId && svc?.bands[1]) setBandId(svc.bands[1].id);
  }, [bandId, svc]);

  const cart = useMemo(() => {
    if (!svc || !band) return [];
    const all = svc.groups.flatMap((g) => g.services);
    return all.filter((s) => picked.has(s.id)).map((s) => ({ ...s, price: s.pricesByBand[band.name] }));
  }, [svc, band, picked]);

  const subtotal = cart.reduce((a, c) => a + c.price, 0);
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;
  const totalHrs = cart.reduce((a, c) => a + c.durationHrs, 0);
  const hoursLabel = totalHrs >= 8 ? `${Math.round((totalHrs / 8) * 10) / 10} days` : `${totalHrs} hrs`;

  function togglePick(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function submit() {
    if (!band || hour == null || !reg || cart.length === 0) return;
    if (customerMode === "new" && (!customerName || !phone)) {
      setError("Enter a customer name and phone number.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const slotLabel = slots?.find((s) => s.hour === hour)?.time ?? "";
      const result = await api.createBooking({
        customerId: customerMode === "existing" ? customerId : undefined,
        customerName: customerMode === "new" ? customerName : undefined,
        phone: customerMode === "new" ? phone : undefined,
        vehicle: { make, model, regNumber: reg, colour, carBandId: band.id },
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

  const nextLabel = step === 3 ? "Confirm booking" : "Continue";
  const canAdvanceFrom1 = !!band && !!reg;
  const canAdvanceFrom2 = cart.length > 0;
  const canConfirm = step === 3 && hour != null;

  function next() {
    if (step === 1 && canAdvanceFrom1) setStep(2);
    else if (step === 2 && canAdvanceFrom2) setStep(3);
    else if (step === 3 && canConfirm) submit();
  }

  if (!svc || !band) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              onClick={() => setStep(n as 1 | 2 | 3)}
              style={{
                padding: "7px 13px",
                borderRadius: 20,
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
                background: step === n ? ACCENT : "#fff",
                color: step === n ? "#fff" : "#78716c",
                border: `1px solid ${step === n ? ACCENT : "rgba(0,0,0,.1)"}`,
              }}
            >
              {n === 1 ? "1 · Vehicle" : n === 2 ? "2 · Services" : "3 · Slot"}
            </div>
          ))}
          <Link to="/booking/quick" style={{ marginLeft: "auto", fontSize: 11.5, color: ACCENT, fontWeight: 600 }}>
            Switch to quick quote →
          </Link>
        </div>

        {step === 1 && (
          <Card style={{ padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Customer</div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button
                type="button"
                onClick={() => setCustomerMode("new")}
                style={pillBtnStyle(customerMode === "new")}
              >
                New customer
              </button>
              <button
                type="button"
                onClick={() => setCustomerMode("existing")}
                style={pillBtnStyle(customerMode === "existing")}
              >
                Existing customer
              </button>
            </div>
            {customerMode === "new" ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
                <FieldInput label="Customer name" value={customerName} onChange={setCustomerName} placeholder="Aditi Sharma" />
                <FieldInput label="Phone" value={phone} onChange={setPhone} placeholder="+91 98204 41120" />
              </div>
            ) : (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 11, color: "#78716c", marginBottom: 5 }}>Customer</div>
                <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} style={selectStyle}>
                  <option value="">Select a customer…</option>
                  {customers?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 20 }}>Which vehicle?</div>
            <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 4 }}>Category sets the price band for every service.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginTop: 16 }}>
              {svc.bands.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setBandId(c.id)}
                  style={{
                    padding: 13,
                    borderRadius: 9,
                    cursor: "pointer",
                    border: `1.5px solid ${band.id === c.id ? ACCENT : "rgba(0,0,0,.1)"}`,
                    background: band.id === c.id ? "rgba(185,28,28,.04)" : "#fff",
                  }}
                >
                  <div
                    style={{
                      height: 30,
                      borderRadius: 5,
                      background: "repeating-linear-gradient(135deg,rgba(0,0,0,.07) 0 4px,transparent 4px 8px)",
                    }}
                  />
                  <div style={{ fontSize: 13, fontWeight: 600, marginTop: 11 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: "#78716c", marginTop: 3 }}>{c.example}</div>
                  <div style={{ font: "600 11px ui-monospace,Menlo,monospace", color: ACCENT, marginTop: 8 }}>× {c.multiplier.toFixed(2)} band</div>
                </div>
              ))}
            </div>
            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: "1px solid rgba(0,0,0,.06)",
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                gap: 12,
              }}
            >
              <FieldInput label="Make" value={make} onChange={setMake} placeholder="Toyota" />
              <FieldInput label="Model" value={model} onChange={setModel} placeholder="Fortuner" />
              <FieldInput label="Reg. number" value={reg} onChange={setReg} placeholder="MH 12 JQ 8841" mono />
            </div>
            <div style={{ marginTop: 12 }}>
              <FieldInput label="Colour / finish" value={colour} onChange={setColour} placeholder="Pearl white — gloss" />
            </div>
          </Card>
        )}

        {step === 2 && (
          <Card>
            <div style={{ padding: "16px 18px", borderBottom: "1px solid rgba(0,0,0,.06)" }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Services for {band.name}</div>
              <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 4 }}>Prices below already reflect the {band.name} band.</div>
            </div>
            {svc.groups.map((g) => (
              <div key={g.id} style={{ borderBottom: "1px solid rgba(0,0,0,.05)" }}>
                <div
                  style={{
                    padding: "10px 18px",
                    background: "#fafaf9",
                    font: "600 10.5px ui-monospace,Menlo,monospace",
                    color: "#78716c",
                    textTransform: "uppercase",
                    letterSpacing: ".06em",
                  }}
                >
                  {g.name}
                </div>
                {g.services.map((s) => {
                  const on = picked.has(s.id);
                  return (
                    <div
                      key={s.id}
                      onClick={() => togglePick(s.id)}
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "center",
                        padding: "12px 18px",
                        cursor: "pointer",
                        background: on ? "rgba(185,28,28,.03)" : "transparent",
                      }}
                    >
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          flex: "none",
                          borderRadius: 4,
                          border: `1.5px solid ${on ? ACCENT : "rgba(0,0,0,.2)"}`,
                          background: on ? ACCENT : "transparent",
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: "#78716c", marginTop: 2 }}>{s.note}</div>
                      </div>
                      <div style={{ marginLeft: "auto", textAlign: "right" }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{money(s.pricesByBand[band.name])}</div>
                        <div style={{ fontSize: 10.5, color: "#a8a29e" }}>base {money(s.basePrice)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </Card>
        )}

        {step === 3 && (
          <Card style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Slot</div>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ ...selectStyle, width: 160, height: 30 }} />
            </div>
            <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 4 }}>Bay capacity accounts for the {hoursLabel} this job needs.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginTop: 16 }}>
              {slots?.map((s) => {
                const on = hour === s.hour;
                return (
                  <div
                    key={s.hour}
                    onClick={() => !s.full && setHour(s.hour)}
                    style={{
                      padding: "11px 10px",
                      borderRadius: 8,
                      textAlign: "center",
                      cursor: s.full ? "not-allowed" : "pointer",
                      border: `1.5px solid ${on ? ACCENT : "rgba(0,0,0,.1)"}`,
                      background: on ? "rgba(185,28,28,.06)" : s.full ? "#f5f5f4" : "#fff",
                      color: s.full ? "#a8a29e" : on ? ACCENT : "#18181b",
                    }}
                  >
                    <div style={{ font: "600 12px ui-monospace,Menlo,monospace" }}>{s.time}</div>
                    <div style={{ fontSize: 10.5, marginTop: 3 }}>{s.note}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>

      <Card style={{ padding: 18, position: "sticky", top: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>Quote</div>
        <div style={{ marginTop: 14, paddingBottom: 12, borderBottom: "1px solid rgba(0,0,0,.06)" }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{band.name}</div>
          <div style={{ font: "11px ui-monospace,Menlo,monospace", color: "#78716c", marginTop: 3 }}>
            {reg || "no reg entered"} · ×{band.multiplier.toFixed(2)} band
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9, padding: "12px 0" }}>
          {cart.map((c) => (
            <div key={c.id} style={{ display: "flex", gap: 10, fontSize: 12 }}>
              <div style={{ minWidth: 0 }}>{c.name}</div>
              <div style={{ marginLeft: "auto", fontWeight: 600 }}>{money(c.price)}</div>
            </div>
          ))}
          {cart.length === 0 && <div style={{ fontSize: 12, color: "#a8a29e" }}>No services picked yet.</div>}
        </div>
        <div style={{ borderTop: "1px solid rgba(0,0,0,.06)", paddingTop: 12, display: "flex", flexDirection: "column", gap: 7, fontSize: 12, color: "#57534e" }}>
          <div style={{ display: "flex" }}>
            <div>Subtotal</div>
            <div style={{ marginLeft: "auto" }}>{money(subtotal)}</div>
          </div>
          <div style={{ display: "flex" }}>
            <div>GST 18%</div>
            <div style={{ marginLeft: "auto" }}>{money(tax)}</div>
          </div>
          <div style={{ display: "flex", fontSize: 17, fontWeight: 600, color: "#18181b", marginTop: 4 }}>
            <div>Total</div>
            <div style={{ marginLeft: "auto" }}>{money(total)}</div>
          </div>
          <div style={{ display: "flex", fontSize: 11.5, color: "#78716c" }}>
            <div>Bay time</div>
            <div style={{ marginLeft: "auto" }}>{hoursLabel}</div>
          </div>
        </div>
        {error && <div style={{ marginTop: 10, fontSize: 11.5, color: ACCENT }}>{error}</div>}
        <div
          onClick={next}
          style={{
            marginTop: 16,
            height: 38,
            background: ACCENT,
            color: "#fff",
            borderRadius: 9,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12.5,
            fontWeight: 600,
            cursor: submitting ? "wait" : "pointer",
            opacity: submitting ? 0.7 : 1,
          }}
        >
          {submitting ? "Booking…" : nextLabel}
        </div>
      </Card>
    </div>
  );
}

function pillBtnStyle(active: boolean): React.CSSProperties {
  return {
    height: 30,
    padding: "0 12px",
    borderRadius: 7,
    border: `1px solid ${active ? "#b91c1c" : "rgba(0,0,0,.12)"}`,
    background: active ? "rgba(185,28,28,.06)" : "#fff",
    color: active ? "#b91c1c" : "#57534e",
    fontSize: 11.5,
    fontWeight: 600,
    cursor: "pointer",
  };
}

const selectStyle: React.CSSProperties = {
  height: 34,
  border: "1px solid rgba(0,0,0,.12)",
  borderRadius: 8,
  padding: "0 10px",
  fontSize: 12,
  width: "100%",
};

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div style={{ fontSize: 11, color: "#78716c", marginBottom: 5 }}>{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ ...selectStyle, fontFamily: mono ? "ui-monospace,Menlo,monospace" : undefined }}
      />
    </div>
  );
}
