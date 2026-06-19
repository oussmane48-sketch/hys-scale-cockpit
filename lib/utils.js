import * as XLSX from "xlsx";


export const norm = (s) => String(s ?? "")
  .toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9]/g, "");

export function excelSerialToDate(serial) {
  if (serial === null || serial === undefined || serial === "" || isNaN(serial)) return null;
  const d = new Date(Date.UTC(1899, 11, 30) + Number(serial) * 86400000);
  return d;
}

export function fmtDate(serial) {
  const d = excelSerialToDate(serial);
  if (!d) return "—";
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function fmtEUR(n, decimals = 0) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + " €";
}

export function fmtKEUR(n) {
  if (n === null || n === undefined || isNaN(n)) return "0";
  return (Number(n) / 1000).toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function fmtPct(n, decimals = 1) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return (Number(n) * 100).toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + "%";
}

export function fmtNum(n) {
  if (n === null || n === undefined || isNaN(n)) return "—";
  return Number(n).toLocaleString("fr-FR", { maximumFractionDigits: 0 });
}

export function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

export function compactRow(row) {
  return (row || []).filter(v => v !== null && v !== undefined && v !== "");
}

export function getArr(wb, sheetName) {
  if (!wb || !wb.Sheets[sheetName]) return [];
  return XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: null, raw: true });
}

export function findRowIdx(arr, labelSubstr) {
  const target = norm(labelSubstr);
  const matches = [];
  arr.forEach((r, i) => { if (r && r[0] != null && norm(r[0]).includes(target)) matches.push(i); });
  if (matches.length === 0) return -1;
  for (const i of matches) {
    if (arr[i].slice(1).some(c => c !== null && c !== undefined)) return i;
  }
  return matches[0];
}

export function findRowAnywhere(arr, labelSubstr) {
  const target = norm(labelSubstr);
  return arr.findIndex(r => r && r.some(c => typeof c === "string" && norm(c).includes(target)));
}

export function valuesAfterLabel(arr, labelSubstr, offset = 1) {
  const idx = findRowAnywhere(arr, labelSubstr);
  if (idx < 0) return [];
  return compactRow(arr[idx + offset]);
}

export function rowByLabel(arr, labelSubstr) {
  const idx = findRowIdx(arr, labelSubstr);
  return idx >= 0 ? arr[idx] : null;
}

// Extract a SIG-style monthly row: [label, m1..m12, total, budget, ecart]
export function monthlyRow(arr, labelSubstr) {
  const r = rowByLabel(arr, labelSubstr);
  if (!r) return { label: labelSubstr, months: Array(12).fill(0), total: 0, budget: 0, ecart: null };
  const months = r.slice(1, 13).map(v => Number(v) || 0);
  return {
    label: String(r[0]).trim(),
    months,
    total: Number(r[13]) || 0,
    budget: Number(r[14]) || 0,
    ecart: r[15],
  };
}

// Convert array-of-arrays into objects using a header row matched by label
export function sheetToObjects(arr, headerLabelSubstr, stopOnBlank = true) {
  const headerIdx = findRowAnywhere(arr, headerLabelSubstr);
  if (headerIdx < 0) return [];
  const headers = (arr[headerIdx] || []).map(h => (h == null ? "" : String(h).trim()));
  const rows = [];
  for (let i = headerIdx + 1; i < arr.length; i++) {
    const r = arr[i];
    if (!r || r.every(c => c === null || c === "")) { if (stopOnBlank) break; else continue; }
    const obj = {};
    headers.forEach((h, j) => { if (h) obj[h] = r[j] === undefined ? null : r[j]; });
    rows.push(obj);
  }
  return rows;
}

export function weeklyRow(arr, labelSubstr, ncols = 13) {
  const r = rowByLabel(arr, labelSubstr);
  if (!r) return { label: labelSubstr, values: Array(ncols).fill(0) };
  return { label: String(r[0]).trim(), values: r.slice(1, 1 + ncols).map(v => Number(v) || 0) };
}
export function weeklyRowRaw(arr, labelSubstr, ncols = 13) {
  const r = rowByLabel(arr, labelSubstr);
  if (!r) return Array(ncols).fill(null);
  return r.slice(1, 1 + ncols);
}

export function sum(arr) { return (arr || []).reduce((a, b) => a + (Number(b) || 0), 0); }
export function lastNonZeroIdx(arr) {
  for (let i = arr.length - 1; i >= 0; i--) if (Number(arr[i])) return i;
  return -1;
}
