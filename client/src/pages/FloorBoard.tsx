import { useQuery } from "@tanstack/react-query";
import { cssFromString } from "../cssFromString";
import { api } from "../api";

function useClock() {
  const now = new Date();
  return now.toLocaleString("en-IN", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function FloorBoard() {
  const { data } = useQuery({ queryKey: ["floor-board"], queryFn: api.floorBoard, refetchInterval: 15_000 });
  const clock = useClock();

  const waiting = data?.darkCols.find((c) => c.name === "Waiting")?.count ?? "0";
  const inBay = data?.darkCols.find((c) => c.name === "In bay")?.count ?? "0";
  const ready = data?.darkCols.find((c) => c.name === "Ready")?.count ?? "0";

  return (
    <div style={{ minHeight: "100vh", padding: 26, background: "#141413", color: "#f5f5f4", fontFamily: '"Helvetica Neue",Helvetica,Arial,sans-serif' }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
        <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-.3px" }}>Floor board</div>
        <div style={{ font: "11.5px ui-monospace,Menlo,monospace", color: "rgba(245,245,244,.45)" }}>{clock}</div>
        <div style={{ marginLeft: "auto", font: "11.5px ui-monospace,Menlo,monospace", color: "rgba(245,245,244,.45)" }}>
          {inBay} in bay · {waiting} waiting · {ready} ready
        </div>
      </div>
      {!data ? (
        <div style={{ marginTop: 40, color: "rgba(245,245,244,.5)", fontSize: 13 }}>Loading…</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 20 }}>
          {data.darkCols.map((c) => (
            <div key={c.name}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 10, borderBottom: "1px solid rgba(245,245,244,.14)" }}>
                <div style={{ font: "600 11px ui-monospace,Menlo,monospace", letterSpacing: ".08em", textTransform: "uppercase", color: "rgba(245,245,244,.6)" }}>{c.name}</div>
                <div style={{ marginLeft: "auto", font: "600 11px ui-monospace,Menlo,monospace", color: "rgba(245,245,244,.35)" }}>{c.count}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                {c.cards.map((k, i) => (
                  <div key={i} style={cssFromString(k.style)}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-.2px" }}>{k.car}</div>
                      <div style={{ marginLeft: "auto", font: "9.5px ui-monospace,Menlo,monospace", padding: "2px 6px", borderRadius: 20, background: "rgba(245,245,244,.1)", color: "rgba(245,245,244,.7)" }}>
                        {k.type}
                      </div>
                    </div>
                    <div style={{ fontSize: 11.5, color: "rgba(245,245,244,.6)", marginTop: 6 }}>{k.svc}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
                      <div style={{ font: "10.5px ui-monospace,Menlo,monospace", color: "rgba(245,245,244,.45)" }}>{k.who}</div>
                      <div style={{ marginLeft: "auto", font: "600 10.5px ui-monospace,Menlo,monospace", color: k.etaColor }}>{k.eta}</div>
                    </div>
                  </div>
                ))}
                {c.cards.length === 0 && <div style={{ fontSize: 11, color: "rgba(245,245,244,.3)" }}>—</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
