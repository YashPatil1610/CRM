import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, money } from "../api";
import { Card, Avatar, Tag } from "../components/ui";

const ACCENT = "#b91c1c";

const IMPORT_SOURCES = [
  { name: "CSV / Excel file", note: "Any spreadsheet export" },
  { name: "Google Contacts", note: "Names and phone numbers" },
  { name: "Tally / Busy", note: "Existing billing ledger" },
  { name: "WhatsApp Business", note: "Chat contact list" },
  { name: "Zoho / QuickBooks", note: "Customers and invoices" },
  { name: "Another CRM", note: "Map fields manually" },
];

export function Customers() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [importOpen, setImportOpen] = useState(false);
  const { data: customers } = useQuery({ queryKey: ["customers"], queryFn: api.customers });

  useEffect(() => {
    if (!id && customers && customers.length > 0) {
      navigate(`/customers/${customers[0].id}`, { replace: true });
    }
  }, [id, customers, navigate]);

  const { data: detail } = useQuery({
    queryKey: ["customer", id],
    queryFn: () => api.customer(id!),
    enabled: !!id,
  });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 18, alignItems: "start" }}>
      <Card>
        <div style={{ padding: "12px 14px", borderBottom: "1px solid rgba(0,0,0,.06)", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Customers</div>
          <div onClick={() => setImportOpen(true)} style={{ marginLeft: "auto", fontSize: 11, fontWeight: 600, color: ACCENT, cursor: "pointer" }}>
            Import
          </div>
        </div>
        {customers?.map((c) => (
          <div
            key={c.id}
            onClick={() => navigate(`/customers/${c.id}`)}
            style={{
              padding: "11px 14px",
              borderBottom: "1px solid rgba(0,0,0,.05)",
              cursor: "pointer",
              borderLeft: `2px solid ${c.id === id ? ACCENT : "transparent"}`,
              background: c.id === id ? "rgba(185,28,28,.03)" : "transparent",
            }}
          >
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{c.name}</div>
            <div style={{ fontSize: 11, color: "#78716c", marginTop: 2 }}>
              {c.carCount} car{c.carCount === 1 ? "" : "s"} · {money(c.lifetime)} lifetime
            </div>
          </div>
        ))}
      </Card>

      {detail ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card style={{ padding: 18 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <Avatar
                size={44}
                initials={detail.name
                  .split(" ")
                  .map((p) => p[0])
                  .slice(0, 2)
                  .join("")}
              />
              <div>
                <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-.3px" }}>{detail.name}</div>
                <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 3 }}>
                  {detail.phone}
                  {detail.email ? ` · ${detail.email}` : ""} · Customer since{" "}
                  {new Date(detail.customerSince).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                </div>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: 16, textAlign: "right" }}>
                <div>
                  <div style={{ fontSize: 10.5, color: "#78716c" }}>Lifetime</div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{money(detail.lifetime)}</div>
                </div>
                <div>
                  <div style={{ fontSize: 10.5, color: "#78716c" }}>Visits</div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{detail.visits}</div>
                </div>
              </div>
            </div>
          </Card>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
            {detail.vehicles.map((v) => (
              <Card key={v.id} style={{ padding: 14 }}>
                <div
                  style={{
                    height: 64,
                    borderRadius: 7,
                    background: "repeating-linear-gradient(135deg,rgba(0,0,0,.06) 0 5px,transparent 5px 10px)",
                    display: "flex",
                    alignItems: "flex-end",
                    padding: 7,
                  }}
                >
                  <span style={{ font: "9.5px ui-monospace,Menlo,monospace", color: "#78716c" }}>vehicle photo</span>
                </div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 11 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{v.name}</div>
                  <Tag style={{ background: "rgba(0,0,0,.06)", color: "#57534e" }}>{v.type}</Tag>
                </div>
                <div style={{ font: "11px ui-monospace,Menlo,monospace", color: "#78716c", marginTop: 4 }}>{v.reg}</div>
                {v.notes && <div style={{ fontSize: 11.5, color: "#57534e", marginTop: 9 }}>{v.notes}</div>}
              </Card>
            ))}
            {detail.vehicles.length === 0 && <div style={{ fontSize: 12, color: "#a8a29e" }}>No vehicles on file yet.</div>}
          </div>

          <Card>
            <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Service history</div>
            {detail.history.map((h, i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: "11px 16px", borderBottom: "1px solid rgba(0,0,0,.05)" }}>
                <div style={{ font: "11px ui-monospace,Menlo,monospace", color: "#78716c", width: 70 }}>
                  {new Date(h.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                </div>
                <div style={{ fontSize: 12, width: 130, color: "#57534e" }}>{h.car}</div>
                <div style={{ fontSize: 12.5, fontWeight: 600, flex: 1 }}>{h.svc}</div>
                <Tag style={h.status === "Paid" ? { background: "rgba(21,128,61,.1)", color: "#15803d" } : { background: "rgba(0,0,0,.06)", color: "#57534e" }}>
                  {h.status}
                </Tag>
                <div style={{ fontSize: 12.5, fontWeight: 600, width: 80, textAlign: "right" }}>{money(h.amount)}</div>
              </div>
            ))}
            {detail.history.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No invoices yet.</div>}
          </Card>
        </div>
      ) : (
        <div style={{ color: "#78716c", fontSize: 13 }}>{customers?.length === 0 ? "No customers yet." : "Select a customer."}</div>
      )}

      {importOpen && (
        <div
          onClick={() => setImportOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(24,24,27,.42)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: 540, background: "#fff", borderRadius: 14, boxShadow: "0 24px 60px rgba(0,0,0,.28)", padding: 24 }}
          >
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: "-.3px" }}>Import customers</div>
                <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 4 }}>Vehicles and service history come along where the source has them.</div>
              </div>
              <div onClick={() => setImportOpen(false)} style={{ marginLeft: "auto", fontSize: 18, color: "#a8a29e", cursor: "pointer" }}>
                ×
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10, marginTop: 18 }}>
              {IMPORT_SOURCES.map((s) => (
                <div key={s.name} style={{ border: "1px solid rgba(0,0,0,.1)", borderRadius: 9, padding: 13, cursor: "pointer" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.name}</div>
                  <div style={{ fontSize: 11, color: "#78716c", marginTop: 3 }}>{s.note}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 18, border: "1px dashed rgba(0,0,0,.18)", borderRadius: 9, padding: 20, textAlign: "center" }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>Drop a CSV or Excel file</div>
              <div style={{ fontSize: 11, color: "#78716c", marginTop: 4 }}>We map columns after upload — name, phone, car, reg number.</div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <div
                onClick={() => setImportOpen(false)}
                style={{ flex: 1, height: 36, border: "1px solid rgba(0,0,0,.12)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
              >
                Cancel
              </div>
              <div
                onClick={() => setImportOpen(false)}
                style={{ flex: 1, height: 36, background: ACCENT, color: "#fff", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 600, cursor: "pointer" }}
              >
                Continue
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
