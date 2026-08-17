import { Router } from "express";
import { prisma } from "../prisma";
import { round100 } from "../lib";
import { BookingStatus, JobStatus } from "@prisma/client";

export const bookingsRouter = Router();

bookingsRouter.get("/slots", async (req, res) => {
  const dateStr = (req.query.date as string) ?? new Date().toISOString().slice(0, 10);
  const totalBays = await prisma.bay.count();
  const dayStart = new Date(`${dateStr}T00:00:00`);
  const jobs = await prisma.job.findMany({
    where: { scheduledStart: { not: null }, scheduledEnd: { not: null } },
  });
  const dayJobs = jobs.filter((j) => j.scheduledStart && j.scheduledStart.toDateString() === dayStart.toDateString());

  const slotDefs = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
  const slots = slotDefs.map((h) => {
    const slotTime = new Date(dayStart);
    slotTime.setHours(h, 0, 0, 0);
    const occupied = dayJobs.filter((j) => j.scheduledStart! <= slotTime && j.scheduledEnd! > slotTime).length;
    const free = Math.max(0, totalBays - occupied);
    const label = h > 12 ? `${h - 12}:00 PM` : h === 12 ? "12:00 PM" : `${h}:00 AM`;
    return {
      time: label,
      note: free === 0 ? "full" : `${free} bay${free === 1 ? "" : "s"}`,
      full: free === 0,
      hour: h,
    };
  });
  res.json(slots);
});

bookingsRouter.post("/", async (req, res) => {
  const body = req.body as {
    customerId?: string;
    customerName?: string;
    phone?: string;
    vehicle: { make: string; model: string; regNumber: string; colour?: string; carBandId: string };
    serviceIds: string[];
    date: string;
    hour: number;
    slotLabel: string;
  };

  if (!body.vehicle || !body.serviceIds?.length || !body.date || body.hour == null) {
    return res.status(400).json({ error: "vehicle, serviceIds, date and hour are required" });
  }

  let customerId = body.customerId;
  if (!customerId) {
    if (!body.customerName || !body.phone) {
      return res.status(400).json({ error: "customerName and phone are required for a new customer" });
    }
    const customer = await prisma.customer.create({ data: { name: body.customerName, phone: body.phone } });
    customerId = customer.id;
  }

  const vehicle = await prisma.vehicle.create({
    data: {
      customerId,
      make: body.vehicle.make,
      model: body.vehicle.model,
      regNumber: body.vehicle.regNumber,
      colour: body.vehicle.colour,
      carBandId: body.vehicle.carBandId,
    },
  });

  const band = await prisma.carBand.findUniqueOrThrow({ where: { id: body.vehicle.carBandId } });
  const services = await prisma.service.findMany({ where: { id: { in: body.serviceIds } } });
  const totalHrs = services.reduce((a, s) => a + s.durationHrs, 0);

  const scheduledStart = new Date(`${body.date}T00:00:00`);
  scheduledStart.setHours(body.hour, 0, 0, 0);
  const scheduledEnd = new Date(scheduledStart);
  scheduledEnd.setHours(scheduledEnd.getHours() + Math.max(1, Math.ceil(totalHrs)));

  const booking = await prisma.booking.create({
    data: {
      customerId,
      vehicleId: vehicle.id,
      date: scheduledStart,
      slotLabel: body.slotLabel,
      status: BookingStatus.CONFIRMED,
      services: {
        create: services.map((s) => ({ serviceId: s.id, price: round100(s.basePrice * band.multiplier) })),
      },
    },
    include: { services: { include: { service: true } }, customer: true, vehicle: { include: { carBand: true } } },
  });

  const jobCount = await prisma.job.count();
  const job = await prisma.job.create({
    data: {
      jobNumber: `JOB-${2500 + jobCount}`,
      bookingId: booking.id,
      customerId,
      vehicleId: vehicle.id,
      status: JobStatus.WAITING,
      scheduledStart,
      scheduledEnd,
      tasks: {
        create: services.map((s, i) => ({ name: s.name, note: s.note, sortOrder: i })),
      },
    },
  });

  const sub = booking.services.reduce((a, s) => a + s.price, 0);
  res.status(201).json({
    booking,
    job,
    subtotal: sub,
    tax: Math.round(sub * 0.18),
    total: Math.round(sub * 1.18),
    hours: totalHrs,
  });
});
