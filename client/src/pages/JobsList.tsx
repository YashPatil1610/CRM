import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { Card, Tag } from "../components/ui";

const STATUS_LABEL: Record<string, string> = {
  WAITING: "Waiting",
  PREP: "Prep",
  IN_BAY: "In bay",
  READY: "Ready",
  DONE: "Done",
};
const STATUS_COLOR: Record<string, string> = {
  WAITING: "#57534e",
  PREP: "#a16207",
  IN_BAY: "#b91c1c",
  READY: "#15803d",
  DONE: "#57534e",
};

export function JobsList() {
  const navigate = useNavigate();
  const { data: jobs } = useQuery({ queryKey: ["jobs", "active"], queryFn: () => api.jobs() });

  if (!jobs) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <Card>
      <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Active jobs</div>
      {jobs.map((j) => (
        <div
          key={j.id}
          onClick={() => navigate(`/jobs/${j.id}`)}
          style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,.05)", cursor: "pointer" }}
        >
          <div style={{ font: "600 11.5px ui-monospace,Menlo,monospace", color: "#b91c1c", width: 90 }}>{j.jobNumber}</div>
          <div style={{ width: 170 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>{j.car}</div>
            <div style={{ fontSize: 11, color: "#78716c" }}>{j.customer}</div>
          </div>
          <Tag style={{ marginLeft: 0, background: "rgba(0,0,0,.06)", color: "#57534e" }}>{j.type}</Tag>
          <div style={{ fontSize: 11.5, color: "#78716c" }}>{j.bay ?? "Unassigned"}</div>
          <div style={{ fontSize: 11.5, color: "#78716c" }}>{j.staff ?? "No detailer"}</div>
          <Tag style={{ background: `${STATUS_COLOR[j.status]}1a`, color: STATUS_COLOR[j.status] }}>{STATUS_LABEL[j.status] ?? j.status}</Tag>
        </div>
      ))}
      {jobs.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No active jobs.</div>}
    </Card>
  );
}
