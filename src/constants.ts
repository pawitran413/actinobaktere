import type { WorkStatus } from "./types";

export const SV = [
  "Document Formatting",
  "Table of Contents",
  "List of Tables",
  "List of Figures",
  "List of Appendices",
  "Bibliography Formatting",
  "Page Numbering",
];

export const WS: WorkStatus[] = [
  "New Order",
  "In Progress",
  "Awaiting Revision",
  "Sent to Customer",
  "Completed",
];

export const MIG: Record<string, string> = {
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

export const MN = [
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
