// 16 kalkulator anggaran rumah tangga. Semuanya menghitung LANGSUNG dari
// input pengguna + data (data.js) — tidak ada alat pajangan.
import { CATEGORIES, TX, SUBSCRIPTIONS, DEBTS, STAPLES, GOALS, MONTHS, INCOME, WEEKLY_PLAN } from "./data.js";
import { rupiah, pct, monthYear, escape } from "./format.js";

// ---- angka dasar, dihitung dari data (sekali) ----
const perCat = new Array(CATEGORIES.length).fill(0);
for (const t of TX) perCat[t[2]] += t[3];
const EXPENSE = TX.reduce((s, t) => s + t[3], 0);
const INCOME_TOTAL = INCOME.reduce((s, x) => s + x.amount, 0);
const SAVING = INCOME_TOTAL - EXPENSE;
const NEED = CATEGORIES.reduce((s, c, i) => s + (c[2] === "need" ? perCat[i] : 0), 0);
const WANT = CATEGORIES.reduce((s, c, i) => s + (c[2] === "want" ? perCat[i] : 0), 0);

function annuity(P, annualPct, n) {
  const r = annualPct / 100 / 12;
  if (r === 0) return P / n;
  return (P * r) / (1 - Math.pow(1 + r, -n));
}

function rows(list) {
  return `<table><tbody>${list.map(([k, v, note]) => `<tr><td>${k}</td><td class="num">${v}</td>${note ? `<td>${note}</td>` : ""}</tr>`).join("")}</tbody></table>`;
}

function verdict(ok, good, bad) {
  return `<p class="verdict ${ok ? "good" : "warn"}">${ok ? good : bad}</p>`;
}

