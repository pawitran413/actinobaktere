export function downloadFile(content: string, filename: string, type: string) {
  const aElement = document.createElement("a");
  const url = URL.createObjectURL(new Blob([content], { type }));
  aElement.href = url;
  aElement.download = filename;
  aElement.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv(rows: (string | number)[][], name: string) {
  const text =
    "﻿" +
    rows
      .map((r) =>
        r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(","),
      )
      .join("\n");
  downloadFile(text, name + ".csv", "text/csv");
  return name + ".csv";
}
