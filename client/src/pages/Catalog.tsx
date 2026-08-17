import { useQuery } from "@tanstack/react-query";
import { api, money } from "../api";
import { Card } from "../components/ui";

export function Catalog() {
  const { data } = useQuery({ queryKey: ["catalog"], queryFn: api.catalog });

  if (!data) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <Card>
      <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", display: "flex", alignItems: "baseline", gap: 10 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>Service catalog</div>
        <div style={{ fontSize: 11.5, color: "#78716c" }}>Base price × car band.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `1.6fr repeat(${data.bandHeads.length},1fr)`, background: "#fafaf9", borderBottom: "1px solid rgba(0,0,0,.06)" }}>
        <div style={{ padding: "9px 16px", font: "600 10.5px ui-monospace,Menlo,monospace", color: "#78716c", textTransform: "uppercase" }}>Service</div>
        {data.bandHeads.map((h) => (
          <div key={h} style={{ padding: "9px 12px", font: "600 10.5px ui-monospace,Menlo,monospace", color: "#78716c", textTransform: "uppercase", textAlign: "right" }}>
            {h}
          </div>
        ))}
      </div>
      {data.matrix.map((g) => (
        <div key={g.name}>
          <div style={{ padding: "9px 16px", font: "600 10.5px ui-monospace,Menlo,monospace", color: "#b91c1c", textTransform: "uppercase", letterSpacing: ".06em", background: "rgba(185,28,28,.04)" }}>
            {g.name}
          </div>
          {g.rows.map((r) => (
            <div key={r.name} style={{ display: "grid", gridTemplateColumns: `1.6fr repeat(${data.bandHeads.length},1fr)`, borderBottom: "1px solid rgba(0,0,0,.05)" }}>
              <div style={{ padding: "11px 16px" }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{r.name}</div>
                <div style={{ fontSize: 11, color: "#78716c", marginTop: 2 }}>{r.note}</div>
              </div>
              {r.cells.map((c, i) => (
                <div key={i} style={{ padding: "11px 12px", textAlign: "right", fontSize: 12.5, fontWeight: 600 }}>
                  {money(c)}
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </Card>
  );
}
