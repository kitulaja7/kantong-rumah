// KANTONG RUMAH — satu-satunya sumber angka situs ini.
// SEMUA total dihitung dari data ini oleh kode (views/tools), tidak pernah
// ditulis manual dua kali: pengeluaran November = jumlah 120 transaksi,
// per kategori = jumlah transaksi kategori itu, tabungan = penghasilan -
// pengeluaran. Keluarga: Santoso, 4 orang (Ayah 38, Ibu 35, Kakak 10, Adik 7),
// Depok. Bulan berjalan: November 2026.

export const FAMILY = {
  name: "Keluarga Santoso",
  place: "Depok, Jawa Barat",
  members: "Ayah (38) · Ibu (35) · Kakak (10) · Adik (7)",
  month: "November 2026",
  monthShort: "Nov 2026",
};

export const INCOME = [
  { source: "Gaji Ayah (karyawan swasta)", amount: 8500000 },
  { source: "Gaji Ibu (guru + les privat)", amount: 4000000 },
];
// total penghasilan: Rp12.500.000

// Kategori: [nama, anggaran, jenis] — jenis "need" (kebutuhan) atau "want"
// (keinginan). Realisasi dihitung dari transaksi di bawah.
export const CATEGORIES = [
  ["Belanja pasar", 2400000, "need"],
  ["Makan di luar", 600000, "want"],
  ["Listrik", 450000, "need"],
  ["Air PDAM", 180000, "need"],
  ["Internet & TV kabel", 350000, "need"],
  ["Pulsa & paket data", 200000, "need"],
  ["Transport umum", 300000, "need"],
  ["Bensin & tol", 500000, "need"],
  ["Sekolah anak", 1500000, "need"],
  ["Kesehatan", 400000, "need"],
  ["Perawatan rumah", 250000, "need"],
  ["Pakaian", 300000, "need"],
  ["Hiburan", 350000, "want"],
  ["Langganan digital", 250000, "want"],
  ["Cicilan motor", 650000, "need"],
  ["Cicilan KPR", 1200000, "need"],
  ["Servis kendaraan", 200000, "need"],
  ["Perlengkapan anak", 250000, "need"],
  ["Sosial & sumbangan", 150000, "need"],
  ["Perawatan diri", 150000, "want"],
  ["Pajak & iuran", 100000, "need"],
  ["Lain-lain", 150000, "want"],
  ["Hadiah & acara", 150000, "want"],
  ["Belanja online", 250000, "want"],
];

// Tren 12 bulan: [bulan, penghasilan, pengeluaran]. Tabungan = selisihnya.
// Maret naik karena THR, Juli naik karena bonus semesteran.
export const MONTHS = [
  ["Des 2025", 12500000, 11420000],
  ["Jan 2026", 12500000, 10950000],
  ["Feb 2026", 12500000, 10620000],
  ["Mar 2026", 21000000, 12850000],
  ["Apr 2026", 12500000, 11050000],
  ["Mei 2026", 12500000, 10780000],
  ["Jun 2026", 12500000, 11300000],
  ["Jul 2026", 13400000, 11680000],
  ["Agu 2026", 12500000, 10990000],
  ["Sep 2026", 12500000, 10540000],
  ["Okt 2026", 12500000, 10720000],
  ["Nov 2026", 12500000, 10840000],
];

// Langganan bulanan: [nama, harga/bln, bisa dipangkas?, catatan]
export const SUBSCRIPTIONS = [
  ["Netflix Premium", 54000, false, "Dipakai tiap akhir pekan"],
  ["Spotify Premium", 54990, false, "Musik kerja + anak"],
  ["Disney+ Hotstar", 39000, true, "Jarang ditonton 2 bulan terakhir"],
  ["YouTube Premium", 59000, true, "Bisa ganti versi gratis + iklan"],
  ["iCloud+ 50 GB", 15000, false, "Cadangan foto keluarga"],
  ["Kelas online anak", 24000, false, "Les tambahan Adik"],
];
// total langganan: Rp245.990/bln; yang bisa dipangkas: Rp98.000/bln

