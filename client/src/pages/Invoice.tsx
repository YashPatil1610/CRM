import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, money } from "../api";
import { Card } from "../components/ui";

const ACCENT = "#b91c1c";

export function Invoice() {
  const { id } = useParams();
  const qc = useQueryClient();
  const { data: inv } = useQuery({ queryKey: ["invoice", id], queryFn: () => api.invoice(id!), enabled: !!id });
  const [amount, setAmount] = useState("");

  const recordPayment = useMutation({
    mutationFn: () => api.recordPayment(id!, Number(amount), "Payment collected"),
    onSuccess: () => {
      setAmount("");
      qc.invalidateQueries({ queryKey: ["invoice", id] });
    },
  });

  if (!inv) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18, alignItems: "start" }}>
      <Card style={{ padding: "26px 28px" }}>
        <div style={{ display: "flex", alignItems: "flex-start" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 20, height: 20, borderRadius: 5, background: ACCENT }} />
              <div style={{ fontSize: 13, fontWeight: 600 }}>Kini Automotives</div>
            </div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-.4px" }}>Invoice</div>
            <div style={{ font: "11.5px ui-monospace,Menlo,monospace", color: "#78716c", marginTop: 6 }}>
              {inv.invoiceNumber}
              <br />
              {new Date(inv.issueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 18, marginTop: 26, paddingTop: 18, borderTop: "1px solid rgba(0,0,0,.08)" }}>
          <div>
            <div style={{ fontSize: 10.5, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>Billed to</div>
            <div style={{ fontSize: 12.5, lineHeight: 1.6, marginTop: 6 }}>
              {inv.customer.name}
              <br />
              {inv.customer.phone}
            </div>
          </div>
          {inv.vehicle && (
            <div>
              <div style={{ fontSize: 10.5, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>Vehicle</div>
              <div style={{ fontSize: 12.5, lineHeight: 1.6, marginTop: 6 }}>
                {inv.vehicle.name} · {inv.vehicle.type}
                <br />
                <span style={{ fontFamily: "ui-monospace,Menlo,monospace" }}>{inv.vehicle.reg}</span>
              </div>
            </div>
          )}
        </div>
        <div style={{ marginTop: 24 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 70px 110px 110px", paddingBottom: 8, borderBottom: "1px solid rgba(0,0,0,.12)", font: "600 10.5px ui-monospace,Menlo,monospace", color: "#78716c", textTransform: "uppercase" }}>
            <div>Description</div>
            <div style={{ textAlign: "right" }}>Qty</div>
            <div style={{ textAlign: "right" }}>Rate</div>
            <div style={{ textAlign: "right" }}>Amount</div>
          </div>
          {inv.lines.map((l, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 70px 110px 110px", padding: "12px 0", borderBottom: "1px solid rgba(0,0,0,.05)", fontSize: 12.5 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{l.name}</div>
                {l.note && <div style={{ fontSize: 11, color: "#78716c", marginTop: 2 }}>{l.note}</div>}
              </div>
              <div style={{ textAlign: "right" }}>{l.qty}</div>
              <div style={{ textAlign: "right" }}>{money(l.rate)}</div>
              <div style={{ textAlign: "right", fontWeight: 600 }}>{money(l.amount)}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
          <div style={{ width: 260, display: "flex", flexDirection: "column", gap: 8, fontSize: 12.5 }}>
            <div style={{ display: "flex" }}>
              <div style={{ color: "#57534e" }}>Subtotal</div>
              <div style={{ marginLeft: "auto" }}>{money(inv.subtotal)}</div>
            </div>
            <div style={{ display: "flex" }}>
              <div style={{ color: "#57534e" }}>GST 18%</div>
              <div style={{ marginLeft: "auto" }}>{money(inv.tax)}</div>
            </div>
            <div style={{ display: "flex" }}>
              <div style={{ color: "#57534e" }}>Paid so far</div>
              <div style={{ marginLeft: "auto" }}>−{money(inv.advancePaid)}</div>
            </div>
            <div style={{ display: "flex", paddingTop: 10, borderTop: "1px solid rgba(0,0,0,.12)", fontSize: 17, fontWeight: 600 }}>
              <div>Balance due</div>
              <div style={{ marginLeft: "auto" }}>{money(inv.balanceDue)}</div>
            </div>
          </div>
        </div>
      </Card>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {inv.balanceDue > 0 && (
          <>
            <input
              type="number"
              placeholder={`Amount (up to ${money(inv.balanceDue)})`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={{ height: 34, border: "1px solid rgba(0,0,0,.12)", borderRadius: 8, padding: "0 10px", fontSize: 12 }}
            />
            <div
              onClick={() => Number(amount) > 0 && recordPayment.mutate()}
              style={{
                height: 38,
                background: ACCENT,
                color: "#fff",
                borderRadius: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Record payment
            </div>
          </>
        )}
        <div
          onClick={() => window.alert(`Invoice ${inv.invoiceNumber} sent to ${inv.customer.phone} on WhatsApp.`)}
          style={{ height: 38, border: "1px solid rgba(0,0,0,.12)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 600, cursor: "pointer", background: "#fff" }}
        >
          Send on WhatsApp
        </div>
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Payment status</div>
          {inv.payments.map((p, i) => (
            <div key={i} style={{ display: "flex", gap: 10, fontSize: 11.5, marginTop: 10 }}>
              <div style={{ color: "#78716c" }}>{p.label}</div>
              <div style={{ marginLeft: "auto", fontWeight: 600 }}>{money(p.amount)}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
