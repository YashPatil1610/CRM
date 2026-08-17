import { Router } from "express";
import { prisma } from "../prisma";
import { isHighValueBand } from "../lib";

export const dashboardRouter = Router();

const money = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

dashboardRouter.get("/", async (_req, res) => {
  const now = new Date();
  const dayStart = new Date(now);
  dayStart.setHours(0, 0, 0, 0);
  const dayEnd = new Date(now);
  dayEnd.setHours(23, 59, 59, 999);

  const [todaysInvoices, jobsInBay, totalBays, todaysBookings, recentInvoices] = await Promise.all([
    prisma.invoice.findMany({ where: { issueDate: { gte: dayStart, lte: dayEnd } } }),
    prisma.job.count({ where: { status: "IN_BAY" } }),
    prisma.bay.count(),
    prisma.booking.findMany({
      where: { date: { gte: dayStart, lte: dayEnd } },
      include: { vehicle: { include: { carBand: true } }, services: { include: { service: true } } },
      orderBy: { date: "asc" },
    }),
    prisma.invoice.findMany({ orderBy: { issueDate: "desc" }, take: 30 }),
  ]);

  const revenueToday = todaysInvoices.reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0);
  const avgTicket = recentInvoices.length ? recentInvoices.reduce((s, i) => s + i.subtotal * (1 + i.taxRate), 0) / recentInvoices.length : 0;

  const bays = await prisma.bay.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      jobs: {
        where: { status: "IN_BAY" },
        include: { vehicle: true, tasks: { orderBy: { sortOrder: "asc" } } },
        take: 1,
        orderBy: { createdAt: "desc" },
      },
    },
  });
  const bayStatus = bays.map((b) => {
    const job = b.jobs[0];
    if (!job) {
      return {
        name: b.name,
        car: "—",
        job: "Free",
        eta: "—",
        dot: "width:7px;height:7px;border-radius:50%;background:#a8a29e",
        bar: "height:100%;width:0%;background:#a8a29e",
      };
    }
    const doneCount = job.tasks.filter((t) => t.status === "DONE").length;
    const pct = job.tasks.length ? Math.round((doneCount / job.tasks.length) * 100) : 40;
    let eta = "in progress";
    let dotColor = "#15803d";
    if (job.scheduledEnd) {
      const diffMin = Math.round((job.scheduledEnd.getTime() - Date.now()) / 60000);
      if (diffMin >= 0) {
        eta = diffMin >= 60 ? `${Math.round(diffMin / 60)}h left` : `${diffMin}m left`;
      } else {
        const overMin = -diffMin;
        eta = `overdue ${overMin >= 60 ? Math.round(overMin / 60) + "h" : overMin + "m"}`;
        dotColor = "#b91c1c";
      }
    }
    return {
      name: b.name,
      car: `${job.vehicle.make} ${job.vehicle.model}`,
      job: job.tasks[0]?.name ?? "In progress",
      eta,
      dot: `width:7px;height:7px;border-radius:50%;background:${dotColor}`,
      bar: `height:100%;width:${pct}%;background:${dotColor}`,
    };
  });

  const arrivals = todaysBookings.map((b) => ({
    time: b.slotLabel,
    car: `${b.vehicle.make} ${b.vehicle.model}`,
    svc: b.services[0]?.service.name ?? "—",
    type: b.vehicle.carBand.name,
    tag: isHighValueBand(b.vehicle.carBand.name)
      ? "padding:3px 7px;border-radius:20px;font-size:10px;font-weight:600;background:rgba(185,28,28,.1);color:#b91c1c;margin-left:auto;white-space:nowrap"
      : "padding:3px 7px;border-radius:20px;font-size:10px;font-weight:600;background:rgba(0,0,0,.06);color:#57534e;margin-left:auto;white-space:nowrap",
  }));

  res.json({
    kpis: [
      { label: "Revenue today", value: money(revenueToday), sub: `${todaysInvoices.length} invoice${todaysInvoices.length === 1 ? "" : "s"} closed` },
      { label: "Jobs in bay", value: `${jobsInBay} / ${totalBays}`, sub: jobsInBay >= totalBays ? "Bays fully committed" : `${totalBays - jobsInBay} bay(s) free` },
      { label: "Bookings today", value: String(todaysBookings.length), sub: `${todaysBookings.filter((b) => b.status === "PENDING").length} awaiting confirmation` },
      { label: "Avg ticket", value: money(avgTicket), sub: "trailing 30 invoices" },
    ],
    bays: bayStatus,
    arrivals,
  });
});
