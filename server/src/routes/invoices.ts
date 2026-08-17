import { Router } from "express";
import { prisma } from "../prisma";

export const invoicesRouter = Router();

invoicesRouter.get("/", async (_req, res) => {
  const invoices = await prisma.invoice.findMany({
    where: { customer: { name: { notIn: ["Walk-in / phone booking", "Recurring / historical customers"] } } },
    include: { payments: true, customer: true },
    orderBy: { issueDate: "desc" },
    take: 50,
  });
  res.json(
    invoices.map((inv) => {
      const total = Math.round(inv.subtotal * (1 + inv.taxRate));
      const balance = total - inv.advancePaid;
      return { id: inv.id, invoiceNumber: inv.invoiceNumber, customer: inv.customer.name, total, balance, issueDate: inv.issueDate };
    })
  );
});

invoicesRouter.get("/:id", async (req, res) => {
  const inv = await prisma.invoice.findUnique({
    where: { id: req.params.id },
    include: {
      lines: { orderBy: { sortOrder: "asc" } },
      payments: { orderBy: { when: "asc" } },
      customer: true,
      job: { include: { vehicle: { include: { carBand: true } } } },
    },
  });
  if (!inv) return res.status(404).json({ error: "Invoice not found" });
  const tax = Math.round(inv.subtotal * inv.taxRate);
  const total = inv.subtotal + tax;
  const balanceDue = total - inv.advancePaid;
  res.json({
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    issueDate: inv.issueDate,
    customer: { name: inv.customer.name, phone: inv.customer.phone },
    vehicle: inv.job?.vehicle
      ? { name: `${inv.job.vehicle.make} ${inv.job.vehicle.model}`, type: inv.job.vehicle.carBand.name, reg: inv.job.vehicle.regNumber }
      : null,
    lines: inv.lines.map((l) => ({ name: l.name, note: l.note, qty: l.qty, rate: l.rate, amount: l.amount })),
    subtotal: inv.subtotal,
    tax,
    advancePaid: inv.advancePaid,
    total,
    balanceDue,
    payments: inv.payments.map((p) => ({ when: p.when, label: p.label, amount: p.amount, received: p.received })),
  });
});

invoicesRouter.post("/:id/payments", async (req, res) => {
  const { amount, label } = req.body as { amount: number; label?: string };
  if (!amount || amount <= 0) return res.status(400).json({ error: "amount must be positive" });
  const inv = await prisma.invoice.findUnique({ where: { id: req.params.id } });
  if (!inv) return res.status(404).json({ error: "Invoice not found" });

  await prisma.payment.create({ data: { invoiceId: inv.id, amount, label: label ?? "Payment received", received: true } });
  const updated = await prisma.invoice.update({
    where: { id: inv.id },
    data: { advancePaid: inv.advancePaid + amount },
    include: { payments: true },
  });
  res.json(updated);
});
