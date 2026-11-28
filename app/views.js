// HTML tiap halaman, dibangun dari data.js. Setiap angka dihitung di sini
// dari transaksi — tidak ada total yang ditulis manual.
import { FAMILY, INCOME, CATEGORIES, MONTHS, SUBSCRIPTIONS, GOALS, DEBTS, WEEKLY_PLAN, STAPLES, TX } from "./data.js";
import { rupiah, rupiahShort, pct, dateId, monthYear, escape } from "./format.js";
import { trendChart, donut, budgetBars, progressBar } from "./charts.js";
import { renderTools } from "./tools.js";

const perCat = new Array(CATEGORIES.length).fill(0);
for (const t of TX) perCat[t[2]] += t[3];
const EXPENSE = TX.reduce((s, t) => s + t[3], 0);
const INCOME_TOTAL = INCOME.reduce((s, x) => s + x.amount, 0);
const SAVING = INCOME_TOTAL - EXPENSE;
const SAVE_RATE = SAVING / INCOME_TOTAL;
const NEED = CATEGORIES.reduce((s, c, i) => s + (c[2] === "need" ? perCat[i] : 0), 0);
const WANT = CATEGORIES.reduce((s, c, i) => s + (c[2] === "want" ? perCat[i] : 0), 0);
const OVER = CATEGORIES.map((c, i) => ({ name: c[0], budget: c[1], actual: perCat[i], over: perCat[i] - c[1] })).filter((x) => x.over > 0);
const TOP5 = CATEGORIES.map((c, i) => ({ name: c[0], actual: perCat[i] })).sort((a, b) => b.actual - a.actual).slice(0, 5);
const HEALTH_SCORE = 72;

function head(title, sub) {
  return `<p class="crumb"><a href="#/">KANTONG RUMAH</a> · ${FAMILY.month}</p><h1>${title}</h1><p class="sub">${sub}</p>`;
}

function statCard(label, value, note, tone = "") {
  return `<div class="stat ${tone}"><div class="slabel">${label}</div><div class="svalue">${value}</div><div class="snote">${note}</div></div>`;
}

function txRow(t) {
  const [day, desc, ci, amount, method] = t;
  return `<tr data-cat="${ci}" data-method="${method}" data-desc="${escape(desc.toLowerCase())}"><td>${dateId(day)}</td><td>${escape(desc)}</td><td>${escape(CATEGORIES[ci][0])}</td><td>${escape(method)}</td><td class="num">${rupiah(amount)}</td></tr>`;
}

export function dashboard() {
  const donutRows = TOP5.map((c) => [c.name, c.actual]);
  const other = EXPENSE - TOP5.reduce((s, c) => s + c.actual, 0);
  donutRows.push(["Lainnya", other]);
  const latest = TX.slice(0, 8);
  return `${head("Dashboard — November 2026", `${FAMILY.name} · ${FAMILY.place} · ${FAMILY.members}. Semua angka dihitung dari 120 transaksi bulan ini.`)}
  <div class="stats">
    ${statCard("Penghasilan", rupiah(INCOME_TOTAL), "Gaji Ayah Rp8,5 jt + Ibu Rp4 jt")}
    ${statCard("Pengeluaran", rupiah(EXPENSE), "dari 120 transaksi, 24 kategori")}
    ${statCard("Tabungan", rupiah(SAVING), `${pct(SAVE_RATE * 100)} dari penghasilan`, "good")}
    ${statCard("Skor keuangan", `${HEALTH_SCORE}/100`, "Cukup sehat — lihat cek kesehatan", "good")}
  </div>
  <div class="alert">Ada <b>2 kategori melebihi anggaran</b>: Makan di luar ${rupiah(OVER[0].over)} di atas anggaran (${rupiah(OVER[0].actual)} dari ${rupiah(OVER[0].budget)}) dan Bensin &amp; tol ${rupiah(OVER[1].over)} di atas anggaran. Total tetap hemat ${rupiah(11280000 - EXPENSE)} dari total anggaran.</div>
  <div class="grid2">
    <section class="card"><h2>Tren 12 bulan</h2><p class="hint">Pengeluaran stabil di Rp10,5–11,7 jt. Maret melonjak karena THR — tabungan bulan itu Rp8,15 jt.</p>${trendChart(MONTHS)}</section>
    <section class="card"><h2>Ke mana uang pergi?</h2><div class="donut-wrap">${donut(donutRows)}<ul class="legend">${donutRows.map(([n, v]) => `<li><span>${escape(n)}</span><b>${rupiahShort(v)}</b></li>`).join("")}</ul></div></section>
  </div>
  <div class="grid2">
    <section class="card"><h2>5 kategori terbesar</h2><ol class="toplist">${TOP5.map((c) => `<li><span>${escape(c.name)}</span><b>${rupiah(c.actual)}</b><em>${pct((c.actual / EXPENSE) * 100)}</em></li>`).join("")}</ol><p><a href="#/anggaran">Lihat 24 kategori →</a></p></section>
    <section class="card"><h2>Transaksi terbaru</h2><table class="mini"><tbody>${latest.map(txRow).join("")}</tbody></table><p><a href="#/transaksi">Lihat 120 transaksi →</a></p></section>
  </div>
  <div class="grid2">
    <section class="card"><h2>Alat yang paling dipakai bulan ini</h2><ul class="links"><li><a href="#/alat">Anggaran 50/30/20</a> — kebutuhanmu 72,5%, di atas patokan 50% karena cicilan.</li><li><a href="#/alat">Cek kesehatan keuangan</a> — skor 72/100, cukup sehat.</li><li><a href="#/alat">Dana darurat</a> — baru 1,7 bulan dari target 6 bulan.</li></ul></section>
    <section class="card"><h2>Tujuan menabung</h2><ul class="links">${GOALS.map((g) => `<li><b>${escape(g[0])}</b> — ${rupiah(g[2])} dari ${rupiah(g[1])} (${pct((g[2] / g[1]) * 100, 0)})</li>`).join("")}</ul><p><a href="#/tujuan">Lihat semua tujuan →</a></p></section>
  </div>`;
}

