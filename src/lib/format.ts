import { MONTH_NAMES } from "./constants";

const pad = (n: number) => String(n).padStart(2, "0");

export const toIso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Date string (YYYY-MM-DD) `n` days from today. */
export const dateOffset = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toIso(d);
};

export const rupiah = (n: number) =>
  "Rp" + Math.round(n).toLocaleString("en-US");

export const formatDate = (s?: string) =>
  s
    ? new Date(s + "T00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

/** Normalise a phone number to the international 62... form (digits only). */
export const normalizePhone = (p: string) => {
  let s = String(p).replace(/\D/g, "");
  if (s[0] === "0") s = "62" + s.slice(1);
  else if (s[0] === "8") s = "62" + s;
  return s;
};

export const yearMonth = (d: string) => d.slice(0, 7);

export const monthLabel = (k: string) =>
  MONTH_NAMES[+k.slice(5, 7) - 1] + " " + k.slice(2, 4);
