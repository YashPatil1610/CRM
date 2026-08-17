import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { Card, Avatar, Tag, KpiCard } from "../components/ui";

export function Staff() {
  const { data: staff } = useQuery({ queryKey: ["staff"], queryFn: api.staff });

  if (!staff) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  const totalBooked = staff.reduce((a, s) => a + s.bookedHrs, 0);
  const totalTarget = staff.length * 40;
  const utilisation = totalTarget ? Math.round((totalBooked / totalTarget) * 100) : 0;
  const ppfCertified = staff.filter((s) => s.skills.toLowerCase().includes("ppf")).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
        <KpiCard label="Utilisation this week" value={`${utilisation}%`} sub="Target 75%" />
        <KpiCard label="Bay hours booked" value={`${Math.round(totalBooked)} / ${totalTarget}`} sub={`${Math.max(0, totalTarget - Math.round(totalBooked))} hrs still sellable`} />
        <KpiCard label="PPF-certified staff" value={String(ppfCertified)} sub="Bottleneck on full-body jobs" />
      </div>
      <Card>
        <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Detailers — this week</div>
        {staff.map((s) => (
          <div key={s.id} style={{ display: "flex", gap: 14, alignItems: "center", padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.05)" }}>
            <Avatar size={30} initials={s.init} />
            <div style={{ width: 150 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>{s.name}</div>
              <div style={{ fontSize: 11, color: "#78716c" }}>{s.role}</div>
            </div>
            <div style={{ width: 180, fontSize: 11.5, color: "#57534e" }}>{s.skills}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "#78716c", marginBottom: 5 }}>
                <div>Booked {s.bookedHrs} hrs</div>
                <div>{s.pct}%</div>
              </div>
              <div style={{ height: 6, borderRadius: 4, background: "rgba(0,0,0,.07)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, s.pct)}%`, background: s.barColor }} />
              </div>
            </div>
            <Tag style={{ background: `${s.tagColor}1a`, color: s.tagColor }}>{s.status}</Tag>
          </div>
        ))}
      </Card>
    </div>
  );
}