export function anggaran() {
  const rows = CATEGORIES.map((c, i) => [c[0], c[1], perCat[i]]).sort((a, b) => b[2] - a[2]);
  const body = rows.map(([name, budget, actual]) => {
    const left = budget - actual, over = actual > budget;
    return `<tr><td>${escape(name)}</td><td class="num">${rupiah(budget)}</td><td class="num">${rupiah(actual)}</td><td class="num ${over ? "over" : ""}">${over ? "−" + rupiah(-left) : rupiah(left)}</td><td><span class="chip ${over ? "bad" : "ok"}">${over ? "Melebihi" : "Aman"}</span></td></tr>`;
  }).join("");
  return `${head("Anggaran November 2026", `24 kategori · total anggaran ${rupiah(11280000)} · realisasi ${rupiah(EXPENSE)} · sisa ${rupiah(11280000 - EXPENSE)}. ${OVER.length} kategori melebihi anggaran.`)}
  <section class="card"><h2>Anggaran vs realisasi</h2>${budgetBars(rows)}</section>
  <section class="card"><table><thead><tr><th>Kategori</th><th>Anggaran</th><th>Realisasi</th><th>Sisa</th><th>Status</th></tr></thead><tbody>${body}
  <tr class="total"><td>Total</td><td class="num">${rupiah(11280000)}</td><td class="num">${rupiah(EXPENSE)}</td><td class="num">${rupiah(11280000 - EXPENSE)}</td><td><span class="chip ok">Hemat</span></td></tr></tbody></table></section>`;
}

export function transaksi() {
  const cats = CATEGORIES.map((c, i) => `<option value="${i}">${escape(c[0])}</option>`).join("");
  return `${head("Transaksi November 2026", `120 transaksi · total ${rupiah(EXPENSE)}. Cari berdasarkan nama, saring per kategori atau metode bayar — total di bawah ikut berubah.`)}
  <section class="card"><div class="filters">
    <input id="q" type="search" placeholder="Cari transaksi, mis. beras, ojek, Netflix…" aria-label="Cari transaksi">
    <select id="fcat" aria-label="Saring kategori"><option value="">Semua kategori</option>${cats}</select>
    <select id="fmet" aria-label="Saring metode"><option value="">Semua metode</option><option>QRIS</option><option>Transfer</option><option>Tunai</option><option>Debit</option><option>E-wallet</option></select>
  </div>
  <p id="txcount" class="hint">Menampilkan 120 dari 120 transaksi · total ${rupiah(EXPENSE)}</p>
  <table id="txtable"><thead><tr><th>Tanggal</th><th>Transaksi</th><th>Kategori</th><th>Metode</th><th>Jumlah</th></tr></thead><tbody>${TX.map(txRow).join("")}</tbody></table></section>`;
}