// Tujuan menabung: [nama, target, terkumpul, setoran/bln, sejak, catatan]
// Saldo = akumulasi sejak tanggal mulai, bukan hanya 12 bulan terakhir.
export const GOALS = [
  ["Dana darurat", 30000000, 18400000, 800000, "Jan 2025", "Target 6 bulan pengeluaran. Sekarang menutup 1,7 bulan."],
  ["Pendidikan anak", 50000000, 12750000, 500000, "Jan 2025", "Untuk kuliah Kakak & Adik kelak."],
  ["Renovasi dapur", 25000000, 8200000, 0, "Jun 2025", "Jeda bulan ini — dana dialihkan ke dana darurat."],
  ["Liburan keluarga", 6000000, 4350000, 360000, "Mar 2026", "Liburan ke Yogyakarta, target berangkat Juni 2027."],
];
// total setoran bulan ini: Rp1.660.000 = tabungan November.

// Utang: [nama, total pinjaman, sisa pokok, angsuran/bln, sisa tenor (bln), tenor awal (bln), bunga %/thn, catatan]
export const DEBTS = [
  ["Motor Honda Beat", 18000000, 7800000, 650000, 12, 35, 9, "Bunga flat 9%/thn. Lunas Nov 2027."],
  ["KPR BTN (rumah)", 135600000, 125400000, 1200000, 158, 180, 6.75, "Rumah subsidi, bunga 6,75%/thn. Lunas Sep 2039."],
];
// total sisa utang: Rp133.200.000; total cicilan: Rp1.850.000/bln (14,8% penghasilan).

// Rencana belanja mingguan: [minggu, [item, harga]...] — tiap minggu jumlahnya
// sama dengan bagiannya dari belanja pasar bulan ini.
export const WEEKLY_PLAN = [
  ["Minggu 1 (1–7 Nov)", [["Beras 10 kg", 125000], ["Ayam 2 kg", 76000], ["Sayur & buah", 145000], ["Telur 2 kg", 56000], ["Minyak goreng 2 L", 38000], ["Susu & roti", 85000], ["Bumbu dapur", 60000]]],
  ["Minggu 2 (8–14 Nov)", [["Beras 5 kg", 62000], ["Daging sapi 1 kg", 130000], ["Ikan 1 kg", 85000], ["Sayur & buah", 130000], ["Telur 1 kg", 28000], ["Tahu & tempe", 25000], ["Susu", 55000], ["Bumbu dapur", 55000]]],
  ["Minggu 3 (15–21 Nov)", [["Beras 10 kg", 125000], ["Ayam 2 kg", 76000], ["Udang 1 kg", 110000], ["Sayur & buah", 140000], ["Telur 2 kg", 56000], ["Minyak goreng 2 L", 38000], ["Roti & susu", 45000]]],
  ["Minggu 4 (22–30 Nov)", [["Beras 5 kg", 62000], ["Ayam potong 1 kg", 38000], ["Ikan lele 2 kg", 50000], ["Sayur & buah", 135000], ["Telur 1 kg", 28000], ["Buah-buahan", 85000], ["Tahu & tempe", 30000], ["Susu & roti", 82000], ["Bumbu dapur", 60000]]],
];
// total rencana 4 minggu: Rp2.315.000 = belanja pasar November.

// Harga kebutuhan pokok, November 2026: [barang, pasar, supermarket, online]
export const STAPLES = [
  ["Beras premium 5 kg", 62000, 64500, 63000],
  ["Telur ayam 1 kg", 28000, 29500, 28500],
  ["Ayam potong 1 kg", 38000, 42000, 40000],
  ["Minyak goreng 2 L", 38000, 41000, 39500],
  ["Gula pasir 1 kg", 17500, 18000, 17800],
  ["Cabai merah 1 kg", 45000, 52000, 48000],
];
// keranjang 6 barang: pasar Rp228.500 · supermarket Rp247.000 · online Rp236.800

