---
title: Ops & Validasi — Playbook Lapangan
status: Selesai (dari pengalaman lapangan EZSVS + standar industri, diajarkan ulang)
updated: 2026-12-08
---

# Modul 07 — Ops & Validasi: Playbook Lapangan

> Ini modul kekuatanmu: kamu bukan hanya paham teori, kamu pegang alatnya. Semua di sini berangkat dari kasus nyata (EZSVS: GB200/NVL72, link-flap MPO) lalu digeneralisasi jadi playbook yang bisa dipakai di project mana pun.

## Kenapa validasi adalah disiplin tersendiri

Fakta lapangan: installasi fisik selesai ≠ sistem jalan. Di proyek GPU fabric (Modul 06), satu cable cartridge LACC yang kurang rapat, atau satu MPO ferrule berdebu, cukup membuat 4 GPU tidak ikut training. Tugas site engineer di fase validasi adalah **membuktikan bahwa setiap link memenuhi standar sebelum dinyatakan selesai** — dan punya bukti terdokumentasi kalau nanti ada yang bertanya.

Prinsip besar yang membedakan orang lapangan yang baik:

1. **Validasi dilakukan berurutan: fisik dulu, logis kemudian.** Jangan pernah debug BGP saat kabel belum dipastikan bersih dan terpasang penuh.
2. **Setiap hasil diukur, tidak dikira.** "Kayaknya linknya oke" bukan validasi. Ada angka (dBm, insertion loss, counter) dan ada kriteria pass/fail.
3. **Setiap link punya jejak.** Serial number transceiver, port asal-tujuan, hasil test — tercatat. Ini yang kamu sudah kerjakan di Project Voltage (serial tracking, BAST).

## Bagian 1 — Playbook FIP-500 (inspeksi fiber end-face)

### Konsep: kenapa inspeksi lebih dulu daripada apa pun

Mayoritas masalah fiber di lapangan bukan kabel putus — tapi **kontaminasi end-face**: debu, minyak jari, residu epoksi, goresan. Partikel mikron-level di ferrule menyebabkan loss tinggi atau reflectance tinggi, dan pada MPO (12–16 fiber dalam satu ferrule), satu fiber kotor = satu lane mati = link down atau flap.

### Prosedur standar (logika IEC 61300-3-35)

1. **Identifikasi jenis konektor & tip**: duplex LC vs MPO/MTP. FIP-500 punya tip berbeda untuk MPO APC/UPC dan single-fiber. Zona pemeriksaan & kategori kontaminan mengikuti standar.
2. **Zona inspeksi**: core, cladding, adhesive/coating, ferrule contact — zona terluar (ferrule) lebih toleran terhadap debris dibanding core.
3. **Aksi sesuai temuan**:
   - Debris di zona kontak → bersihkan (one-click cleaner / lint-free + IPA), inspeksi ulang.
   - Goresan atau pit di core setelah cleaning → kabel dicurigai rusak, ganti/di-reterminasi.
4. **Golden rule: inspeksi kedua ujung.** Kabel yang bersih dicolok ke port yang kotor = tetap terkontaminasi. Port transceiver juga diinspeksi.
5. **Kriteria pass/fail**: alat memberi verdict otomatis (PASS/FAIL) berdasarkan jumlah & ukuran kontaminan per zona. Jangan menegosiasikan hasil FAIL — bersihkan dan ulang sampai PASS, atau ganti kabel.

### Di lapangan (EZSVS — USER-REPORTED)

Inspeksi MPO dilakukan sebelum pemasangan ke GPU/NVSwitch tray; temuan umum berupa debris di ferrule setelah kabel ditarik dari drum atau di-open dari packaging. Kabel MPO tidak boleh dibiarkan terbuka tanpa dust cap.

::: warning Kesalahan klasik
Mencolok kabel tanpa inspeksi "biar cepat", link mati, lalu mencari masalah di layer logis berjam-jam. Inspeksi 30 detik per ferrule menghemat jam-jam itu.
:::

## Bagian 2 — Playbook DOM (Digital Optical Monitoring)

### Konsep

DOM = kemampuan transceiver mengukur dan melaporkan **RX power, TX power, temperatur, tegangan** secara real-time, dibaca dari switch (per vendor: `show interface transceiver details` pada Cisco/Nexus, serupa di Arista/Cumulus).

### Cara baca angka (logika, bukan hafalan)

Optik itu loss. RX power yang sehat = cukup terang tapi tidak saturasi:

| Parameter | Pola kesehatan |
|---|---|
| TX power | Dekit nilai nominal transceiver (mis. -2 s/d +2 dBm tergantung kelas optik). TX rendah → masalah sisi transmit. |
| RX power | Harus di dalam range alarm modul (threshold hi/low warning/alarm tampil di output). Terlalu rendah → loss jalur besar (kotor/tekuk/jarak). Terlalu tinggi (mis. optik SR jalur sangat pendek tanpa attenuator) → saturasi. |
| Temperatur modul | Naik terus-menerus → sirkulasi/kipas tray bermasalah; modul panas = link tidak stabil. |

Angka nominal bervariasi per jenis optik (SR/LR/AOC/DAC) — **bandingkan selalu dengan threshold yang tertampil di output DOM, bukan dengan angka dari kepala**.

