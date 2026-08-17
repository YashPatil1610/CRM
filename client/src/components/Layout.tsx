import { Outlet, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";

export function Layout({ title }: { title: string }) {
  const navigate = useNavigate();
  return (
    <div style={{ position: "relative", display: "flex", height: "100vh", background: "#f7f7f6", color: "#18181b" }}>
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div
          style={{
            height: 58,
            flex: "none",
            background: "#fff",
            borderBottom: "1px solid rgba(0,0,0,.07)",
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "0 24px",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-.2px" }}>{title}</div>
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 230,
                height: 32,
                border: "1px solid rgba(0,0,0,.1)",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                padding: "0 10px",
                fontSize: 12,
                color: "#a8a29e",
              }}
            >
              Search customer, car or job…
            </div>
            <div
              onClick={() => navigate("/booking")}
              style={{
                height: 32,
                background: "var(--accent)",
                color: "#fff",
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--accent-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "var(--accent)")}
            >
              New booking
            </div>
          </div>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
