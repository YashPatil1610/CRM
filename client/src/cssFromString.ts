import type { CSSProperties } from "react";

// Several API responses carry inline "css text" strings (colors, bar widths)
// computed server-side, mirroring the original design prototype's style
// strings. This turns them into a React style object.
export function cssFromString(css: string): CSSProperties {
  const out: Record<string, string> = {};
  for (const decl of css.split(";")) {
    const idx = decl.indexOf(":");
    if (idx === -1) continue;
    const prop = decl.slice(0, idx).trim();
    const value = decl.slice(idx + 1).trim();
    if (!prop || !value) continue;
    const camel = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[camel] = value;
  }
  return out as CSSProperties;
}
