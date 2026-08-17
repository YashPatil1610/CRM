import { Router } from "express";
import { prisma } from "../prisma";
import { round100 } from "../lib";

export const metaRouter = Router();

metaRouter.get("/car-bands", async (_req, res) => {
  const bands = await prisma.carBand.findMany({ orderBy: { sortOrder: "asc" } });
  res.json(bands);
});

metaRouter.get("/services", async (_req, res) => {
  const bands = await prisma.carBand.findMany({ orderBy: { sortOrder: "asc" } });
  const groups = await prisma.serviceGroup.findMany({
    orderBy: { sortOrder: "asc" },
    include: { services: { orderBy: { sortOrder: "asc" } } },
  });
  const payload = groups.map((g) => ({
    id: g.id,
    name: g.name,
    services: g.services.map((s) => ({
      id: s.id,
      name: s.name,
      note: s.note,
      basePrice: s.basePrice,
      durationHrs: s.durationHrs,
      pricesByBand: Object.fromEntries(bands.map((b) => [b.name, round100(s.basePrice * b.multiplier)])),
    })),
  }));
  res.json({ bands, groups: payload });
});

metaRouter.get("/catalog", async (_req, res) => {
  const bands = await prisma.carBand.findMany({ orderBy: { sortOrder: "asc" } });
  const groups = await prisma.serviceGroup.findMany({
    orderBy: { sortOrder: "asc" },
    include: { services: { orderBy: { sortOrder: "asc" } } },
  });
  const matrix = groups.map((g) => ({
    name: g.name,
    rows: g.services.map((s) => ({
      name: s.name,
      note: s.note,
      cells: bands.map((b) => round100(s.basePrice * b.multiplier)),
    })),
  }));
  res.json({ bandHeads: bands.map((b) => b.name), matrix });
});
