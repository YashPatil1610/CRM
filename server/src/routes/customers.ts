import { Router } from "express";
import { prisma } from "../prisma";

export const customersRouter = Router();

customersRouter.get("/", async (_req, res) => {
  const customers = await prisma.customer.findMany({
    where: { name: { notIn: ["Walk-in / phone booking", "Recurring / historical customers"] } },
    include: {
      vehicles: true,
      invoices: { include: { lines: true } },
    },
    orderBy: { customerSince: "desc" },
  });
  const payload = customers.map((c) => {
    const lifetime = c.invoices.reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0);
    return {
      id: c.id,
      name: c.name,
      carCount: c.vehicles.length,
      lifetime: Math.round(lifetime),
    };
  });
  res.json(payload);
});

customersRouter.get("/:id", async (req, res) => {
  const c = await prisma.customer.findUnique({
    where: { id: req.params.id },
    include: {
      vehicles: { include: { carBand: true } },
      invoices: {
        orderBy: { issueDate: "desc" },
        include: { lines: true, job: { include: { vehicle: true } } },
      },
    },
  });
  if (!c) return res.status(404).json({ error: "Customer not found" });

  const lifetime = c.invoices.reduce((sum, inv) => sum + inv.subtotal * (1 + inv.taxRate), 0);
  const history = c.invoices.map((inv) => ({
    date: inv.issueDate,
    car: inv.job?.vehicle ? `${inv.job.vehicle.make} ${inv.job.vehicle.model}` : "—",
    svc: inv.lines[0]?.name ?? "—",
    status: inv.advancePaid >= Math.round(inv.subtotal * (1 + inv.taxRate)) ? "Paid" : "Balance due",
    amount: Math.round(inv.subtotal * (1 + inv.taxRate)),
  }));

  res.json({
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    customerSince: c.customerSince,
    lifetime: Math.round(lifetime),
    visits: c.invoices.length,
    vehicles: c.vehicles.map((v) => ({
      id: v.id,
      name: `${v.make} ${v.model}`,
      type: v.carBand.name,
      reg: v.regNumber,
      notes: v.notes,
    })),
    history,
  });
});

customersRouter.post("/", async (req, res) => {
  const { name, phone, email } = req.body as { name: string; phone: string; email?: string };
  if (!name || !phone) return res.status(400).json({ error: "name and phone are required" });
  const customer = await prisma.customer.create({ data: { name, phone, email } });
  res.status(201).json(customer);
});
