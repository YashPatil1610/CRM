import { Router } from "express";
import { prisma } from "../prisma";
import { ACCENT, bandAbbrev } from "../lib";
import { TaskStatus } from "@prisma/client";

export const jobsRouter = Router();

jobsRouter.get("/", async (req, res) => {
  const status = req.query.status as string | undefined;
  const jobs = await prisma.job.findMany({
    where: status ? { status: status as any } : { status: { not: "DONE" } },
    include: { customer: true, vehicle: { include: { carBand: true } }, bay: true, staff: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json(
    jobs.map((j) => ({
      id: j.id,
      jobNumber: j.jobNumber,
      status: j.status,
      car: `${j.vehicle.make} ${j.vehicle.model}`,
      type: j.vehicle.carBand.name,
      customer: j.customer.name,
      bay: j.bay?.name ?? null,
      staff: j.staff?.name ?? null,
    }))
  );
});

jobsRouter.get("/:id", async (req, res) => {
  const j = await prisma.job.findUnique({
    where: { id: req.params.id },
    include: {
      customer: true,
      vehicle: { include: { carBand: true } },
      bay: true,
      staff: true,
      tasks: { orderBy: { sortOrder: "asc" } },
      photos: true,
      invoice: true,
    },
  });
  if (!j) return res.status(404).json({ error: "Job not found" });
  res.json({
    id: j.id,
    jobNumber: j.jobNumber,
    status: j.status,
    customer: j.customer.name,
    vehicle: { name: `${j.vehicle.make} ${j.vehicle.model}`, type: j.vehicle.carBand.name, reg: j.vehicle.regNumber },
    bay: j.bay?.name ?? null,
    staff: j.staff?.name ?? null,
    promisedAt: j.promisedAt,
    notes: j.notes,
    tasks: j.tasks.map((t) => ({ id: t.id, name: t.name, note: t.note, status: t.status, doneAt: t.doneAt })),
    photos: j.photos.map((p) => p.label),
    invoiceId: j.invoice?.id ?? null,
  });
});

jobsRouter.patch("/:id", async (req, res) => {
  const { status, bayId, staffId } = req.body as { status?: string; bayId?: string; staffId?: string };
  const job = await prisma.job.update({
    where: { id: req.params.id },
    data: { ...(status ? { status: status as any } : {}), ...(bayId !== undefined ? { bayId } : {}), ...(staffId !== undefined ? { staffId } : {}) },
  });
  res.json(job);
});

jobsRouter.patch("/:id/tasks/:taskId", async (req, res) => {
  const task = await prisma.jobTask.findUnique({ where: { id: req.params.taskId } });
  if (!task || task.jobId !== req.params.id) return res.status(404).json({ error: "Task not found" });
  const nextStatus = task.status === TaskStatus.DONE ? TaskStatus.PENDING : TaskStatus.DONE;
  const updated = await prisma.jobTask.update({
    where: { id: task.id },
    data: { status: nextStatus, doneAt: nextStatus === TaskStatus.DONE ? new Date() : null },
  });
  res.json(updated);
});

const dcard = "background:#1f1f1d;border:1px solid rgba(245,245,244,.1);border-radius:9px;padding:12px";

jobsRouter.get("/board/floor", async (_req, res) => {
  const jobs = await prisma.job.findMany({
    where: { status: { in: ["WAITING", "PREP", "IN_BAY", "READY"] } },
    include: { vehicle: { include: { carBand: true } }, staff: true, tasks: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "asc" },
  });
  const now = Date.now();
  const cols = [
    { key: "WAITING", name: "Waiting" },
    { key: "PREP", name: "Prep" },
    { key: "IN_BAY", name: "In bay" },
    { key: "READY", name: "Ready" },
  ].map((col) => {
    const colJobs = jobs.filter((j) => j.status === col.key);
    const cards = colJobs.map((j) => {
      let eta = "—";
      let etaColor = "rgba(245,245,244,.4)";
      if (col.key === "READY") {
        eta = "collect";
        etaColor = "#4ade80";
      } else if (j.scheduledEnd) {
        const diffMin = Math.round((j.scheduledEnd.getTime() - now) / 60000);
        if (diffMin >= 0) {
          eta = diffMin >= 60 ? `${(diffMin / 60).toFixed(1)}h` : `${diffMin}m`;
          etaColor = "#4ade80";
        } else {
          const overMin = -diffMin;
          eta = overMin >= 60 ? `${(overMin / 60).toFixed(1)}h over` : `${overMin}m over`;
          etaColor = "#f87171";
        }
      }
      return {
        car: `${j.vehicle.make} ${j.vehicle.model}`,
        type: bandAbbrev(j.vehicle.carBand.name),
        svc: j.tasks[0]?.name ?? "—",
        who: j.staff?.name ?? "unassigned",
        eta,
        etaColor,
        style: dcard + (j.assignedColor ? `;border-color:${j.assignedColor === ACCENT ? ACCENT : "rgba(245,245,244,.1)"}` : ""),
      };
    });
    return { name: col.name, count: String(colJobs.length), cards };
  });
  res.json({ darkCols: cols });
});
