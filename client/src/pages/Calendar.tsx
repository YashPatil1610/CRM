import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Card } from "../components/ui";
import { cssFromString } from "../cssFromString";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function formatHeading(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short" });
}

export function CalendarPage() {
  const [date, setDate] = useState(todayStr());
  const { data } = useQuery({ queryKey: ["calendar", date], queryFn: () => api.calendar(date) });

  if (!data) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <Card>
      <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{formatHeading(date)}</div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ marginLeft: 8, height: 28, border: "1px solid rgba(0,0,0,.12)", borderRadius: 7, fontSize: 11.5, padding: "0 8px" }} />
        <div style={{ display: "flex", gap: 6, marginLeft: "auto" }}>
          <div style={{ height: 28, border: "1px solid rgba(0,0,0,.12)", borderRadius: 7, padding: "0 12px", display: "flex", alignItems: "center", fontSize: 11.5 }}>Day</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `64px repeat(${data.bayNames.length},1fr)`, borderBottom: "1px solid rgba(0,0,0,.06)" }}>
        <div />
        {data.bayNames.map((b) => (
          <div key={b} style={{ padding: "9px 12px", fontSize: 11.5, fontWeight: 600, borderLeft: "1px solid rgba(0,0,0,.06)" }}>
            {b}
          </div>
        ))}
      </div>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: `64px repeat(${data.bayNames.length},1fr)` }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {data.hoursList.map((h) => (
            <div key={h} style={{ height: 54, padding: "5px 10px", font: "10.5px ui-monospace,Menlo,monospace", color: "#a8a29e", textAlign: "right", borderBottom: "1px solid rgba(0,0,0,.04)" }}>
              {h}
            </div>
          ))}
        </div>
        {data.bayNames.map((b) => (
          <div key={b} style={{ borderLeft: "1px solid rgba(0,0,0,.06)" }}>
            {data.hoursList.map((h) => (
              <div key={h} style={{ height: 54, borderBottom: "1px solid rgba(0,0,0,.04)" }} />
            ))}
          </div>
        ))}
        {data.blocks.map((bk, i) => (
          <div key={i} style={cssFromString(bk.style)}>
            <div style={{ fontSize: 11.5, fontWeight: 600 }}>{bk.car}</div>
            <div style={{ fontSize: 10.5, opacity: 0.75, marginTop: 2 }}>{bk.svc}</div>
            <div style={{ font: "10px ui-monospace,Menlo,monospace", opacity: 0.7, marginTop: "auto" }}>{bk.who}</div>
          </div>
        ))}
        {data.blocks.length === 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#a8a29e" }}>
            No jobs scheduled for this day.
          </div>
        )}
      </div>
    </Card>
  );
}