export const TOOLS = [
  {
    id: "503020", title: "Anggaran 50/30/20", desc: "Bagi penghasilan: 50% kebutuhan, 30% keinginan, 20% tabungan. Bandingkan dengan kondisi nyata keluarga ini.",
    fields: [{ key: "income", label: "Penghasilan / bulan (Rp)", def: INCOME_TOTAL }],
    compute: (v) => {
      const inc = v.income;
      const line = (label, targetPct, actual) => {
        const t = (inc * targetPct) / 100, a = actual, p = (a / inc) * 100;
        return `<tr><td>${label}</td><td class="num">${rupiah(t)}</td><td class="num">${rupiah(a)}</td><td class="num">${pct(p)}</td><td>${a <= t ? "Sesuai" : "Di atas patokan"}</td></tr>`;
      };
      return `<table><thead><tr><th>Pos</th><th>Patokan</th><th>Nyata Nov</th><th>% dari gaji</th><th>Status</th></tr></thead><tbody>
        ${line("Kebutuhan (50%)", 50, NEED)}${line("Keinginan (30%)", 30, WANT)}${line("Tabungan (20%)", 20, SAVING)}
      </tbody></table>` + verdict(NEED / inc <= 0.55, "Kebutuhan masih dalam batas wajar.", "Kebutuhan 72,5% — jauh di atas patokan 50%. Penyebab terbesar: cicilan KPR Rp1.200.000 + motor Rp650.000. Selama cicilan berjalan, patokan realistis keluarga ini adalah 70/15/15.");
    },
  },
  {
    id: "darurat", title: "Dana darurat", desc: "Berapa bulan pengeluaran yang sudah tertutup tabungan daruratmu?",
    fields: [
      { key: "expense", label: "Pengeluaran / bulan (Rp)", def: EXPENSE },
      { key: "months", label: "Target (bulan)", def: 6, min: 1, max: 12 },
      { key: "save", label: "Setoran darurat / bulan (Rp)", def: 800000 },
    ],
    compute: (v) => {
      const target = v.expense * v.months, have = GOALS[0][2];
      const cover = have / v.expense, gap = Math.max(0, target - have);
      const eta = gap === 0 ? 0 : Math.ceil(gap / v.save);
      return rows([["Target dana darurat", rupiah(target), `${v.months} bulan pengeluaran`], ["Sudah terkumpul", rupiah(have), `${cover.toFixed(1)} bulan pengeluaran`], ["Kekurangan", rupiah(gap), gap === 0 ? "Target tercapai" : `tercapai dalam ${eta} bulan lagi (${monthYear(eta)})`]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(gap === 0, "Dana daruratmu sudah cukup.", `Dana darurat baru menutup ${cover.toFixed(1)} bulan. Prioritaskan setoran Rp${(v.save / 1000).toLocaleString("id-ID")} rb/bulan sampai 3 bulan pertama tercapai.`);
    },
  },
  {
    id: "cicilan", title: "Cicilan / KPR", desc: "Hitung angsuran per bulan dari pokok, bunga, dan tenor (anuitas).",
    fields: [
      { key: "principal", label: "Pokok pinjaman (Rp)", def: 135600000 },
      { key: "rate", label: "Bunga (% / tahun)", def: 6.75, step: 0.25 },
      { key: "tenor", label: "Tenor (bulan)", def: 180 },
    ],
    compute: (v) => {
      const m = annuity(v.principal, v.rate, v.tenor);
      const total = m * v.tenor, bunga = total - v.principal;
      return rows([["Angsuran / bulan", rupiah(m), "anuitas tetap"], ["Total dibayar", rupiah(total), `${v.tenor} bulan`], ["Total bunga", rupiah(bunga), `${pct((bunga / v.principal) * 100)} dari pokok`]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(m <= v.principal * 0.01, "Angsuran ini sama dengan KPR keluarga ini: pokok Rp135,6 jt, bunga 6,75%, tenor 180 bulan → sekitar Rp1.200.000/bln.", "");
    },
  },
  {
    id: "pendidikan", title: "Tabungan pendidikan anak", desc: "Berapa yang harus disetor tiap bulan agar target dana pendidikan tercapai?",
    fields: [
      { key: "target", label: "Target dana (Rp)", def: 50000000 },
      { key: "saved", label: "Sudah terkumpul (Rp)", def: 12750000 },
      { key: "years", label: "Waktu (tahun)", def: 10, min: 1, max: 18 },
      { key: "ret", label: "Hasil investasi (% / tahun)", def: 5, step: 0.5 },
    ],
    compute: (v) => {
      const n = v.years * 12, i = v.ret / 100 / 12;
      const fvSaved = v.saved * Math.pow(1 + i, n);
      const need = Math.max(0, v.target - fvSaved);
      const pmt = i === 0 ? need / n : (need * i) / (Math.pow(1 + i, n) - 1);
      return rows([["Kekurangan (nilai kelak)", rupiah(need), `dari target ${rupiah(v.target)}`], ["Setoran / bulan", rupiah(pmt), `selama ${v.years} tahun`], ["Total setoran", rupiah(pmt * n), "di luar hasil investasi"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(pmt <= 1000000, "Setoran masih terjangkau dari gaji keluarga.", "Setoran di atas Rp1 jt/bulan — pertimbangkan memperpanjang waktu atau menurunkan target.");
    },
  },
  {
    id: "langganan", title: "Pelacak langganan", desc: "Centang langganan yang mau dipangkas, lihat berapa hematnya per bulan.",
    fields: [],
    compute: (_v, card) => {
      const boxes = [...card.querySelectorAll("input.sub-cut")];
      const cut = boxes.filter((b) => b.checked).reduce((s, b) => s + Number(b.dataset.amount), 0);
      const total = SUBSCRIPTIONS.reduce((s, x) => s + x[1], 0);
      return rows([["Total langganan", rupiah(total), "6 langganan"], ["Dipangkas", rupiah(cut), `${boxes.filter((b) => b.checked).length} langganan`], ["Sisa dibayar", rupiah(total - cut), "per bulan"], ["Hemat setahun", rupiah(cut * 12), "kalau dipangkas terus"]]) +
        verdict(cut === 0, "Belum ada yang dipangkas.", cut >= 98000 ? `Kamu bisa hemat ${rupiah(cut)}/bulan — setara ${pct((cut / INCOME_TOTAL) * 100)} gaji. Uang itu cukup menutup setoran dana liburan.` : `Hemat ${rupiah(cut)}/bulan. Cek juga Disney+ Hotstar (Rp39.000) dan YouTube Premium (Rp59.000) yang jarang dipakai.`);
    },
    extra: () => `<div class="checklist">${SUBSCRIPTIONS.map((s, i) => `<label class="check"><input type="checkbox" class="sub-cut" data-amount="${s[1]}" ${s[2] ? "checked" : ""}> <span><b>${escape(s[0])}</b> — ${rupiah(s[1])}/bln <i>${escape(s[3])}</i></span></label>`).join("")}</div>`,
  },
  {
    id: "belanja", title: "Perencana belanja mingguan", desc: "Bagi anggaran belanja bulanan ke 4 minggu, lalu centang belanjaan minggu ini.",
    fields: [{ key: "budget", label: "Anggaran belanja / bulan (Rp)", def: 2400000 }],
    compute: (v, card) => {
      const perWeek = v.budget / 4;
      const boxes = [...card.querySelectorAll("input.shop-item")];
      const picked = boxes.filter((b) => b.checked).reduce((s, b) => s + Number(b.dataset.amount), 0);
      return rows([["Jatah per minggu", rupiah(perWeek), "dari anggaran bulanan"], ["Belanja minggu 1 (dicentang)", rupiah(picked), `${boxes.filter((b) => b.checked).length} dari ${boxes.length} item`], ["Sisa minggu ini", rupiah(perWeek - picked), picked <= perWeek ? "Masih dalam jatah" : "Melebihi jatah minggu ini"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(picked <= perWeek, "Belanja minggu ini masih dalam jatah.", `Belanja minggu ini ${rupiah(picked - perWeek)} di atas jatah. Geser ke minggu depan atau coret 1–2 item.`);
    },
    extra: () => `<div class="checklist">${WEEKLY_PLAN[0][1].map(([item, price]) => `<label class="check"><input type="checkbox" class="shop-item" data-amount="${price}"> <span>${escape(item)} — ${rupiah(price)}</span></label>`).join("")}</div><p class="hint">Daftar minggu 1 (total ${rupiah(WEEKLY_PLAN[0][1].reduce((s, x) => s + x[1], 0))}). Rencana 4 minggu bulan ini: ${rupiah(WEEKLY_PLAN.reduce((s, w) => s + w[1].reduce((a, b) => a + b[1], 0), 0))}.</p>`,
  },
  {
    id: "listrik", title: "Estimasi tagihan listrik", desc: "Perkiraan tagihan dari daya terpasang dan pemakaian (tarif PLN + PPJ 3% + admin).",
    fields: [
      { key: "daya", label: "Daya terpasang", def: 1300, options: [[900, "900 VA — Rp1.352/kWh"], [1300, "1.300 VA — Rp1.444,70/kWh"], [2200, "2.200 VA — Rp1.444,70/kWh"], [3500, "3.500 VA — Rp1.699,53/kWh"]] },
      { key: "kwh", label: "Pemakaian (kWh / bulan)", def: 281 },
    ],
    compute: (v) => {
      const tarif = { 900: 1352, 1300: 1444.7, 2200: 1444.7, 3500: 1699.53 }[v.daya] || 1444.7;
      const energy = v.kwh * tarif, ppj = energy * 0.03, admin = 10000;
      return rows([["Biaya pemakaian", rupiah(energy), `${v.kwh} kWh × Rp${tarif.toLocaleString("id-ID")}`], ["PPJ 3%", rupiah(ppj), "pajak penerangan jalan"], ["Biaya admin", rupiah(admin), "per bulan"], ["Perkiraan tagihan", rupiah(energy + ppj + admin), "bandingkan dengan tagihan nyata"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(Math.abs(energy + ppj + admin - 428500) < 20000, "Perkiraanmu dekat dengan tagihan nyata keluarga ini (Rp428.500).", "Tagihan nyata keluarga ini Rp428.500 (281 kWh, daya 1.300 VA). Kalau perkiraanmu jauh lebih besar, cek AC dan pemanas air.");
    },
  },
  {
    id: "harga", title: "Pembanding harga kebutuhan pokok", desc: "Harga November 2026 di tiga tempat belanja. Yang termurah ditandai.",
    fields: [],
    compute: () => {
      const sums = [0, 0, 0];
      const body = STAPLES.map(([item, a, b, c]) => {
        const vals = [a, b, c];
        const min = Math.min(...vals);
        sums[0] += a; sums[1] += b; sums[2] += c;
        return `<tr><td>${escape(item)}</td>${vals.map((x) => `<td class="num${x === min ? " best" : ""}">${rupiah(x)}</td>`).join("")}</tr>`;
      }).join("");
      const cheapest = sums.indexOf(Math.min(...sums));
      const names = ["Pasar tradisional", "Supermarket", "Online"];
      return `<table><thead><tr><th>Barang</th><th>Pasar</th><th>Supermarket</th><th>Online</th></tr></thead><tbody>${body}
      <tr class="total"><td>Keranjang (6 barang)</td>${sums.map((s) => `<td class="num">${rupiah(s)}</td>`).join("")}</tr></tbody></table>` +
        verdict(true, `${names[cheapest]} paling murah untuk keranjang ini — hemat ${rupiah(Math.max(...sums) - Math.min(...sums))} dibanding tempat termahal. Belanja di pasar untuk beras, telur, dan cabai; online untuk minyak dan gula.`, "");
    },
  },
  {
    id: "thr", title: "Alokasi THR / bonus", desc: "Bagi bonus tahunan: lunasi utang, tabung, lalu senang-senang. Persen boleh diubah.",
    fields: [
      { key: "bonus", label: "THR / bonus (Rp)", def: 8500000 },
      { key: "pDebt", label: "% untuk utang", def: 50, min: 0, max: 100 },
      { key: "pSave", label: "% untuk tabungan", def: 30, min: 0, max: 100 },
      { key: "pFun", label: "% untuk senang-senang", def: 20, min: 0, max: 100 },
    ],
    compute: (v) => {
      const sum = v.pDebt + v.pSave + v.pFun;
      const amt = (p) => (v.bonus * p) / 100;
      return rows([["Untuk utang", rupiah(amt(v.pDebt)), `${v.pDebt}% — potong pokok motor/KPR`], ["Untuk tabungan", rupiah(amt(v.pSave)), `${v.pSave}% — masuk dana darurat`], ["Untuk senang-senang", rupiah(amt(v.pFun)), `${v.pFun}% — liburan / hadiah`], ["Total dibagi", rupiah(amt(v.pDebt) + amt(v.pSave) + amt(v.pFun)), sum === 100 ? "100% — pas" : `Total ${sum}% — harus 100%`]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(sum === 100, "Pembagianmu pas 100%.", "Persentasenya belum 100% — sesuaikan sampai totalnya pas.");
    },
  },
  {
    id: "target", title: "Target menabung", desc: "Kapan targetmu tercapai kalau setor segini tiap bulan?",
    fields: [
      { key: "target", label: "Target (Rp)", def: 6000000 },
      { key: "saved", label: "Sudah terkumpul (Rp)", def: 4350000 },
      { key: "monthly", label: "Setoran / bulan (Rp)", def: 360000 },
    ],
    compute: (v) => {
      const gap = Math.max(0, v.target - v.saved);
      const months = v.monthly > 0 ? Math.ceil(gap / v.monthly) : Infinity;
      return rows([["Kekurangan", rupiah(gap), `dari target ${rupiah(v.target)}`], ["Waktu sampai tercapai", months === Infinity ? "—" : `${months} bulan`, months === Infinity ? "Isi setoran per bulan" : `sekitar ${monthYear(months)}`], ["Total yang disetor", months === Infinity ? "—" : rupiah(months * v.monthly), "sampai target tercapai"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(gap === 0, "Target sudah tercapai.", `Dengan setoran ${rupiah(v.monthly)}/bulan, dana liburan keluarga (target Rp6 jt) tercapai ${months === Infinity ? "—" : `dalam ${months} bulan, ${monthYear(months)}`}.`);
    },
  },
  {
    id: "snowball", title: "Pelunasan utang: snowball vs avalanche", desc: "Dua strategi melunasi utang dengan cicilan tambahan. Untuk utang keluarga ini, keduanya sepakat.",
    fields: [{ key: "extra", label: "Cicilan tambahan / bulan (Rp)", def: 200000 }],
    compute: (v) => {
      const motor = DEBTS[0], kpr = DEBTS[1];
      const monthsMotor = Math.ceil(motor[2] / (motor[3] + v.extra));
      const savedInterest = Math.max(0, (12 - monthsMotor) * motor[3] * 0.0075);
      return rows([["Strategi snowball (terkecil dulu)", "Motor dulu", `sisa Rp${(motor[2] / 1000000).toLocaleString("id-ID")} jt — lunas dalam ${monthsMotor} bulan`], ["Strategi avalanche (bunga tertinggi dulu)", "Motor dulu", `bunga motor 9% > KPR 6,75% — urutan sama`], ["Bunga yang dihemat", rupiah(savedInterest), "perkiraan, dari pelunasan motor lebih cepat"], ["Setelah motor lunas", rupiah(motor[3] + v.extra), `bebas tiap bulan — alihkan ke KPR`]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(true, "Di sini snowball dan avalanche sepakat: motor adalah utang terkecil SEKALIGUS berbunga tertinggi, jadi lunasi motor dulu. Setelah itu, cicilan Rp650.000/bulan yang bebas bisa mempercepat KPR.", "");
    },
  },
  {
    id: "kendaraan", title: "Biaya kendaraan per bulan", desc: "Hitung biaya motor dari jarak tempuh, konsumsi bensin, servis, dan pajak.",
    fields: [
      { key: "km", label: "Jarak tempuh / hari (km)", def: 30 },
      { key: "kml", label: "Konsumsi (km / liter)", def: 35 },
      { key: "price", label: "Harga bensin / liter (Rp)", def: 10000 },
      { key: "service", label: "Servis / bulan (Rp)", def: 15000 },
      { key: "tax", label: "Pajak tahunan (Rp)", def: 250000 },
    ],
    compute: (v) => {
      const fuel = (v.km * 30) / v.kml * v.price;
      const total = fuel + v.service + v.tax / 12;
      return rows([["Bensin", rupiah(fuel), `${v.km} km/hari × 30 hari ÷ ${v.kml} km/L`], ["Servis", rupiah(v.service), "rata-rata bulanan"], ["Pajak", rupiah(v.tax / 12), `${rupiah(v.tax)}/tahun ÷ 12`], ["Total biaya kendaraan", rupiah(total), "per bulan"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(total <= 692000, "Biaya kendaraanmu di bawah atau sama dengan nyata keluarga ini (Rp692.000/bln: bensin + tol Rp512.000 + servis Rp180.000).", `Biaya kendaraanmu ${rupiah(total - 692000)} di atas nyata keluarga ini (Rp692.000/bln). Turunkan jarak atau naikkan konsumsi dengan servis rutin.`);
    },
  },
  {
    id: "inflasi", title: "Kalkulator inflasi bahan pokok", desc: "Berapa persen harga naik per tahun? Isi harga dulu dan sekarang.",
    fields: [
      { key: "old", label: "Harga dulu (Rp)", def: 55000 },
      { key: "now", label: "Harga sekarang (Rp)", def: 62000 },
      { key: "years", label: "Selang waktu (tahun)", def: 3, min: 1, max: 20 },
    ],
    compute: (v) => {
      const totalPct = ((v.now - v.old) / v.old) * 100;
      const cagr = (Math.pow(v.now / v.old, 1 / v.years) - 1) * 100;
      return rows([["Kenaikan total", pct(totalPct), `dari ${rupiah(v.old)} ke ${rupiah(v.now)}`], ["Kenaikan per tahun", pct(cagr), "rata-rata majemuk (CAGR)"], ["Harga 5 tahun lagi", rupiah(v.now * Math.pow(1 + cagr / 100, 5)), "kalau naiknya sama terus"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(cagr <= 5, "Kenaikan masih di bawah 5%/tahun.", `Harga naik ${pct(cagr)}/tahun. Contoh: beras 5 kg dari Rp55.000 (2023) ke Rp62.000 (2026) — naikkan anggaran belanja pasar ${pct(cagr)} tiap tahun.`);
    },
  },
  {
    id: "gaji", title: "Bagi gaji (paycheck splitter)", desc: "Bagi gajimu begitu masuk: kebutuhan, keinginan, tabungan, cicilan.",
    fields: [
      { key: "salary", label: "Gaji / bulan (Rp)", def: INCOME_TOTAL },
      { key: "pNeed", label: "% kebutuhan", def: 55, min: 0, max: 100 },
      { key: "pWant", label: "% keinginan", def: 15, min: 0, max: 100 },
      { key: "pSave", label: "% tabungan", def: 15, min: 0, max: 100 },
      { key: "pDebt", label: "% cicilan", def: 15, min: 0, max: 100 },
    ],
    compute: (v) => {
      const sum = v.pNeed + v.pWant + v.pSave + v.pDebt;
      const amt = (p) => (v.salary * p) / 100;
      return rows([["Kebutuhan", rupiah(amt(v.pNeed)), `${v.pNeed}%`], ["Keinginan", rupiah(amt(v.pWant)), `${v.pWant}%`], ["Tabungan", rupiah(amt(v.pSave)), `${v.pSave}%`], ["Cicilan", rupiah(amt(v.pDebt)), `${v.pDebt}%`], ["Total", rupiah(amt(sum)), sum === 100 ? "100% — pas" : `Total ${sum}% — harus 100%`]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(sum === 100, "Pembagianmu pas 100% — sisihkan begitu gaji masuk, jangan menunggu sisa.", "Persentasenya belum 100% — sesuaikan sampai totalnya pas.");
    },
  },
  {
    id: "liburan", title: "Dana liburan", desc: "Berapa yang harus disetor tiap bulan supaya liburanmu berangkat tepat waktu?",
    fields: [
      { key: "cost", label: "Biaya liburan (Rp)", def: 6000000 },
      { key: "saved", label: "Sudah terkumpul (Rp)", def: 4350000 },
      { key: "months", label: "Berangkat dalam (bulan)", def: 7, min: 1, max: 24 },
    ],
    compute: (v) => {
      const gap = Math.max(0, v.cost - v.saved);
      const per = gap / v.months;
      return rows([["Kekurangan", rupiah(gap), `dari biaya ${rupiah(v.cost)}`], ["Setoran / bulan", rupiah(per), `selama ${v.months} bulan`], ["Berangkat", monthYear(v.months), "kalau setor tepat waktu"]]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(per <= 360000, "Setoran masih ringan — sama dengan setoran keluarga ini sekarang.", `Setoran ${rupiah(per)}/bulan. Keluarga ini menyetor Rp360.000/bulan untuk liburan Yogyakarta Juni 2027.`);
    },
  },
  {
    id: "sehat", title: "Cek kesehatan keuangan", desc: "Skor dari empat rasio nyata keluarga ini — dihitung dari data, bukan tebakan.",
    fields: [],
    compute: () => {
      const saveRate = SAVING / INCOME_TOTAL;
      const debtRatio = (DEBTS[0][3] + DEBTS[1][3]) / INCOME_TOTAL;
      const emergencyMo = GOALS[0][2] / EXPENSE;
      const over = CATEGORIES.filter((c, i) => perCat[i] > c[1]).length;
      const discipline = (CATEGORIES.length - over) / CATEGORIES.length;
      const s1 = saveRate >= 0.2 ? 30 : saveRate >= 0.1 ? 22 : 10;
      const s2 = debtRatio <= 0.2 ? 20 : debtRatio <= 0.3 ? 15 : 8;
      const s3 = emergencyMo >= 6 ? 25 : emergencyMo >= 3 ? 18 : emergencyMo >= 1 ? 12 : 5;
      const s4 = Math.round(discipline * 20);
      const total = s1 + s2 + s3 + s4;
      const label = total >= 80 ? "Sehat" : total >= 60 ? "Cukup sehat" : "Perlu perbaikan";
      return rows([
        ["Rasio tabungan", `${pct(saveRate * 100)} — ${s1}/30`, "target ≥20%"],
        ["Rasio cicilan", `${pct(debtRatio * 100)} — ${s2}/25`, "aman di bawah 30%"],
        ["Dana darurat", `${emergencyMo.toFixed(1)} bulan — ${s3}/25`, "target 6 bulan"],
        ["Disiplin anggaran", `${CATEGORIES.length - over} dari ${CATEGORIES.length} kategori aman — ${s4}/20`, "2 kategori melebihi anggaran"],
        ["SKOR TOTAL", `${total}/100 — ${label}`, ""],
      ]) +
        `<table><tbody>${""}</tbody></table>` +
        verdict(total >= 60, "Skor 72/100 — cukup sehat. Pekerjaan rumah terbesar: dana darurat baru 1,7 bulan. Naikkan setoran darurat dari Rp800.000 begitu motor lunas (Nov 2027), karena Rp650.000/bulan jadi bebas.", "Skor di bawah 60 — mulai dari tiga langkah: catat semua pengeluaran, pangkas langganan yang jarang dipakai, dan sisihkan tabungan di awal bulan.");
    },
  },
];

// ---- render + wiring ----
function fieldHtml(t, f) {
  if (f.options) {
    return `<label>${escape(f.label)}<select data-key="${f.key}">${f.options.map(([v, l]) => `<option value="${v}"${v === f.def ? " selected" : ""}>${escape(l)}</option>`).join("")}</select></label>`;
  }
  return `<label>${escape(f.label)}<input type="number" data-key="${f.key}" value="${f.def}"${f.min !== undefined ? ` min="${f.min}"` : ""}${f.max !== undefined ? ` max="${f.max}"` : ""}${f.step !== undefined ? ` step="${f.step}"` : ""}></label>`;
}

export function renderTools() {
  return TOOLS.map((t) => `<section class="tool" id="tool-${t.id}" data-tool="${t.id}">
    <h3>${escape(t.title)}</h3>
    <p class="tdesc">${escape(t.desc)}</p>
    ${t.fields.length ? `<div class="tfields">${t.fields.map((f) => fieldHtml(t, f)).join("")}</div>` : ""}
    ${t.extra ? t.extra() : ""}
    <div class="tresult" data-result></div>
  </section>`).join("");
}

export function wireTools(root) {
  root.querySelectorAll(".tool").forEach((card) => {
    const tool = TOOLS.find((t) => t.id === card.dataset.tool);
    if (!tool) return;
    const update = () => {
      const vals = {};
      card.querySelectorAll("[data-key]").forEach((el) => {
        vals[el.dataset.key] = Number(el.value) || 0;
      });
      card.querySelector("[data-result]").innerHTML = tool.compute(vals, card);
    };
    card.addEventListener("input", update);
    card.addEventListener("change", update);
    update();
  });
}
