import "dotenv/config";
import path from "path";
import express from "express";
import cors from "cors";
import { metaRouter } from "./routes/meta";
import { customersRouter } from "./routes/customers";
import { bookingsRouter } from "./routes/bookings";
import { jobsRouter } from "./routes/jobs";
import { calendarRouter } from "./routes/calendar";
import { invoicesRouter } from "./routes/invoices";
import { staffRouter } from "./routes/staff";
import { reportsRouter } from "./routes/reports";
import { dashboardRouter } from "./routes/dashboard";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/meta", metaRouter);
app.use("/api/customers", customersRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/calendar", calendarRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/staff", staffRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/dashboard", dashboardRouter);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

const clientDist = path.join(__dirname, "../../client/dist");
app.use(express.static(clientDist));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => console.log(`API listening on :${port}`));
