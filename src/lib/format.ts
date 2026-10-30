import { MONTH_NAMES } from "./constants";

const padTwoDigits = (value: number) => String(value).padStart(2, "0");

/** Formats a Date as a local YYYY-MM-DD string. */
export const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}`;

/** Date string (YYYY-MM-DD) `daysFromToday` days from today (negative = past). */
export const dateFromToday = (daysFromToday: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return toIsoDate(date);
};

export const formatRupiah = (amount: number) =>
  "Rp" + Math.round(amount).toLocaleString("en-US");

/** Formats a YYYY-MM-DD string for display, or "-" when there is no date. */
export const formatDate = (isoDate?: string) =>
  isoDate
    ? new Date(isoDate + "T00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "-";

/** Normalise a phone number to the international 62... form (digits only). */
export const normalizePhoneNumber = (phoneNumber: string) => {
  let digits = String(phoneNumber).replace(/\D/g, "");
  if (digits[0] === "0") digits = "62" + digits.slice(1);
  else if (digits[0] === "8") digits = "62" + digits;
  return digits;
};

/** "2026-10-30" -> "2026-10" */
export const getYearMonth = (isoDate: string) => isoDate.slice(0, 7);

/** "2026-10" -> "Oct 26" */
export const formatMonthLabel = (yearMonth: string) =>
  MONTH_NAMES[+yearMonth.slice(5, 7) - 1] + " " + yearMonth.slice(2, 4);
