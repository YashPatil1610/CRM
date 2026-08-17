const BASE = "/api";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  return res.json();
}

export interface CarBand {
  id: string;
  name: string;
  example: string;
  multiplier: number;
  sortOrder: number;
}

export interface ServiceDef {
  id: string;
  name: string;
  note: string;
  basePrice: number;
  durationHrs: number;
  pricesByBand: Record<string, number>;
}

export interface ServiceGroup {
  id: string;
  name: string;
  services: ServiceDef[];
}

export interface ServicesResponse {
  bands: CarBand[];
  groups: ServiceGroup[];
}

export interface CatalogResponse {
  bandHeads: string[];
  matrix: { name: string; rows: { name: string; note: string; cells: number[] }[] }[];
}

export interface DashboardKpi {
  label: string;
  value: string;
  sub: string;
}

export interface DashboardBay {
  name: string;
  car: string;
  job: string;
  eta: string;
  dot: string;
  bar: string;
}

export interface DashboardArrival {
  time: string;
  car: string;
  svc: string;
  type: string;
  tag: string;
}

export interface DashboardResponse {
  kpis: DashboardKpi[];
  bays: DashboardBay[];
  arrivals: DashboardArrival[];
}

export interface CustomerListItem {
  id: string;
  name: string;
  carCount: number;
  lifetime: number;
}

export interface CustomerDetail {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  customerSince: string;
  lifetime: number;
  visits: number;
  vehicles: { id: string; name: string; type: string; reg: string; notes: string | null }[];
  history: { date: string; car: string; svc: string; status: string; amount: number }[];
}

export interface Slot {
  time: string;
  note: string;
  full: boolean;
  hour: number;
}

export interface CalendarBlock {
  car: string;
  svc: string;
  who: string;
  style: string;
}

export interface CalendarResponse {
  bayNames: string[];
  hoursList: string[];
  blocks: CalendarBlock[];
}

export interface JobSummary {
  id: string;
  jobNumber: string;
  status: string;
  car: string;
  type: string;
  customer: string;
  bay: string | null;
  staff: string | null;
}

export interface JobTask {
  id: string;
  name: string;
  note: string;
  status: "PENDING" | "IN_PROGRESS" | "DONE";
  doneAt: string | null;
}

export interface JobDetail {
  id: string;
  jobNumber: string;
  status: string;
  customer: string;
  vehicle: { name: string; type: string; reg: string };
  bay: string | null;
  staff: string | null;
  promisedAt: string | null;
  notes: string | null;
  tasks: JobTask[];
  photos: string[];
  invoiceId: string | null;
}

export interface FloorBoardCard {
  car: string;
  type: string;
  svc: string;
  who: string;
  eta: string;
  etaColor: string;
  style: string;
}

export interface FloorBoardColumn {
  name: string;
  count: string;
  cards: FloorBoardCard[];
}

export interface InvoiceDetail {
  id: string;
  invoiceNumber: string;
  issueDate: string;
  customer: { name: string; phone: string };
  vehicle: { name: string; type: string; reg: string } | null;
  lines: { name: string; note: string | null; qty: number; rate: number; amount: number }[];
  subtotal: number;
  tax: number;
  advancePaid: number;
  total: number;
  balanceDue: number;
  payments: { when: string; label: string; amount: number; received: boolean }[];
}

export interface InvoiceListItem {
  id: string;
  invoiceNumber: string;
  customer: string;
  total: number;
  balance: number;
  issueDate: string;
}

export interface StaffRow {
  id: string;
  init: string;
  name: string;
  role: string;
  skills: string;
  bookedHrs: number;
  pct: number;
  status: string;
  barColor: string;
  tagColor: string;
}

export interface ReportsResponse {
  repKpis: { label: string; value: string; sub: string }[];
  chart: { m: string; val: string; bar: string }[];
  bandRev: { name: string; amt: string; bar: string }[];
}

export const api = {
  services: () => req<ServicesResponse>("/meta/services"),
  catalog: () => req<CatalogResponse>("/meta/catalog"),
  carBands: () => req<CarBand[]>("/meta/car-bands"),
  dashboard: () => req<DashboardResponse>("/dashboard"),
  customers: () => req<CustomerListItem[]>("/customers"),
  customer: (id: string) => req<CustomerDetail>(`/customers/${id}`),
  slots: (date: string) => req<Slot[]>(`/bookings/slots?date=${date}`),
  createBooking: (body: unknown) => req(`/bookings`, { method: "POST", body: JSON.stringify(body) }),
  calendar: (date: string) => req<CalendarResponse>(`/calendar?date=${date}`),
  jobs: (status?: string) => req<JobSummary[]>(`/jobs${status ? `?status=${status}` : ""}`),
  job: (id: string) => req<JobDetail>(`/jobs/${id}`),
  toggleTask: (jobId: string, taskId: string) => req<JobTask>(`/jobs/${jobId}/tasks/${taskId}`, { method: "PATCH" }),
  floorBoard: () => req<{ darkCols: FloorBoardColumn[] }>("/jobs/board/floor"),
  invoices: () => req<InvoiceListItem[]>("/invoices"),
  invoice: (id: string) => req<InvoiceDetail>(`/invoices/${id}`),
  recordPayment: (id: string, amount: number, label?: string) =>
    req(`/invoices/${id}/payments`, { method: "POST", body: JSON.stringify({ amount, label }) }),
  staff: () => req<StaffRow[]>("/staff"),
  reports: () => req<ReportsResponse>("/reports"),
};

export const money = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