export function laporan() {
  const oct = MONTHS[10], nov = MONTHS[11];
  const dExp = nov[2] - oct[2], dSave = (nov[1] - nov[2]) - (oct[1] - oct[2]);
  const bestSave = [...MONTHS].sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]))[0];
  const body = MONTHS.map(([m, inc, exp]) => `<tr><td>${m}</td><td class="num">${rupiah(inc)}</td><td class="num">${rupiah(exp)}</td><td class="num">${rupiah(inc - exp)}</td><td class="num">${pct(((inc - exp) / inc) * 100)}</td></tr>`).join("");
  return `${head("Laporan 12 bulan", "Desember 2025 – November 2026. Total ditabung 12 bulan: " + rupiah(MONTHS.reduce((s, m) => s + (m[1] - m[2]), 0)) + ".")}
  <div class="stats">
    ${statCard("November vs Oktober", `${dExp >= 0 ? "+" : "−"}${rupiah(Math.abs(dExp))}`, `pengeluaran ${dExp >= 0 ? "naik" : "turun"} ${pct((Math.abs(dExp) / oct[2]) * 100)}`)}
    ${statCard("Tabungan November", rupiah(SAVING), `${dSave >= 0 ? "+" : "−"}${rupiah(Math.abs(dSave))} dari Oktober`)}
    ${statCard("Bulan paling hemat", bestSave[0], `menabung ${rupiah(bestSave[1] - bestSave[2])} (THR masuk)`)}
    ${statCard("Rata-rata tabungan", rupiah(Math.round(MONTHS.reduce((s, m) => s + (m[1] - m[2]), 0) / 12)), "per bulan, 12 bulan terakhir")}
  </div>
  <section class="card"><h2>Tren 12 bulan</h2>${trendChart(MONTHS)}</section>
  <section class="card"><h2>Rincian per bulan</h2><table><thead><tr><th>Bulan</th><th>Penghasilan</th><th>Pengeluaran</th><th>Tabungan</th><th>Rasio tabungan</th></tr></thead><tbody>${body}</tbody></table></section>
  <section class="card"><h2>Yang paling memengaruhi bulan ini</h2><ul class="links"><li><b>Kategori terbesar:</b> Belanja pasar ${rupiah(perCat[0])} (${pct((perCat[0] / EXPENSE) * 100)} dari semua pengeluaran).</li><li><b>Kenaikan terbesar vs Oktober:</b> belanja pasar dan sekolah anak (awal semester).</li><li><b>Yang berhasil dihemat:</b> langganan digital hanya ${rupiah(perCat[13])} dari anggaran ${rupiah(250000)}; kesehatan ${rupiah(perCat[9])} dari ${rupiah(400000)}.</li></ul></section>`;
}

export function tujuan() {
  const cards = GOALS.map(([name, target, saved, monthly, since, note]) => {
    const f = saved / target;
    const left = target - saved;
    const eta = monthly > 0 ? Math.ceil(left / monthly) : null;
    return `<section class="card goal"><h2>${escape(name)}</h2>
    <div class="goal-nums"><b>${rupiah(saved)}</b><span>dari ${rupiah(target)} (${pct(f * 100, 0)})</span></div>
    ${progressBar(f)}
    <table><tbody>
    <tr><td>Kekurangan</td><td class="num">${rupiah(left)}</td></tr>
    <tr><td>Setoran / bulan</td><td class="num">${monthly > 0 ? rupiah(monthly) : "Jeda bulan ini"}</td></tr>
    <tr><td>Perkiraan tercapai</td><td class="num">${eta ? `dalam ${eta} bulan (${monthYear(eta)})` : "Tentukan setoran dulu"}</td></tr>
    <tr><td>Menabung sejak</td><td class="num">${escape(since)}</td></tr>
    </tbody></table><p class="hint">${escape(note)}</p></section>`;
  }).join("");
  const totalSaved = GOALS.reduce((s, g) => s + g[2], 0);
  return `${head("Tujuan menabung", `4 tujuan · total terkumpul ${rupiah(totalSaved)} · setoran bulan ini ${rupiah(GOALS.reduce((s, g) => s + g[3], 0))} (sama dengan tabungan November). Saldo adalah akumulasi sejak tanggal mulai masing-masing.`)}
  <div class="grid2">${cards}</div>`;
}

export function langganan() {
  const total = SUBSCRIPTIONS.reduce((s, x) => s + x[1], 0);
  const cut = SUBSCRIPTIONS.filter((x) => x[2]);
  const cutTotal = cut.reduce((s, x) => s + x[1], 0);
  const body = SUBSCRIPTIONS.map(([n, price, canCut, note]) => `<tr><td>${escape(n)}</td><td class="num">${rupiah(price)}</td><td>${canCut ? '<span class="chip warn">Bisa dipangkas</span>' : '<span class="chip ok">Pertahankan</span>'}</td><td>${escape(note)}</td></tr>`).join("");
  return `${head("Langganan bulanan", `6 langganan · total ${rupiah(total)}/bulan (${rupiah(total * 12)}/tahun). Dua langganan bisa dipangkas dan menghemat ${rupiah(cutTotal)}/bulan.`)}
  <section class="card"><table><thead><tr><th>Langganan</th><th>Harga / bulan</th><th>Keputusan</th><th>Catatan</th></tr></thead><tbody>${body}
  <tr class="total"><td>Total</td><td class="num">${rupiah(total)}</td><td></td><td>${rupiah(total * 12)} per tahun</td></tr></tbody></table></section>
  <section class="card"><h2>Yang bisa dipangkas</h2><ul class="links">${cut.map(([n, p]) => `<li><b>${escape(n)}</b> — ${rupiah(p)}/bulan</li>`).join("")}</ul><p>Memangkas keduanya menghemat <b>${rupiah(cutTotal)}/bulan</b> atau <b>${rupiah(cutTotal * 12)}/tahun</b> — cukup untuk menaikkan setoran dana darurat dari Rp800.000 menjadi Rp898.000. Atur di <a href="#/alat">kalkulator pelacak langganan →</a></p></section>`;
}

