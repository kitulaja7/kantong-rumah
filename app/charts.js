// Grafik SVG digambar tangan (tanpa library): tren batang + garis, donat,
// dan batang horizontal anggaran vs realisasi. Semua dari data yang sama.

const GREEN = "#166534";
const GREEN_D = "#14532d";
const GREEN_L = "#bbf7d0";
const AMBER = "#d97706";
const RED = "#b91c1c";
const GREY = "#a8a29e";

function svgOpen(w, h, label) {
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">`;
}

// Tren 12 bulan: batang = pengeluaran, garis = penghasilan.
export function trendChart(months, w = 640, h = 240) {
  const padL = 46, padB = 22, padT = 14;
  const maxV = Math.max(...months.map((m) => Math.max(m[1], m[2]))) * 1.08;
  const iw = w - padL - 8, ih = h - padT - padB;
  const bw = iw / months.length;
  const y = (v) => padT + ih - (v / maxV) * ih;
  let s = svgOpen(w, h, "Tren penghasilan dan pengeluaran 12 bulan");
  s += `<line x1="${padL}" y1="${y(0)}" x2="${w - 4}" y2="${y(0)}" stroke="#d6d3d1" stroke-width="1"/>`;
  for (let g = 0; g <= 2; g++) {
    const v = (maxV / 1.08 / 2) * g;
    s += `<line x1="${padL}" y1="${y(v)}" x2="${w - 4}" y2="${y(v)}" stroke="#f0ede9" stroke-width="1"/><text x="${padL - 5}" y="${y(v) + 4}" font-size="10" fill="#78716c" text-anchor="end">${(v / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} jt</text>`;
  }
  const pts = months.map((m, i) => `${(padL + i * bw + bw / 2).toFixed(1)},${y(m[1]).toFixed(1)}`).join(" ");
  months.forEach((m, i) => {
    const x = padL + i * bw + 3;
    const bwid = Math.max(8, bw - 10);
    s += `<rect x="${x.toFixed(1)}" y="${y(m[2]).toFixed(1)}" width="${bwid.toFixed(1)}" height="${(ih - (y(m[2]) - padT)).toFixed(1)}" rx="2" fill="${i === months.length - 1 ? GREEN : "#a7d7b8"}"/>`;
    s += `<text x="${(padL + i * bw + bw / 2).toFixed(1)}" y="${h - 6}" font-size="10" fill="#78716c" text-anchor="middle">${m[0].slice(0, 3)}</text>`;
  });
  s += `<polyline points="${pts}" fill="none" stroke="${AMBER}" stroke-width="2" stroke-linejoin="round"/>`;
  months.forEach((m, i) => {
    s += `<circle cx="${(padL + i * bw + bw / 2).toFixed(1)}" cy="${y(m[1]).toFixed(1)}" r="2.6" fill="${AMBER}" stroke="#fff" stroke-width="1"/>`;
  });
  s += `<text x="${padL}" y="${padT - 4}" font-size="10" fill="${GREEN_D}" font-weight="700">Batang: pengeluaran · Garis kuning: penghasilan</text>`;
  s += "</svg>";
  return s;
}

// Donat: 8 kategori terbesar + "Lainnya".
export function donut(rows, size = 190) {
  // rows: [[label, value, color], ...] sudah terurut
  const total = rows.reduce((s, r) => s + r[1], 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 8, rIn = r - 30;
  const colors = [GREEN, "#15803d", "#22c55e", AMBER, "#ea580c", "#0e7490", "#7c3aed", "#be185d", GREY];
  let s = svgOpen(size, size, "Donat pembagian pengeluaran per kategori");
  let a0 = -Math.PI / 2;
  rows.forEach((row, i) => {
    const frac = row[1] / total;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + rIn * Math.cos(a1), yi1 = cy + rIn * Math.sin(a1);
    const xi0 = cx + rIn * Math.cos(a0), yi0 = cy + rIn * Math.sin(a0);
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${rIn} ${rIn} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${colors[i % colors.length]}"/>`;
    a0 = a1;
  });
  s += `<text x="${cx}" y="${cy - 4}" font-size="15" font-weight="700" fill="${GREEN_D}" text-anchor="middle">Rp10,84 jt</text>`;
  s += `<text x="${cx}" y="${cy + 14}" font-size="10" fill="#78716c" text-anchor="middle">pengeluaran Nov</text>`;
  s += "</svg>";
  return s;
}

// Batang horizontal: anggaran (latar) vs realisasi (depan), merah bila melebihi.
export function budgetBars(rows, w = 640) {
  // rows: [[label, budget, actual]]
  const maxV = Math.max(...rows.map((r) => Math.max(r[1], r[2])));
  const rowH = 34, padL = 150;
  const h = rows.length * rowH + 8;
  let s = svgOpen(w, h, "Anggaran vs realisasi per kategori");
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const bw = w - padL - 90;
    const bW = (r[1] / maxV) * bw;
    const aW = (r[2] / maxV) * bw;
    const over = r[2] > r[1];
    s += `<text x="0" y="${y + 13}" font-size="11" fill="#1c1917">${r[0]}</text>`;
    s += `<rect x="${padL}" y="${y + 2}" width="${bW.toFixed(1)}" height="9" rx="2" fill="#e7e5e4"/>`;
    s += `<rect x="${padL}" y="${y + 13}" width="${Math.max(2, aW).toFixed(1)}" height="9" rx="2" fill="${over ? RED : GREEN}"/>`;
    s += `<text x="${padL + bw + 6}" y="${y + 13}" font-size="10" fill="${over ? RED : "#57534e"}" font-weight="${over ? 700 : 400}">${(r[2] / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt</text>`;
  });
  s += "</svg>";
  return s;
}

// Bilah progres sederhana (HTML, bukan SVG) untuk tujuan menabung.
export function progressBar(frac, color = GREEN) {
  const p = Math.max(0, Math.min(1, frac));
  return `<div class="pbar"><div class="pfill" style="width:${(p * 100).toFixed(1)}%;background:${color}"></div></div>`;
}
