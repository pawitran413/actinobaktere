import type { WorkStatus } from "../types";

export const STORAGE_KEY = "actinobaktere_data_v1";

export const DEFAULT_SERVICES = [
  "Document Formatting",
  "Table of Contents",
  "List of Tables",
  "List of Figures",
  "List of Appendices",
  "Bibliography Formatting",
  "Page Numbering",
];

export const WORK_STATUSES: WorkStatus[] = [
  "New Order",
  "In Progress",
  "Awaiting Revision",
  "Sent to Customer",
  "Completed",
];

/** Old Indonesian labels -> current English labels (used when loading old data). */
export const LEGACY_LABELS: Record<string, string> = {
  "Pesanan Baru": "New Order",
  Dikerjakan: "In Progress",
  "Menunggu Revisi": "Awaiting Revision",
  "Dikirim ke Pelanggan": "Sent to Customer",
  Selesai: "Completed",
  Lunas: "Paid",
  "Belum Lunas": "Unpaid",
  "Formatting Dokumen": "Document Formatting",
  "Pembuatan Daftar Isi": "Table of Contents",
  "Pembuatan Daftar Tabel": "List of Tables",
  "Pembuatan Daftar Gambar": "List of Figures",
  "Pembuatan Daftar Lampiran": "List of Appendices",
  "Formatting Daftar Pustaka": "Bibliography Formatting",
  "Pengaturan Nomor Halaman": "Page Numbering",
};

export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
