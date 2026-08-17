import { Router } from "express";
import { prisma } from "../prisma";
import { ACCENT, startOfWeek } from "../lib";

export const staffRouter = Router();

const WEEKLY_TARGET_HRS = 40;

staffRouter.get("/", async (_req, res) => {
  const staffList = await prisma.staff.findMany();
  const weekStart = startOfWeek(new Date());

  const jobs = await prisma.job.findMany({
    where: { staffId: { not: null }, scheduledStart: { gte: weekStart } },
    include: { tasks: true, bay: true },
  });

  const payload = staffList.map((s) => {
    const myJobs = jobs.filter((j) => j.staffId === s.id);
    const bookedHrs = Math.min(
      WEEKLY_TARGET_HRS,
      myJobs.reduce((sum, j) => sum + (j.scheduledStart && j.scheduledEnd ? (j.scheduledEnd.getTime() - j.scheduledStart.getTime()) / 3600000 : 2), 0)
    );
    const pct = Math.round((bookedHrs / WEEKLY_TARGET_HRS) * 100);
    const activeJob = myJobs.find((j) => j.status === "IN_BAY");
    const status = activeJob ? `In ${activeJob.bay?.name ?? "bay"}` : s.role === "Front desk" ? "At desk" : "Free";
    const color = pct >= 90 ? ACCENT : pct >= 60 ? "#15803d" : "#a16207";
    return {
      id: s.id,
      init: s.initials,
      name: s.name,
      role: s.role,
      skills: s.skills,
      bookedHrs: Math.round(bookedHrs * 10) / 10,
      pct,
      status,
      barColor: color,
      tagColor: status === "Free" ? "#57534e" : color,
    };
  });

  res.json(payload);
});