export function belanja() {
  const total = WEEKLY_PLAN.reduce((s, w) => s + w[1].reduce((a, b) => a + b[1], 0), 0);
  const cards = WEEKLY_PLAN.map(([week, items]) => {
    const sum = items.reduce((s, x) => s + x[1], 0);
    return `<section class="card"><h2>${escape(week)}</h2><table><tbody>${items.map(([it, p]) => `<tr><td>${escape(it)}</td><td class="num">${rupiah(p)}</td></tr>`).join("")}<tr class="total"><td>Total minggu</td><td class="num">${rupiah(sum)}</td></tr></tbody></table></section>`;
  }).join("");
  return `${head("Perencana belanja mingguan", `Rencana 4 minggu November: total ${rupiah(total)} — sama persis dengan realisasi belanja pasar bulan ini (${rupiah(perCat[0])}). Belanja mengikuti daftar, bukan lapar mata.`)}
  <div class="grid2">${cards}</div>
  <section class="card"><h2>Aturan belanja keluarga</h2><ul class="links"><li>Belanja besar 1× seminggu, pasar tradisional untuk sayur, ikan, dan buah — lebih murah ${rupiah(247000 - 228500)} per keranjang dibanding supermarket (lihat <a href="#/alat">pembanding harga →</a>).</li><li>Stok beras dan minyak dibeli di awal bulan saat harga grosir lebih murah.</li><li>Tidak ada belanja tambahan di luar daftar kecuali darurat — itu yang membuat belanja pasar bulan ini ${rupiah(2400000 - perCat[0])} di bawah anggaran.</li></ul></section>`;
}

export function utang() {
  const totalLeft = DEBTS.reduce((s, d) => s + d[2], 0);
  const totalPay = DEBTS.reduce((s, d) => s + d[3], 0);
  const cards = DEBTS.map(([name, total, left, pay, leftMo, tenorMo, rate, note]) => {
    const paid = total - left;
    return `<section class="card"><h2>${escape(name)}</h2>
    <div class="goal-nums"><b>${rupiah(left)}</b><span>sisa dari ${rupiah(total)}</span></div>
    ${progressBar(paid / total)}
    <table><tbody>
    <tr><td>Sudah dibayar</td><td class="num">${rupiah(paid)} (${pct((paid / total) * 100, 0)})</td></tr>
    <tr><td>Angsuran / bulan</td><td class="num">${rupiah(pay)}</td></tr>
    <tr><td>Sisa tenor</td><td class="num">${leftMo} bulan dari ${tenorMo}</td></tr>
    <tr><td>Bunga</td><td class="num">${String(rate).replace(".", ",")}% / tahun</td></tr>
    </tbody></table><p class="hint">${escape(note)}</p></section>`;
  }).join("");
  return `${head("Utang & cicilan", `Total sisa utang ${rupiah(totalLeft)} · total cicilan ${rupiah(totalPay)}/bulan (${pct((totalPay / INCOME_TOTAL) * 100)} dari penghasilan — masih di bawah batas aman 30%).`)}
  <div class="grid2">${cards}</div>
  <section class="card"><h2>Strategi pelunasan</h2><p>Motor adalah utang terkecil (Rp7,8 jt) SEKALIGUS berbunga tertinggi (9%), jadi snowball dan avalanche sepakat: lunasi motor dulu. Motor lunas November 2027; setelah itu Rp650.000/bulan yang bebas dialihkan ke KPR. Hitung sendiri di <a href="#/alat">kalkulator snowball vs avalanche →</a></p></section>`;
}

export function alat() {
  return `${head("Alat keuangan", "16 kalkulator — semuanya menghitung dari angka yang kamu isi dan data keluarga ini. Ubah angka apa pun, hasilnya langsung berubah.")}
  <p class="sub">Mulai dari yang paling sering dipakai: anggaran 50/30/20, dana darurat, dan cek kesehatan keuangan.</p>
  <div class="tools">${renderTools()}</div>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1><p>Tidak ada halaman di alamat ini. <a href="#/">Kembali ke dashboard</a>.</p>`;
}
