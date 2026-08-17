import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { CalendarPage } from "./pages/Calendar";
import { BookingWizard } from "./pages/BookingWizard";
import { BookingMatrix } from "./pages/BookingMatrix";
import { Customers } from "./pages/Customers";
import { JobsList } from "./pages/JobsList";
import { JobDetail } from "./pages/JobDetail";
import { Catalog } from "./pages/Catalog";
import { InvoicesList } from "./pages/InvoicesList";
import { Invoice } from "./pages/Invoice";
import { Staff } from "./pages/Staff";
import { Reports } from "./pages/Reports";
import { FloorBoard } from "./pages/FloorBoard";

export default function App() {
  return (
    <Routes>
      <Route path="/floor-board" element={<FloorBoard />} />

      <Route element={<Layout title="Today" />}>
        <Route path="/" element={<Dashboard />} />
      </Route>
      <Route element={<Layout title="Schedule" />}>
        <Route path="/calendar" element={<CalendarPage />} />
      </Route>
      <Route element={<Layout title="New booking" />}>
        <Route path="/booking" element={<BookingWizard />} />
      </Route>
      <Route element={<Layout title="New booking — quick quote" />}>
        <Route path="/booking/quick" element={<BookingMatrix />} />
      </Route>
      <Route element={<Layout title="Customers" />}>
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<Customers />} />
      </Route>
      <Route element={<Layout title="Jobs" />}>
        <Route path="/jobs" element={<JobsList />} />
      </Route>
      <Route element={<Layout title="Job detail" />}>
        <Route path="/jobs/:id" element={<JobDetail />} />
      </Route>
      <Route element={<Layout title="Services & pricing" />}>
        <Route path="/catalog" element={<Catalog />} />
      </Route>
      <Route element={<Layout title="Invoices" />}>
        <Route path="/invoices" element={<InvoicesList />} />
      </Route>
      <Route element={<Layout title="Invoice" />}>
        <Route path="/invoices/:id" element={<Invoice />} />
      </Route>
      <Route element={<Layout title="Staff & capacity" />}>
        <Route path="/staff" element={<Staff />} />
      </Route>
      <Route element={<Layout title="Reports" />}>
        <Route path="/reports" element={<Reports />} />
      </Route>
    </Routes>
  );
}
