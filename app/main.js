// KANTONG RUMAH: router hash + wiring. Rute:
//   #/             dashboard
//   #/anggaran     24 kategori anggaran
//   #/transaksi    120 transaksi + cari/saring
//   #/laporan      tren 12 bulan
//   #/tujuan       4 target menabung
//   #/langganan    langganan bulanan
//   #/belanja      rencana belanja mingguan
//   #/utang        cicilan + strategi pelunasan
//   #/alat         16 kalkulator
//
// window.__shotReady false saat merender, true setelah tampil, supaya
// skrip screenshot tahu kapan memotret.

import { dashboard, anggaran, transaksi, laporan, tujuan, langganan, belanja, utang, alat, missing } from "./views.js";
import { wireTools } from "./tools.js";
import { rupiah } from "./format.js";

const app = document.getElementById("app");

const ROUTES = {
  "": { fn: dashboard, title: "KANTONG RUMAH — Anggaran Rumah Tangga" },
  anggaran: { fn: anggaran, title: "Anggaran — KANTONG RUMAH" },
  transaksi: { fn: transaksi, title: "Transaksi — KANTONG RUMAH" },
  laporan: { fn: laporan, title: "Laporan — KANTONG RUMAH" },
  tujuan: { fn: tujuan, title: "Tujuan Menabung — KANTONG RUMAH" },
  langganan: { fn: langganan, title: "Langganan — KANTONG RUMAH" },
  belanja: { fn: belanja, title: "Belanja Mingguan — KANTONG RUMAH" },
  utang: { fn: utang, title: "Utang & Cicilan — KANTONG RUMAH" },
  alat: { fn: alat, title: "Alat Keuangan — KANTONG RUMAH" },
};

function wireTransactions() {
  const q = document.getElementById("q");
  const fcat = document.getElementById("fcat");
  const fmet = document.getElementById("fmet");
  const count = document.getElementById("txcount");
  const rows = [...document.querySelectorAll("#txtable tbody tr")];
  if (!q || !fcat || !fmet) return;
  const apply = () => {
    const needle = q.value.trim().toLowerCase();
    let shown = 0;
    for (const r of rows) {
      const okQ = !needle || r.dataset.desc.includes(needle);
      const okC = fcat.value === "" || r.dataset.cat === fcat.value;
      const okM = fmet.value === "" || r.dataset.method === fmet.value;
      const ok = okQ && okC && okM;
      r.style.display = ok ? "" : "none";
      if (ok) shown++;
    }
    // jumlah dibaca dari sel terakhir tiap baris yang tampil
    let total = 0;
    for (const r of rows) {
      if (r.style.display !== "none") {
        const cell = r.querySelector("td.num");
        if (cell) total += Number(cell.textContent.replace(/[^0-9]/g, "")) || 0;
      }
    }
    count.textContent = `Menampilkan ${shown} dari 120 transaksi · total ${rupiah(total)}`;
  };
  q.addEventListener("input", apply);
  fcat.addEventListener("change", apply);
  fmet.addEventListener("change", apply);
}

function render() {
  window.__shotReady = false;
  const route = location.hash.replace(/^#\/?/, "").split("/")[0];
  const found = ROUTES[route];
  document.title = found ? found.title : "Tidak ditemukan — KANTONG RUMAH";
  document.querySelectorAll("nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
  });
  app.innerHTML = found ? found.fn() : missing();
  if (route === "alat") wireTools(app);
  if (route === "transaksi") wireTransactions();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
