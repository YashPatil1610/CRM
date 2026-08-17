import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { Card, KpiCard } from "../components/ui";
import { cssFromString } from "../cssFromString";

export function Dashboard() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: api.dashboard, refetchInterval: 30_000 });

  if (isLoading || !data) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {data.kpis.map((k) => (
          <KpiCard key={k.label} label={k.label} value={k.value} sub={k.sub} />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18, alignItems: "start" }}>
        <Card>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", display: "flex", alignItems: "baseline", gap: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Bay status</div>
            <div style={{ fontSize: 11, color: "#78716c" }}>{data.bays.length} bays</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12, padding: 16 }}>
            {data.bays.map((b) => (
              <div key={b.name} style={{ border: "1px solid rgba(0,0,0,.08)", borderRadius: 9, padding: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={cssFromString(b.dot)} />
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{b.name}</div>
                  <div style={{ marginLeft: "auto", font: "11px ui-monospace,Menlo,monospace", color: "#78716c" }}>{b.eta}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 10, letterSpacing: "-.2px" }}>{b.car}</div>
                <div style={{ fontSize: 11.5, color: "#78716c", marginTop: 3 }}>{b.job}</div>
                <div style={{ height: 5, borderRadius: 4, background: "rgba(0,0,0,.07)", marginTop: 11, overflow: "hidden" }}>
                  <div style={cssFromString(b.bar)} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 13, fontWeight: 600 }}>Today · arrivals</div>
          <div>
            {data.arrivals.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No bookings today.</div>}
            {data.arrivals.map((a, i) => (
              <div
                key={i}
                onClick={() => navigate("/jobs")}
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  padding: "11px 16px",
                  borderBottom: "1px solid rgba(0,0,0,.05)",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#fafaf9")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ font: "600 11.5px ui-monospace,Menlo,monospace", color: "#78716c", width: 44 }}>{a.time}</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{a.car}</div>
                  <div style={{ fontSize: 11, color: "#78716c" }}>{a.svc}</div>
                </div>
                <div style={cssFromString(a.tag)}>{a.type}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
