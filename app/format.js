// Format angka Indonesia: Rupiah, persen, tanggal. Satu tugas saja.

export function rupiah(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? "-" : "";
  return sign + "Rp" + Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function rupiahShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return "Rp" + (v / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt";
  if (Math.abs(v) >= 1000) return "Rp" + Math.round(v / 1000) + " rb";
  return rupiah(v);
}

export function pct(n, digits = 1) {
  return (Number(n) || 0).toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits }) + "%";
}

export function num(n) {
  return (Number(n) || 0).toLocaleString("id-ID");
}

export function dateId(day) {
  return `${day} Nov 2026`;
}

export function monthYear(offset) {
  // offset bulan dari November 2026 (0 = Nov 2026, 1 = Des 2026, ...)
  const names = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const y = 2026 + Math.floor((10 + offset) / 12);
  const m = (10 + offset) % 12;
  return `${names[m]} ${y}`;
}

export function escape(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
