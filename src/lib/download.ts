/** Lets Excel detect UTF-8 when opening the CSV. */
const UTF8_BOM = "\uFEFF";
const OBJECT_URL_REVOKE_DELAY_MS = 1000;

export function downloadFile(
  content: string,
  filename: string,
  mimeType: string,
) {
  const anchor = document.createElement("a");
  const objectUrl = URL.createObjectURL(
    new Blob([content], { type: mimeType }),
  );
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), OBJECT_URL_REVOKE_DELAY_MS);
}

const toCsvCell = (value: string | number) =>
  '"' + String(value).replace(/"/g, '""') + '"';

/** Downloads `rows` as a CSV file and returns the file name that was used. */
export function downloadCsv(rows: (string | number)[][], baseFilename: string) {
  const csvContent =
    UTF8_BOM + rows.map((row) => row.map(toCsvCell).join(",")).join("\n");
  const filename = baseFilename + ".csv";
  downloadFile(csvContent, filename, "text/csv");
  return filename;
}
