import type { CSSProperties, ReactNode } from "react";

export const card: CSSProperties = {
  background: "#fff",
  border: "1px solid rgba(0,0,0,.07)",
  borderRadius: 10,
};

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...card, ...style }}>{children}</div>;
}

export function KpiCard({ label, value, sub, subColor }: { label: string; value: string; sub: string; subColor?: string }) {
  return (
    <Card style={{ padding: "16px 16px 14px" }}>
      <div style={{ fontSize: 11, color: "#78716c", textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-.8px", marginTop: 8 }}>{value}</div>
      <div style={{ fontSize: 11, color: subColor ?? "#78716c", marginTop: 4 }}>{sub}</div>
    </Card>
  );
}

export function Tag({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        padding: "3px 7px",
        borderRadius: 20,
        fontSize: 10,
        fontWeight: 600,
        marginLeft: "auto",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Avatar({ initials, size = 28 }: { initials: string; size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#e4e2df",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        font: `600 ${size <= 28 ? 11 : 14}px sans-serif`,
        color: "#57534e",
        flex: "none",
      }}
    >
      {initials}
    </div>
  );
}

export function SectionHeader({ title, meta }: { title: string; meta?: ReactNode }) {
  return (
    <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(0,0,0,.06)", display: "flex", alignItems: "baseline", gap: 10 }}>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
      {meta && <div style={{ fontSize: 11.5, color: "#78716c" }}>{meta}</div>}
    </div>
  );
}

export function Placeholder({ label, style }: { label: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        borderRadius: 7,
        background: "repeating-linear-gradient(135deg,rgba(0,0,0,.06) 0 5px,transparent 5px 10px)",
        display: "flex",
        alignItems: "flex-end",
        padding: 7,
        ...style,
      }}
    >
      <span style={{ font: "9.5px ui-monospace,Menlo,monospace", color: "#78716c" }}>{label}</span>
    </div>
  );
}
