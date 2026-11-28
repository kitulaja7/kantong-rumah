// KANTONG RUMAH — entri best-household-budget-site-20261126-1457
// (Node 22, standard library only).
//
// Situsnya: folder app/ di sebelah file ini — file statis polos yang dibuka
// browser di app/index.html (ES module + CSS, tanpa build step). Isinya
// dihitung dari satu sumber data (app/data.js): 120 transaksi November 2026
// keluarga Santoso, 24 kategori anggaran, 12 bulan tren, 4 tujuan menabung,
// 16 kalkulator. Tidak ada yang dimuat dari network.
//
// Program ini menyerahkan situs itu: menyalin app/ dan screenshots/ ke
// /output lalu menulis /output/dossier.json — ringkasan yang dibaca juri
// (screenshot, file + byte first load, dan source) — dengan library make.fun
// yang di-vendor. vendor/makefun-frontend.ts JANGAN diubah: scorer menuntut
// dossier.json byte-per-byte sama dengan yang ditulis salinannya sendiri.
//
// Menjalankan di luar grader: MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Melihat situsnya di lokal: `node serve.ts`, lalu buka http://localhost:8080.
//
// Batas yang dipakai di sini sama dengan batas gate (lihat RULES.txt):
// teks dossier maks 163.840 byte, maks 4 screenshot @ 256 KiB, app/ maks
// 993 file dan 16 MiB. Kalau buildDossier menolak, program ini mencetak
// semua penolakannya (bukan cuma yang pertama) lalu keluar dengan kode 1 —
// di lokal, sebelum submit, supaya bisa diperbaiki.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { closeSync, lstatSync, openSync, readdirSync, readSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";
import {
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from "./vendor/makefun-frontend.ts";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Batas gate, sama seperti yang dipakai scorer (reference/gate.json).
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const fmt = (v: number): string => v.toLocaleString("en-US");

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readDir(path: string, shown: string, found: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    found.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

// Semua penolakan yang akan dibuat buildDossier atas `dir` di bawah `caps`,
// satu baris tiap penolakan. buildDossier sendiri berhenti di yang pertama;
// fungsi ini mengumpulkan semuanya supaya sekali jalan langsung ketahuan
// apa saja yang harus diperbaiki. Hanya membaca daftar direktori dan
// 8 byte pertama tiap screenshot.
function collectRefusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];

  // --- app/ ---
  const appDir = join(dir, "app");
  const maxEntries = caps.app_max_files ?? Infinity;
  const maxAppBytes = caps.app_max_bytes ?? Infinity;
  const maxPathBytes = caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES;
  if (!isDir(appDir)) {
    found.push("dossier: app/ is missing or not a directory");
  } else {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    const stack = [""];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const here = rel === "" ? appDir : join(appDir, rel);
      const shown = rel === "" ? "app/" : `app/${rel}/`;
      for (const e of readDir(here, shown, found)) {
        const path = rel === "" ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > maxPathBytes) {
          found.push(`dossier cap: app/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(maxPathBytes)})`);
        }
        entries++;
        const st = lstatSync(join(appDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) files.push({ path, bytes: st.size });
        else found.push(`dossier: app/${path} is a symbolic link or special file (app/ holds plain files and directories only)`);
      }
    }
    if (entries > maxEntries) {
      found.push(`dossier cap: app/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxAppBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3).map((f) => `app/${f.path} (${fmt(f.bytes)} bytes)`);
      found.push(`dossier cap: app/'s files come to ${fmt(total)} bytes (max ${fmt(maxAppBytes)}); the largest: ${largest.join(", ")}`);
    }
    const index = files.find((f) => f.path === "index.html");
    if (index === undefined) found.push("dossier: app/index.html is missing");
    else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      found.push(`dossier cap: app/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // --- screenshots/ ---
  const shotsDir = join(dir, "screenshots");
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push("dossier: screenshots/ is missing or not a directory");
  } else {
    const shots = readDir(shotsDir, "screenshots/", found)
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push("dossier: screenshots/ holds no image");
    if (shots.length > maxShots) {
      found.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(", ")}`);
    }
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) {
        found.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, "r");
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }
  return found;
}

function main(): void {
  mkdirSync(OUT, { recursive: true });
  cpSync(join(ROOT, "app"), join(OUT, "app"), { recursive: true });
  mkdirSync(join(OUT, "screenshots"), { recursive: true });
  if (existsSync(join(ROOT, "screenshots"))) {
    cpSync(join(ROOT, "screenshots"), join(OUT, "screenshots"), { recursive: true });
  }
  try {
    writeFileSync(join(OUT, "dossier.json"), buildDossier(OUT, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    let found: string[] = [];
    try {
      found = collectRefusals(OUT, CAPS);
    } catch {
      // buildDossier's own words below still name what it refused.
    }
    if (found.length === 0) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
    } else {
      console.error(
        [
          `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? "1 reason" : `${found.length} reasons`}):`,
          ...found.map((line) => `  ${line}`),
          `(buildDossier stopped at the first it met: ${err.message})`,
        ].join("\n"),
      );
    }
    process.exitCode = 1;
  }
}

main();