// 120 transaksi November 2026: [tanggal, deskripsi, indeks kategori, jumlah (Rp), metode]
// Diurutkan dari tanggal terbaru. Jumlah per kategori = realisasi kategori itu.
export const TX = [
  [28,"Obat flu + vitamin",9,67300,"E-wallet"],
  [28,"Obat batuk + masker",9,79400,"Debit"],
  [28,"Kipas angin kecil",23,34800,"QRIS"],
  [27,"Baju anak (2 pcs)",11,65300,"E-wallet"],
  [27,"Sumbangan RT (dana sosial)",18,36500,"Debit"],
  [26,"KRL Commuterline",6,24100,"Tunai"],
  [26,"KRL pulang-pergi",6,17600,"Transfer"],
  [26,"Ojek online malam",6,20900,"QRIS"],
  [25,"Jajan anak di kantin",1,33400,"E-wallet"],
  [25,"Soto ayam + gorengan",1,53800,"Debit"],
  [25,"Jajan pasar (kue & gorengan)",1,25200,"Tunai"],
  [24,"Servis AC",10,40800,"Debit"],
  [24,"Tas sekolah baru",17,50900,"Tunai"],
  [24,"Seragam olahraga",17,54400,"Transfer"],
  [23,"Paket data XL Ibu",5,28000,"Transfer"],
  [23,"Mainan anak",12,97500,"E-wallet"],
  [23,"Perawatan kulit Ibu",19,20100,"Tunai"],
  [22,"Ikan & udang segar",0,139100,"Debit"],
  [22,"Buah-buahan (apel, pisang, jeruk)",0,158100,"Tunai"],
  [22,"Roti & susu anak",0,79500,"Transfer"],
  [22,"Belanja bulanan Indomaret",0,109300,"QRIS"],
  [22,"Bensin Pertalite motor",7,114600,"Tunai"],
  [22,"Tol Jagorawi",7,106300,"Transfer"],
  [22,"Perbaiki tas rusak",21,28100,"Debit"],
  [21,"Konsultasi dokter umum",9,37800,"Tunai"],
  [21,"Sprei + sarung bantal",23,33000,"E-wallet"],
  [21,"Mainan edukasi anak",23,35100,"Debit"],
  [20,"Sepatu sekolah Kakak",11,82900,"Debit"],
  [20,"Cuci motor + parkir bulanan",16,35000,"Tunai"],
  [20,"Bantuan tetangga hajatan",18,43100,"Transfer"],
  [19,"Ojek online ke kantor",6,13400,"Transfer"],
  [19,"Ojek online ke stasiun",6,30000,"QRIS"],
  [19,"TransJakarta + KRL",6,29900,"E-wallet"],
  [18,"Nasi padang bungkus",1,63200,"Debit"],
  [18,"Ayam geprek (4 porsi)",1,55300,"Tunai"],
  [18,"Nasi goreng + es jeruk",1,55600,"Transfer"],
  [18,"Token listrik PLN",2,178500,"E-wallet"],
  [18,"Kado pernikahan saudara",22,66600,"Debit"],
  [17,"Lampu LED pengganti",10,56000,"Tunai"],
  [17,"Tisu + kantong sampah",10,24900,"Transfer"],
  [17,"Botol minum anak",17,22600,"QRIS"],
  [16,"Paket data Telkomsel Ayah",5,48900,"QRIS"],
  [16,"Tiket kolam renang",12,57500,"Debit"],
  [16,"Potong rambut anak",19,38900,"Transfer"],
  [15,"Ayam + telur Pasar Minggu",0,169700,"Tunai"],
  [15,"Sayur & bumbu dapur",0,70400,"Transfer"],
  [15,"Bumbu & santan",0,189100,"QRIS"],
  [15,"Ikan lele & sayur",0,177000,"E-wallet"],
  [15,"Bensin motor (isi penuh)",7,85500,"QRIS"],
  [15,"Jasa kurir paket",21,35300,"Tunai"],
  [14,"Vitamin & suplemen",9,59600,"Transfer"],
  [14,"Servis berkala motor + ganti oli",16,145000,"Tunai"],
  [14,"Rice cooker baru (Tokopedia)",23,35810,"Debit"],
  [14,"Tas kerja Ayah",23,45000,"Tunai"],
  [13,"Baju kerja Ayah",11,83500,"Tunai"],
  [13,"Sedekah Jumat",18,37000,"QRIS"],
  [12,"Ojek online pulang",6,16500,"E-wallet"],
  [12,"Ojek online anak ke sekolah",6,22600,"Debit"],
  [12,"KRL akhir pekan",6,24100,"Tunai"],
  [12,"Buku + alat tulis anak",8,150000,"Tunai"],
  [11,"Bakso + es teh (4 porsi)",1,47700,"Tunai"],
  [11,"Kopi + roti bakar",1,62400,"Transfer"],
  [11,"Mie ayam + bakso",1,29700,"QRIS"],
  [11,"Sate ayam + lontong",1,26400,"E-wallet"],
  [11,"Kado ulang tahun Ibu",22,43400,"Tunai"],
  [10,"Sapu + alat pel baru",10,20300,"Transfer"],
  [10,"Perbaiki keran bocor",10,32900,"QRIS"],
  [10,"Cicilan motor Honda Beat (ke-23 dari 35)",14,650000,"Transfer"],
  [10,"Cicilan KPR BTN (ke-22 dari 180)",15,1200000,"Transfer"],
  [10,"Buku tulis + pensil",17,34400,"E-wallet"],
  [9,"Paket data anak",5,56500,"Debit"],
  [9,"Tiket bioskop keluarga",12,47400,"Tunai"],
  [9,"Tiket taman bermain",12,71600,"Transfer"],
  [9,"Salon Ibu",19,32100,"QRIS"],
  [8,"Beras 10 kg + minyak goreng",0,187000,"Transfer"],
  [8,"Daging sapi 1 kg",0,183600,"QRIS"],
  [8,"Belanja pasar pagi",0,96200,"E-wallet"],
  [8,"Cabai, bawang & tomat",0,125300,"Debit"],
  [8,"Tol dalam kota",7,108100,"E-wallet"],
  [8,"Top-up e-money",21,16300,"Transfer"],
  [8,"Biaya admin transfer",21,32800,"QRIS"],
  [7,"Les matematika Kakak",8,250000,"Transfer"],
  [7,"Les bahasa Inggris Adik",8,200000,"Transfer"],
  [7,"Periksa gigi Adik",9,80900,"QRIS"],
  [7,"Peralatan dapur (Shopee)",23,30800,"Transfer"],
  [6,"Seragam sekolah Adik",11,43300,"Transfer"],
  [6,"Kelas online anak",13,24000,"Debit"],
  [6,"Arisan keluarga",18,33400,"E-wallet"],
  [5,"Tagihan PDAM November",3,172000,"Transfer"],
  [5,"TransJakarta",6,19300,"Debit"],
  [5,"Bus kota",6,20200,"Tunai"],
  [5,"Angkot",6,25400,"Transfer"],
  [5,"iCloud+ 50 GB",13,15000,"Debit"],
  [5,"Iuran RT/RW November",20,50000,"Tunai"],
  [5,"Iuran sampah",20,25000,"Tunai"],
  [5,"Iuran keamanan lingkungan",20,20000,"Tunai"],
  [4,"Makan siang keluarga di warteg",1,23900,"Transfer"],
  [4,"Makan malam di RM Sederhana",1,57300,"QRIS"],
  [4,"Pizza untuk anak-anak",1,51900,"E-wallet"],
  [4,"Makan siang di mall",1,54200,"Debit"],
  [4,"YouTube Premium",13,59000,"Debit"],
  [3,"Token listrik PLN",2,250000,"E-wallet"],
  [3,"Sabun cuci + pewangi",10,26700,"QRIS"],
  [3,"Detergen + pembersih lantai",10,36400,"E-wallet"],
  [3,"Disney+ Hotstar",13,39000,"Debit"],
  [3,"Sepatu olahraga anak",17,57700,"Debit"],
  [2,"Tagihan IndiHome + TV kabel",4,350000,"Transfer"],
  [2,"Pulsa darurat",5,51600,"Tunai"],
  [2,"Buku cerita anak",12,36000,"QRIS"],
  [2,"Spotify Premium",13,54990,"Debit"],
  [2,"Potong rambut Ayah",19,28900,"E-wallet"],
  [1,"Belanja sayur & buah Pasar Minggu",0,138000,"QRIS"],
  [1,"Belanja mingguan Superindo",0,117700,"E-wallet"],
  [1,"Tahu, tempe & sayur",0,195100,"Debit"],
  [1,"Belanja mingguan Hypermart",0,179900,"Tunai"],
  [1,"Bensin Pertamax motor",7,57100,"Debit"],
  [1,"Bensin motor akhir pekan",7,40400,"Tunai"],
  [1,"SPP sekolah Kakak & Adik",8,900000,"Transfer"],
  [1,"Netflix Premium",13,54000,"Debit"],
  [1,"Meterai + amplop",21,27500,"E-wallet"],
];
