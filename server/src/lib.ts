export const round100 = (n: number) => Math.round(n / 100) * 100;

export const ACCENT = "#b91c1c";

export const bandAbbrev = (name: string) => {
  if (name === "Coupe / 2-door") return "Coupe";
  if (name === "Hatchback") return "Hatch";
  return name;
};

export const isHighValueBand = (name: string) => name === "HUV" || name === "Luxury" || name === "Coupe / 2-door";

export const startOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const endOfDay = (d: Date) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

export const startOfWeek = (d: Date) => {
  const x = startOfDay(d);
  const day = x.getDay();
  const diff = (day + 6) % 7; // Monday-start week
  x.setDate(x.getDate() - diff);
  return x;
};
