import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/calendar", label: "Calendar" },
  { to: "/booking", label: "New booking" },
  { to: "/customers", label: "Customers" },
  { to: "/jobs", label: "Jobs", badgeKey: "jobs" as const },
  { to: "/catalog", label: "Catalog" },
  { to: "/invoices", label: "Invoices", badgeKey: "invoices" as const },
  { to: "/staff", label: "Staff" },
  { to: "/reports", label: "Reports" },
];

export function Sidebar() {
  const { data: jobs } = useQuery({ queryKey: ["jobs", "active"], queryFn: () => api.jobs() });
  const { data: invoices } = useQuery({ queryKey: ["invoices"], queryFn: () => api.invoices() });

  const badges = {
    jobs: jobs?.length ? String(jobs.length) : undefined,
    invoices: invoices ? String(invoices.filter((i) => i.balance > 0).length) : undefined,
  };

  return (
    <div
      style={{
        width: 216,
        flex: "none",
        background: "#fff",
        borderRight: "1px solid rgba(0,0,0,.07)",
        display: "flex",
        flexDirection: "column",
        padding: "18px 0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 18px 20px" }}>
        <div
          style={{
            width: 26,
            height: 26,
            borderRadius: 7,
            background: "url(/logo.webp) center / cover no-repeat",
          }}
        />
        <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-.2px" }}>Kini Automotives</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 10px" }}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            style={({ isActive }) => ({
              display: "flex",
              alignItems: "center",
              gap: 8,
              height: 32,
              padding: "0 10px",
              borderRadius: 7,
              cursor: "pointer",
              fontWeight: isActive ? 600 : 400,
              color: isActive ? "var(--accent)" : "#44403c",
              background: isActive ? "var(--accent-wash)" : "transparent",
              textDecoration: "none",
            })}
          >
            <span style={{ fontSize: 12.5 }}>{item.label}</span>
            {item.badgeKey && badges[item.badgeKey] && (
              <span
                style={{
                  marginLeft: "auto",
                  font: "600 10px ui-monospace,Menlo,monospace",
                  background: "rgba(185,28,28,.1)",
                  color: "var(--accent)",
                  padding: "2px 6px",
                  borderRadius: 20,
                }}
              >
                {badges[item.badgeKey]}
              </span>
            )}
          </NavLink>
        ))}
      </div>
      <div style={{ marginTop: "auto", padding: "16px 18px 0", borderTop: "1px solid rgba(0,0,0,.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "#e4e2df",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              font: "600 11px sans-serif",
              color: "#57534e",
            }}
          >
            RK
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600 }}>Ravi Kulkarni</div>
            <div style={{ fontSize: 10.5, color: "#78716c" }}>Owner</div>
          </div>
        </div>
      </div>
    </div>
  );
}
