import { Router } from "express";
import { prisma } from "../prisma";
import { ACCENT } from "../lib";

export const reportsRouter = Router();

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmtLakh = (rupees: number) => "₹" + (rupees / 100000).toFixed(1) + "L";

reportsRouter.get("/", async (_req, res) => {
  const now = new Date();
  const invoices = await prisma.invoice.findMany({
    include: { job: { include: { vehicle: { include: { carBand: true } } } }, customer: true },
  });

  const months: { label: string; year: number; month: number }[] = [];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: MONTH_NAMES[d.getMonth()], year: d.getFullYear(), month: d.getMonth() });
  }
  const monthlyTotals = months.map(({ year, month }) =>
    invoices
      .filter((inv) => inv.issueDate.getFullYear() === year && inv.issueDate.getMonth() === month)
      .reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0)
  );
  const maxMonthly = Math.max(...monthlyTotals, 1);
  const chart = months.map((m, i) => ({
    m: m.label,
    val: fmtLakh(monthlyTotals[i]),
    bar: `width:100%;border-radius:5px 5px 0 0;height:${Math.max(4, Math.round((monthlyTotals[i] / maxMonthly) * 100))}%;background:${
      i === months.length - 1 ? ACCENT : "rgba(185,28,28,.22)"
    }`,
  }));

  const thisMonthInvoices = invoices.filter((inv) => inv.issueDate.getFullYear() === now.getFullYear() && inv.issueDate.getMonth() === now.getMonth());
  const revenueMTD = thisMonthInvoices.reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0);
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthInvoices = invoices.filter((inv) => inv.issueDate.getFullYear() === lastMonthDate.getFullYear() && inv.issueDate.getMonth() === lastMonthDate.getMonth());
  const revenueLastMonth = lastMonthInvoices.reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0);
  const revenueGrowthPct = revenueLastMonth > 0 ? Math.round(((revenueMTD - revenueLastMonth) / revenueLastMonth) * 100) : 0;

  const avgTicket = thisMonthInvoices.length ? Math.round(revenueMTD / thisMonthInvoices.length) : 0;

  const visitsByCustomer = new Map<string, number>();
  for (const inv of invoices) visitsByCustomer.set(inv.customerId, (visitsByCustomer.get(inv.customerId) ?? 0) + 1);
  const repeatCustomers = [...visitsByCustomer.values()].filter((v) => v > 1).length;
  const repeatRate = visitsByCustomer.size ? Math.round((repeatCustomers / visitsByCustomer.size) * 100) : 0;

  const bandTotals = new Map<string, number>();
  for (const inv of thisMonthInvoices) {
    const band = inv.job?.vehicle.carBand.name;
    if (!band) continue;
    bandTotals.set(band, (bandTotals.get(band) ?? 0) + inv.subtotal * (1 + inv.taxRate));
  }
  const maxBand = Math.max(...bandTotals.values(), 1);
  const bandRev = [...bandTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, amt], i) => ({
      name,
      amt: fmtLakh(amt),
      bar: `height:100%;width:${Math.round((amt / maxBand) * 100)}%;background:${i === 0 ? ACCENT : `rgba(185,28,28,${Math.max(0.25, 0.78 - i * 0.15)})`}`,
    }));

  res.json({
    repKpis: [
      { label: "Revenue MTD", value: fmtLakh(revenueMTD), sub: `${revenueGrowthPct >= 0 ? "+" : ""}${revenueGrowthPct}% vs last month` },
      { label: "Invoices MTD", value: String(thisMonthInvoices.length), sub: `${lastMonthInvoices.length} last month` },
      { label: "Avg ticket", value: "₹" + avgTicket.toLocaleString("en-IN"), sub: "this month" },
      { label: "Repeat rate", value: `${repeatRate}%`, sub: "of all customers" },
    ],
    chart,
    bandRev,
  });
});
