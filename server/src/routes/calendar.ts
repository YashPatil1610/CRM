import { Router } from "express";
import { prisma } from "../prisma";
import { ACCENT } from "../lib";

export const calendarRouter = Router();

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const hourLabel = (h: number) => (h > 12 ? `${h - 12} PM` : h === 12 ? "12 PM" : `${h} AM`);

calendarRouter.get("/", async (req, res) => {
  const dateStr = (req.query.date as string) ?? new Date().toISOString().slice(0, 10);
  const dayStart = new Date(`${dateStr}T00:00:00`);

  const bays = await prisma.bay.findMany({ orderBy: { sortOrder: "asc" } });
  const jobs = await prisma.job.findMany({
    where: { bayId: { not: null }, scheduledStart: { not: null } },
    include: { vehicle: true, staff: true, tasks: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  const dayJobs = jobs.filter((j) => j.scheduledStart && j.scheduledStart.toDateString() === dayStart.toDateString());

  const blocks = dayJobs
    .filter((j) => j.bayId && j.scheduledStart && j.scheduledEnd)
    .map((j) => {
      const bayIndex = bays.findIndex((b) => b.id === j.bayId);
      const startHourFloat = j.scheduledStart!.getHours() + j.scheduledStart!.getMinutes() / 60;
      const endHourFloat = j.scheduledEnd!.getHours() + j.scheduledEnd!.getMinutes() / 60;
      const row = Math.max(0, Math.round((startHourFloat - HOURS[0]) * 1));
      const span = Math.max(1, Math.round(endHourFloat - startHourFloat));
      const color = j.assignedColor ?? ACCENT;
      return {
        car: `${j.vehicle.make} ${j.vehicle.model}`,
        svc: j.tasks[0]?.name ?? "Service",
        who: j.staff?.name ?? "unassigned",
        style:
          `grid-column:${bayIndex + 2};grid-row:${row + 1} / span ${span};margin:3px;padding:8px 9px;` +
          `border-radius:7px;display:flex;flex-direction:column;color:#fff;background:${color};overflow:hidden`,
      };
    });

  res.json({
    bayNames: bays.map((b) => b.name),
    hoursList: HOURS.map(hourLabel),
    blocks,
  });
});
