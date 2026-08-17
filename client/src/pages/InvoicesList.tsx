import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api, money } from "../api";
import { Card, Tag } from "../components/ui";

export function InvoicesList() {
  const navigate = useNavigate();
  const { data: invoices } = useQuery({ queryKey: ["invoices"], queryFn: api.invoices });

  if (!invoices) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <Card>
      <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Recent invoices</div>
      {invoices.map((inv) => (
        <div
          key={inv.id}
          onClick={() => navigate(`/invoices/${inv.id}`)}
          style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,.05)", cursor: "pointer" }}
        >
          <div style={{ font: "600 11.5px ui-monospace,Menlo,monospace", color: "#b91c1c", width: 140 }}>{inv.invoiceNumber}</div>
          <div style={{ fontSize: 12.5, fontWeight: 600, flex: 1 }}>{inv.customer}</div>
          <div style={{ fontSize: 11.5, color: "#78716c", width: 90 }}>{new Date(inv.issueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</div>
          <Tag style={inv.balance > 0 ? { background: "rgba(185,28,28,.1)", color: "#b91c1c" } : { background: "rgba(21,128,61,.1)", color: "#15803d" }}>
            {inv.balance > 0 ? "Balance due" : "Paid"}
          </Tag>
          <div style={{ fontSize: 12.5, fontWeight: 600, width: 100, textAlign: "right" }}>{money(inv.total)}</div>
        </div>
      ))}
      {invoices.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No invoices yet.</div>}
    </Card>
  );
}
