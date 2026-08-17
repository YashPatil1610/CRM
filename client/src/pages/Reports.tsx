import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Card } from "../components/ui";
import { cssFromString } from "../cssFromString";

export function Reports() {
  const { data } = useQuery({ queryKey: ["reports"], queryFn: api.reports });

  if (!data) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {data.repKpis.map((k) => (
          <Card key={k.label} style={{ padding: 16 }}>
            <div style={{ fontSize: 11, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>{k.label}</div>
            <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-.6px", marginTop: 7 }}>{k.value}</div>
            <div style={{ fontSize: 11, color: "#15803d", marginTop: 3 }}>{k.sub}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 18, alignItems: "start" }}>
        <Card style={{ padding: 18 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600 }}>Revenue by month</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 210, marginTop: 20 }}>
            {data.chart.map((c) => (
              <div key={c.m} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 8, height: "100%" }}>
                <div style={{ font: "10px ui-monospace,Menlo,monospace", color: "#78716c" }}>{c.val}</div>
                <div style={cssFromString(c.bar)} />
                <div style={{ fontSize: 10.5, color: "#78716c" }}>{c.m}</div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Revenue by car band</div>
          {data.bandRev.map((b) => (
            <div key={b.name} style={{ padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,.05)" }}>
              <div style={{ display: "flex", fontSize: 12, marginBottom: 7 }}>
                <div style={{ fontWeight: 600 }}>{b.name}</div>
                <div style={{ marginLeft: "auto", color: "#57534e" }}>{b.amt}</div>
              </div>
              <div style={{ height: 6, borderRadius: 4, background: "rgba(0,0,0,.07)", overflow: "hidden" }}>
                <div style={cssFromString(b.bar)} />
              </div>
            </div>
          ))}
          {data.bandRev.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No revenue recorded this month.</div>}
        </Card>
      </div>
    </div>
  );
}
