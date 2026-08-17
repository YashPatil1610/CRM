import { PrismaClient, JobStatus, BookingStatus, TaskStatus } from "@prisma/client";

const prisma = new PrismaClient();

const round100 = (n: number) => Math.round(n / 100) * 100;

const A = "#b91c1c";

async function main() {
  const already = await prisma.carBand.count();
  if (already > 0) {
    console.log("Database already has data — skipping seed.");
    return;
  }

  await prisma.payment.deleteMany();
  await prisma.invoiceLine.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.jobPhoto.deleteMany();
  await prisma.jobTask.deleteMany();
  await prisma.job.deleteMany();
  await prisma.bookingService.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.service.deleteMany();
  await prisma.serviceGroup.deleteMany();
  await prisma.carBand.deleteMany();
  await prisma.bay.deleteMany();
  await prisma.staff.deleteMany();

  const carBandDefs = [
    { name: "Hatchback", example: "Swift, i20", multiplier: 0.85 },
    { name: "Sedan", example: "City, Verna", multiplier: 1 },
    { name: "SUV", example: "Creta, Seltos", multiplier: 1.2 },
    { name: "HUV", example: "Fortuner, Safari", multiplier: 1.35 },
    { name: "Luxury", example: "BMW, Merc", multiplier: 1.65 },
    { name: "Coupe / 2-door", example: "Mustang, GT", multiplier: 1.45 },
  ];
  const carBands: Record<string, Awaited<ReturnType<typeof prisma.carBand.create>>> = {};
  for (let i = 0; i < carBandDefs.length; i++) {
    const d = carBandDefs[i];
    carBands[d.name] = await prisma.carBand.create({ data: { ...d, sortOrder: i } });
  }

  const groupDefs = ["Paint protection film", "Ceramic coating", "Window film", "Washing & detailing"];
  const groups: Record<string, Awaited<ReturnType<typeof prisma.serviceGroup.create>>> = {};
  for (let i = 0; i < groupDefs.length; i++) {
    groups[groupDefs[i]] = await prisma.serviceGroup.create({ data: { name: groupDefs[i], sortOrder: i } });
  }

  const svcDefs = [
    { g: "Paint protection film", name: "PPF — Front Kit", note: "Bonnet, fenders, mirrors · 3 days", basePrice: 38000, durationHrs: 22 },
    { g: "Paint protection film", name: "PPF — Full Body", note: "Full panel wrap, 10 yr warranty · 5 days", basePrice: 95000, durationHrs: 40 },
    { g: "Ceramic coating", name: "Ceramic — 3 Year", note: "2-step polish + single layer", basePrice: 18000, durationHrs: 10 },
    { g: "Ceramic coating", name: "Ceramic — 5 Year", note: "Paint correction + twin layer", basePrice: 28000, durationHrs: 16 },
    { g: "Window film", name: "Window Film — Full Car", note: "Heat-reject, all glass", basePrice: 9500, durationHrs: 4 },
    { g: "Window film", name: "Windshield Film", note: "Front glass only", basePrice: 4500, durationHrs: 2 },
    { g: "Washing & detailing", name: "Wash — Express", note: "Foam, dry, tyre dressing · 45 min", basePrice: 1200, durationHrs: 1 },
    { g: "Washing & detailing", name: "Wash — Premium Detail", note: "Interior deep clean + wax", basePrice: 3500, durationHrs: 3 },
  ];
  const services: Record<string, Awaited<ReturnType<typeof prisma.service.create>>> = {};
  const groupSortCounters: Record<string, number> = {};
  for (const d of svcDefs) {
    const sortOrder = groupSortCounters[d.g] ?? 0;
    groupSortCounters[d.g] = sortOrder + 1;
    services[d.name] = await prisma.service.create({
      data: {
        groupId: groups[d.g].id,
        name: d.name,
        note: d.note,
        basePrice: d.basePrice,
        durationHrs: d.durationHrs,
        sortOrder,
      },
    });
  }
  const priceFor = (svcName: string, bandName: string) =>
    round100(services[svcName].basePrice * carBands[bandName].multiplier);

  const bayDefs = ["Bay 1", "Bay 2", "Bay 3", "Bay 4"];
  const bays: Record<string, Awaited<ReturnType<typeof prisma.bay.create>>> = {};
  for (let i = 0; i < bayDefs.length; i++) {
    bays[bayDefs[i]] = await prisma.bay.create({ data: { name: bayDefs[i], sortOrder: i } });
  }

  const staffDefs = [
    { init: "IQ", name: "Imran Qureshi", role: "Senior detailer", skills: "PPF, paint correction" },
    { init: "SP", name: "Sameer Patil", role: "Detailer", skills: "Ceramic, polishing" },
    { init: "VB", name: "Vikas Bhosale", role: "Detailer", skills: "Wash, window film" },
    { init: "AN", name: "Ajay Nair", role: "Trainee", skills: "Wash, interior" },
    { init: "RD", name: "Rekha Deshmukh", role: "Front desk", skills: "Bookings, billing" },
  ];
  const staff: Record<string, Awaited<ReturnType<typeof prisma.staff.create>>> = {};
  for (const d of staffDefs) {
    staff[d.init] = await prisma.staff.create({ data: { name: d.name, initials: d.init, role: d.role, skills: d.skills } });
  }

  const aditi = await prisma.customer.create({
    data: {
      name: "Aditi Sharma",
      phone: "+91 98204 41120",
      email: "aditi.s@gmail.com",
      customerSince: new Date("2023-03-01"),
    },
  });
  const fortuner = await prisma.vehicle.create({
    data: {
      customerId: aditi.id,
      make: "Toyota",
      model: "Fortuner",
      carBandId: carBands["HUV"].id,
      regNumber: "MH 12 JQ 8841",
      colour: "Pearl white — gloss",
      notes: "PPF applied Aug 2026 · warranty to 2036",
    },
  });
  const city = await prisma.vehicle.create({
    data: {
      customerId: aditi.id,
      make: "Honda",
      model: "City",
      carBandId: carBands["Sedan"].id,
      regNumber: "MH 12 AB 4402",
      notes: "Ceramic 3-yr, due for top-up Nov 2026",
    },
  });

  const otherCustomerDefs = [
    { name: "Rohan Mehta", phone: "+91 98200 11223", cars: 1 },
    { name: "Farah Qureshi", phone: "+91 98201 33445", cars: 3 },
    { name: "Suresh Iyer", phone: "+91 98202 55667", cars: 1 },
    { name: "Neha Bansal", phone: "+91 98203 77889", cars: 2 },
    { name: "Karan Vora", phone: "+91 98204 99001", cars: 1 },
  ];
  for (const d of otherCustomerDefs) {
    const c = await prisma.customer.create({ data: { name: d.name, phone: d.phone } });
    for (let i = 0; i < d.cars; i++) {
      await prisma.vehicle.create({
        data: {
          customerId: c.id,
          make: "Maruti",
          model: "Swift",
          carBandId: carBands["Hatchback"].id,
          regNumber: `MH 14 ${String.fromCharCode(65 + i)}${String.fromCharCode(66 + i)} ${1000 + i}`,
        },
      });
    }
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const at = (h: number, m = 0) => {
    const d = new Date(today);
    d.setHours(h, m, 0, 0);
    return d;
  };

  const job2418 = await prisma.job.create({
    data: {
      jobNumber: "JOB-2418",
      customerId: aditi.id,
      vehicleId: fortuner.id,
      bayId: bays["Bay 2"].id,
      staffId: staff["IQ"].id,
      status: JobStatus.IN_BAY,
      promisedAt: (() => { const d = new Date(today); d.setDate(d.getDate() + 2); d.setHours(18, 0, 0, 0); return d; })(),
      startedAt: at(8, 0),
      scheduledStart: at(8, 0),
      scheduledEnd: at(10, 0),
      assignedColor: A,
      notes:
        "Deep scratch on rear left quarter, photographed at intake. Customer approved polishing before PPF. Do not wash roof rails — loose trim.",
      tasks: {
        create: [
          { name: "Intake inspection + photos", note: "12 photos logged", status: TaskStatus.DONE, doneAt: at(9, 10), sortOrder: 0 },
          { name: "Wash and decontamination", note: "Clay bar, iron remover", status: TaskStatus.DONE, doneAt: at(10, 40), sortOrder: 1 },
          { name: "Paint correction — 2 step", note: "Rear left quarter scratch", status: TaskStatus.IN_PROGRESS, sortOrder: 2 },
          { name: "PPF application — panels", note: "Bonnet, roof, doors, fenders", status: TaskStatus.PENDING, sortOrder: 3 },
          { name: "Final QC + handover", note: "Owner walkaround", status: TaskStatus.PENDING, sortOrder: 4 },
        ],
      },
      photos: { create: ["front 3/4", "rear left", "dashboard", "odometer"].map((label) => ({ label })) },
    },
  });

  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-0418",
      jobId: job2418.id,
      customerId: aditi.id,
      subtotal: 125847,
      taxRate: 0.18,
      advancePaid: 50000,
      lines: {
        create: [
          { serviceId: services["PPF — Full Body"].id, name: "PPF — Full Body", note: "HUV band × 1.35 · 10 yr warranty", qty: 1, rate: 128300, amount: 128300, sortOrder: 0 },
          { name: "Paint correction — 2 step", note: "Rear left quarter", qty: 1, rate: 8000, amount: 8000, sortOrder: 1 },
          { name: "Loyalty credit", note: "11th visit", qty: 1, rate: -10453, amount: -10453, sortOrder: 2 },
        ],
      },
      payments: {
        create: [
          { when: new Date(today.getFullYear(), today.getMonth(), 12), label: "advance, UPI", amount: 50000, received: true },
          { when: new Date(today.getFullYear(), today.getMonth(), 20), label: "Balance due on delivery", amount: 98500, received: false },
        ],
      },
    },
  });

  await prisma.job.create({
    data: {
      jobNumber: "JOB-2419",
      customerId: aditi.id,
      vehicleId: city.id,
      bayId: bays["Bay 1"].id,
      staffId: staff["SP"].id,
      status: JobStatus.IN_BAY,
      scheduledStart: at(12, 0),
      scheduledEnd: at(14, 0),
      assignedColor: "#57534e",
      tasks: { create: [{ name: "Wash — Premium Detail", note: "Interior deep clean + wax", status: TaskStatus.IN_PROGRESS, sortOrder: 0 }] },
    },
  });

  const cust2 = await prisma.customer.create({ data: { name: "Priya Nair", phone: "+91 98205 11002" } });
  const city2 = await prisma.vehicle.create({ data: { customerId: cust2.id, make: "Honda", model: "City", carBandId: carBands["Sedan"].id, regNumber: "MH 12 CD 5511" } });
  await prisma.job.create({
    data: {
      jobNumber: "JOB-2420",
      customerId: cust2.id,
      vehicleId: city2.id,
      bayId: bays["Bay 2"].id,
      staffId: staff["SP"].id,
      status: JobStatus.IN_BAY,
      scheduledStart: at(9, 0),
      scheduledEnd: at(12, 0),
      assignedColor: "#0f766e",
      tasks: { create: [{ name: "Ceramic — 5 Year", note: "Paint correction + twin layer", status: TaskStatus.IN_PROGRESS, sortOrder: 0 }] },
    },
  });

  const cust3 = await prisma.customer.create({ data: { name: "Vikram Joshi", phone: "+91 98206 22110" } });
  const swift3 = await prisma.vehicle.create({ data: { customerId: cust3.id, make: "Maruti", model: "Swift", carBandId: carBands["Hatchback"].id, regNumber: "MH 12 EF 7788" } });
  await prisma.job.create({
    data: {
      jobNumber: "JOB-2421",
      customerId: cust3.id,
      vehicleId: swift3.id,
      bayId: bays["Bay 3"].id,
      staffId: staff["VB"].id,
      status: JobStatus.READY,
      scheduledStart: at(8, 0),
      scheduledEnd: at(9, 0),
      assignedColor: "#57534e",
      tasks: { create: [{ name: "Wash — Express", note: "Foam, dry, tyre dressing", status: TaskStatus.DONE, doneAt: at(8, 45), sortOrder: 0 }] },
    },
  });

  const cust4 = await prisma.customer.create({ data: { name: "Sana Malik", phone: "+91 98207 33221" } });
  const creta4 = await prisma.vehicle.create({ data: { customerId: cust4.id, make: "Hyundai", model: "Creta", carBandId: carBands["SUV"].id, regNumber: "MH 12 GH 9900" } });
  await prisma.job.create({
    data: {
      jobNumber: "JOB-2422",
      customerId: cust4.id,
      vehicleId: creta4.id,
      bayId: bays["Bay 3"].id,
      staffId: staff["VB"].id,
      status: JobStatus.READY,
      scheduledStart: at(10, 0),
      scheduledEnd: at(12, 0),
      assignedColor: "#a16207",
      tasks: { create: [{ name: "Window Film — Full Car", note: "Heat-reject, all glass", status: TaskStatus.DONE, doneAt: at(11, 50), sortOrder: 0 }] },
    },
  });

  const cust5 = await prisma.customer.create({ data: { name: "Devansh Rao", phone: "+91 98208 44332" } });
  const bmw5 = await prisma.vehicle.create({ data: { customerId: cust5.id, make: "BMW", model: "330i", carBandId: carBands["Luxury"].id, regNumber: "MH 12 IJ 1122" } });
  await prisma.job.create({
    data: {
      jobNumber: "JOB-2423",
      customerId: cust5.id,
      vehicleId: bmw5.id,
      bayId: bays["Bay 4"].id,
      staffId: staff["IQ"].id,
      status: JobStatus.IN_BAY,
      scheduledStart: at(9, 0),
      scheduledEnd: at(13, 0),
      assignedColor: A,
      tasks: { create: [{ name: "PPF — Front Kit", note: "Bonnet, fenders, mirrors", status: TaskStatus.IN_PROGRESS, sortOrder: 0 }] },
    },
  });

  const cust6 = await prisma.customer.create({ data: { name: "Tara Singh", phone: "+91 98209 55443" } });
  const safari6 = await prisma.vehicle.create({ data: { customerId: cust6.id, make: "Tata", model: "Safari", carBandId: carBands["HUV"].id, regNumber: "MH 12 KL 3344" } });
  await prisma.job.create({
    data: {
      jobNumber: "JOB-2424",
      customerId: cust6.id,
      vehicleId: safari6.id,
      bayId: bays["Bay 1"].id,
      staffId: staff["SP"].id,
      status: JobStatus.WAITING,
      scheduledStart: at(12, 0),
      scheduledEnd: at(14, 0),
      assignedColor: "#57534e",
      tasks: { create: [{ name: "Wash — Premium Detail", note: "Interior deep clean + wax", status: TaskStatus.PENDING, sortOrder: 0 }] },
    },
  });

  const cust7 = await prisma.customer.create({ data: { name: "Kabir Sethi", phone: "+91 98210 66554" } });
  const seltos7 = await prisma.vehicle.create({ data: { customerId: cust7.id, make: "Kia", model: "Seltos", carBandId: carBands["SUV"].id, regNumber: "MH 12 MN 5566" } });
  await prisma.job.create({
    data: { jobNumber: "JOB-2425", customerId: cust7.id, vehicleId: seltos7.id, status: JobStatus.WAITING, tasks: { create: [{ name: "Ceramic — 3 Year", note: "2-step polish + single layer", status: TaskStatus.PENDING, sortOrder: 0 }] } },
  });
  const cust8 = await prisma.customer.create({ data: { name: "Meera Kulkarni", phone: "+91 98211 77665" } });
  const baleno8 = await prisma.vehicle.create({ data: { customerId: cust8.id, make: "Maruti", model: "Baleno", carBandId: carBands["Hatchback"].id, regNumber: "MH 12 OP 7788" } });
  await prisma.job.create({
    data: { jobNumber: "JOB-2426", customerId: cust8.id, vehicleId: baleno8.id, status: JobStatus.WAITING, tasks: { create: [{ name: "Wash — Express", note: "Foam, dry, tyre dressing", status: TaskStatus.PENDING, sortOrder: 0 }] } },
  });

  const arrivalDefs = [
    { time: "8:30", h: 8, m: 30, make: "Maruti", model: "Swift", svc: "Wash — Express", band: "Hatchback" },
    { time: "9:15", h: 9, m: 15, make: "Honda", model: "City", svc: "Ceramic — 5 Year", band: "Sedan" },
    { time: "11:00", h: 11, m: 0, make: "Kia", model: "Seltos", svc: "Ceramic — 3 Year", band: "SUV" },
    { time: "1:30", h: 13, m: 30, make: "Toyota", model: "Innova", svc: "Window Film — Full Car", band: "HUV" },
    { time: "3:00", h: 15, m: 0, make: "Mercedes", model: "GLC", svc: "PPF — Full Body", band: "Luxury" },
    { time: "4:45", h: 16, m: 45, make: "Hyundai", model: "i20", svc: "Wash — Premium Detail", band: "Hatchback" },
  ];
  const walkIn = await prisma.customer.create({ data: { name: "Walk-in / phone booking", phone: "—" } });
  for (const d of arrivalDefs) {
    const veh = await prisma.vehicle.create({
      data: { customerId: walkIn.id, make: d.make, model: d.model, carBandId: carBands[d.band].id, regNumber: "MH 12 XX 0000" },
    });
    const booking = await prisma.booking.create({
      data: {
        customerId: walkIn.id,
        vehicleId: veh.id,
        date: at(d.h, d.m),
        slotLabel: d.time,
        status: BookingStatus.CONFIRMED,
        services: { create: [{ serviceId: services[d.svc].id, price: priceFor(d.svc, d.band) }] },
      },
    });
    void booking;
  }

  // Historical closed jobs/invoices so Reports (revenue by month, revenue by
  // car band) and staff/dashboard KPIs are computed from real aggregates
  // instead of hardcoded numbers.
  const bandRevShare = [
    { band: "HUV", pct: 0.33 },
    { band: "Luxury", pct: 0.26 },
    { band: "SUV", pct: 0.23 },
    { band: "Sedan", pct: 0.13 },
    { band: "Hatchback", pct: 0.05 },
  ];
  const monthTargets = [
    { monthsAgo: 7, total: 1040000 },
    { monthsAgo: 6, total: 1220000 },
    { monthsAgo: 5, total: 1160000 },
    { monthsAgo: 4, total: 1480000 },
    { monthsAgo: 3, total: 1380000 },
    { monthsAgo: 2, total: 1640000 },
    { monthsAgo: 1, total: 1520000 },
    { monthsAgo: 0, total: 1665000 }, // current month, on top of the seeded JOB-2418 invoice above
  ];
  const bandVehicleNames: Record<string, [string, string]> = {
    HUV: ["Toyota", "Innova Crysta"],
    Luxury: ["Mercedes", "GLC"],
    SUV: ["Hyundai", "Creta"],
    Sedan: ["Honda", "City"],
    Hatchback: ["Maruti", "Baleno"],
  };
  const historicalCustomer = await prisma.customer.create({ data: { name: "Recurring / historical customers", phone: "—" } });
  let jobSeq = 2427;
  let invSeq = 419;
  let rand = 42; // simple deterministic PRNG so seeding is reproducible
  const nextRand = () => {
    rand = (rand * 9301 + 49297) % 233280;
    return rand / 233280;
  };
  for (const mt of monthTargets) {
    const issueMonth = new Date(today.getFullYear(), today.getMonth() - mt.monthsAgo, 1);
    for (const share of bandRevShare) {
      const bandTotal = Math.round(mt.total * share.pct);
      const splits = [0.45 + nextRand() * 0.1, 0.3 + nextRand() * 0.1, 0.25 + nextRand() * 0.1];
      const sum = splits.reduce((a, b) => a + b, 0);
      const amounts = splits.map((s) => round100((s / sum) * bandTotal));
      for (const amount of amounts) {
        const [make, model] = bandVehicleNames[share.band];
        const day = 2 + Math.floor(nextRand() * 25);
        const issueDate = new Date(issueMonth.getFullYear(), issueMonth.getMonth(), Math.min(day, mt.monthsAgo === 0 ? Math.min(today.getDate() - 1, 27) : 27));
        const veh = await prisma.vehicle.create({
          data: { customerId: historicalCustomer.id, make, model, carBandId: carBands[share.band].id, regNumber: `MH 12 ZZ ${1000 + jobSeq}` },
        });
        const job = await prisma.job.create({
          data: {
            jobNumber: `JOB-${jobSeq++}`,
            customerId: historicalCustomer.id,
            vehicleId: veh.id,
            status: JobStatus.DONE,
            startedAt: issueDate,
          },
        });
        await prisma.invoice.create({
          data: {
            invoiceNumber: `INV-2026-${String(invSeq++).padStart(4, "0")}`,
            jobId: job.id,
            customerId: historicalCustomer.id,
            issueDate,
            subtotal: amount,
            taxRate: 0.18,
            advancePaid: amount,
            lines: { create: [{ name: `${share.band} detailing package`, note: `${make} ${model}`, qty: 1, rate: amount, amount, sortOrder: 0 }] },
            payments: { create: [{ when: issueDate, label: "Paid in full", amount, received: true }] },
          },
        });
      }
    }
  }

  console.log("Seed complete.");
  console.log("Sample invoice:", invoice.invoiceNumber);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
