import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import { Card, Placeholder } from "../components/ui";

const ACCENT = "#b91c1c";

const STATUS_LABEL: Record<string, string> = {
  WAITING: "Waiting",
  PREP: "In prep",
  IN_BAY: "In progress",
  READY: "Ready for pickup",
  DONE: "Done",
};
const STATUS_COLOR: Record<string, string> = {
  WAITING: "#57534e",
  PREP: "#a16207",
  IN_BAY: "#15803d",
  READY: "#15803d",
  DONE: "#57534e",
};

export function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: job } = useQuery({ queryKey: ["job", id], queryFn: () => api.job(id!), enabled: !!id });

  const toggleTask = useMutation({
    mutationFn: (taskId: string) => api.toggleTask(id!, taskId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["job", id] }),
  });

  if (!job) return <div style={{ color: "#78716c", fontSize: 13 }}>Loading…</div>;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 18, alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Card style={{ padding: 18 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <div style={{ font: "600 12px ui-monospace,Menlo,monospace", color: ACCENT }}>{job.jobNumber}</div>
            <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-.3px" }}>{job.vehicle.name}</div>
            <div style={{ padding: "3px 8px", borderRadius: 20, background: "rgba(0,0,0,.06)", fontSize: 10.5, fontWeight: 600 }}>{job.vehicle.type}</div>
            <div
              style={{
                marginLeft: "auto",
                padding: "5px 11px",
                borderRadius: 20,
                background: `${STATUS_COLOR[job.status]}1a`,
                color: STATUS_COLOR[job.status],
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {STATUS_LABEL[job.status] ?? job.status}
              {job.bay ? ` · ${job.bay}` : ""}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 18, paddingTop: 16, borderTop: "1px solid rgba(0,0,0,.06)" }}>
            <div>
              <div style={{ fontSize: 10.5, color: "#78716c" }}>Customer</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 3 }}>{job.customer}</div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "#78716c" }}>Reg</div>
              <div style={{ font: "12px ui-monospace,Menlo,monospace", marginTop: 3 }}>{job.vehicle.reg}</div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "#78716c" }}>Promised</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 3 }}>
                {job.promisedAt ? new Date(job.promisedAt).toLocaleString("en-IN", { weekday: "short", hour: "numeric", minute: "2-digit" }) : "—"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "#78716c" }}>Detailer</div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 3 }}>{job.staff ?? "Unassigned"}</div>
            </div>
          </div>
        </Card>

        <Card>
          <div style={{ padding: "13px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", fontSize: 12.5, fontWeight: 600 }}>Work order</div>
          {job.tasks.map((t) => (
            <div
              key={t.id}
              onClick={() => toggleTask.mutate(t.id)}
              style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", borderBottom: "1px solid rgba(0,0,0,.05)", cursor: "pointer" }}
            >
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 4,
                  background: t.status === "DONE" ? ACCENT : "transparent",
                  border: t.status === "DONE" ? "none" : "1.5px solid rgba(0,0,0,.2)",
                }}
              />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{t.name}</div>
                <div style={{ fontSize: 11, color: "#78716c", marginTop: 2 }}>{t.note}</div>
              </div>
              <div style={{ marginLeft: "auto", font: "11px ui-monospace,Menlo,monospace", color: "#78716c" }}>
                {t.status === "DONE" ? `done ${t.doneAt ? new Date(t.doneAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }) : ""}` : t.status === "IN_PROGRESS" ? "in progress" : "pending"}
              </div>
            </div>
          ))}
          {job.tasks.length === 0 && <div style={{ padding: 16, fontSize: 12, color: "#a8a29e" }}>No tasks logged.</div>}
        </Card>

        {job.photos.length > 0 && (
          <Card style={{ padding: 16 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>Condition photos — intake</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginTop: 12 }}>
              {job.photos.map((p, i) => (
                <Placeholder key={i} label={p} style={{ aspectRatio: "4/3" }} />
              ))}
            </div>
          </Card>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {job.invoiceId && (
          <Card style={{ padding: 16 }}>
            <div style={{ font: "11px ui-monospace,Menlo,monospace", color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>Invoice</div>
            <div
              onClick={() => navigate(`/invoices/${job.invoiceId}`)}
              style={{
                marginTop: 12,
                height: 34,
                border: "1px solid rgba(0,0,0,.12)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              View invoice →
            </div>
          </Card>
        )}
        {job.notes && (
          <Card style={{ padding: 16 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600 }}>Notes</div>
            <div style={{ fontSize: 11.5, color: "#57534e", lineHeight: 1.55, marginTop: 8 }}>{job.notes}</div>
          </Card>
        )}
      </div>
    </div>
  );
}