### Kapan tindak lanjut

- RX mendekati low-warning → cek end-face (Bagian 1), cek tekukan/adaptor, cek path length vs reach optik.
- RX fluktuasi besar dalam menit → kandidat kuat **link flap** (lihat Lab 01), biasanya kontaminasi atau konektor tidak duduk penuh.
- TX di luar range → tukar transceiver; TX tidak bisa "dibersihkan".

## Bagian 3 — Loopback & link test

### Loopback test

Isolasi satu sisi: pasang loopback plug di port, cek apakah interface UP dan counter jalan. Berguna untuk memisahkan: port vs kabel vs sisi lawan. Pola berpikirnya sama seperti di Lab 01 — kurangi variabel satu per satu.

### Link test saat acceptance

Pertanyaan acceptance: "bukti bahwa link ini layak?" Minimal:

1. Fisik: FIP-500 PASS kedua ujung, konektor terpasang penuh (click/torque sesuai jenis).
2. Elektrik/optik: DOM kedua sisi dalam range.
3. Logis: link UP stabil (tanpa flap dalam observasi), protocol adjacency (BGP/EVPN dari Modul 04–05) established.
4. Dokumen: hasil dicatat per-link dengan serial number dan ID port.

## Bagian 4 — Troubleshooting dua lapis (versi lengkap)

Versi kerja dari "aturan emas" di Modul 03. Alur berpikir, dari cepat ke dalam:

**Lapis fisik — benda-benda nyata (2–5 menit):**

1. LED port: hijau/amber/mati? Mati → fokus fisik.
2. Kabel terpasang penuh? MPO perlu rasa "duduk"; LACC/cartridge sesuai prosedur.
3. Transceiver terkunci / tipe mismatch (mis. DAC vs optik, vendor lock)?
4. DOM: RX/TX dalam range? (Bagian 2)
5. Inspeksi end-face, bersihkan, ulang. (Bagian 1)
6. Tukar kabel atau transceiver untuk isolasi.

**Lapis logis — protokol & konfigurasi (setelah fisik bersih):**

1. Interface admin UP? Error counter naik (CRC, symbol error)?
2. VLAN/VNI benar? MTU konsisten (penting untuk VXLAN/RoCE)?
3. BGP adjacency (Modul 04)? EVPN (Modul 05)?
4. Di GPU fabric: NVLink domain complete? (Modul 06 — GPU tidak ikut domain = cek cartridge/port NVSwitch)

::: tip Aturan pengalaman
Kalau fisik ada masalah yang bisa dilihat/ukur, masalah logis hampir selalu ilusi. Selesaikan fisik dulu — setengah "masalah network" selesai di lapis ini.
:::

## Bagian 5 — Dokumentasi validasi

Yang tidak terdokumentasi = tidak terjadi. Standar minimal per link:

- ID link / perangkat asal-tujuan + port
- Serial number kabel (bila tracked — di GB200: cartridge & LACC semua berserial) & transceiver
- Hasil FIP-500 (PASS), hasil DOM (angka), status akhir link
- Basis data: spreadsheet/register per rack — persis pola serial tracking & BAST yang sudah kamu jalankan di Project Voltage

## Feynman check — tes dirimu

1. Kenapa inspeksi end-face harus dilakukan **sebelum** troubleshooting layer logis? Jelaskan dengan kasus nyata dari EZSVS.
2. RX power rendah tapi TX power normal — daftar kemungkinan penyebab fisik dari ujung ke ujung.
3. Loopback test menunjukkan port A UP, kabel A–B terpasang, port B tetap down. Langkah isolasi berikutnya?
4. Batu uji: kenapa "link UP" saja bukan bukti validasi yang cukup untuk acceptance?

<details><summary>Kunci jawaban</summary>

1. Karena mayoritas masalah fiber adalah kontaminasi — lapis paling bawah dan paling murah diperbaiki. Di EZSVS, debris di MPO menyebabkan lane mati/link flap; kalau langsung debug routing, penyebabnya tidak akan pernah ketemu di konfigurasi.
2. End-face kotor di RX port atau TX port; ferrule tidak duduk penuh (tidak click); tekukan/macro-bend di jalur; adaptor/port bermasalah; kabel di atas spesifikasi loss atau melebihi reach optik; patch/splitter tambahan di path menambah loss.
3. Tukar kabel dulu (murah). Kalau masih down, loopback di sisi B untuk memastikan port B hidup sendiri; kalau port B gagal loopback sendiri, port/transceiver B dicurigai — bongkar dan uji terpisah. Satu variabel per langkah.
4. Karena UP hanyalah kondisi sesaat: link bisa UP lalu flap, UP dengan RX di tepi threshold, UP tapi adjacency protocol gagal, UP tapi loss saat beban penuh. Validasi = serangkaian bukti terukur + terdokumentasi, bukan satu lampu hijau.
</details>

## Terkait

- [Lab 01 — Link Flap](/labs/lab-01-link-flap): studi kasus nyata
- [Modul 03 — Data Hall](/modul/03-data-hall): rumus dua lapis (asal aturan ini)
- [Modul 06 — GPU Fabric](/modul/06-gpu-fabric): objek yang divalidasi di EZSVS
