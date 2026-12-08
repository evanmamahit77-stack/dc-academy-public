---
title: GPU Fabric — GB200 NVL72
status: Selesai (dari NVIDIA design guidance, NDA — diajarkan ulang)
updated: 2026-12-08
---

# Modul 06 — GPU Fabric: GB200 NVL & NVLink

> Materi diolah ulang dari NVIDIA design guidance (GB200 NVL Technical Overview, internal/NDA). Tidak ada salinan verbatim — ini catatan belajar dengan angka-angka teknis yang relevan untuk kerjaanmu di ZanKore. PDF asli tetap di Drive-mu untuk detail.

## GB200 NVL adalah apa, secara satu kalimat

**Rack-scale GPU solution**: bukan "beberapa server di rak" — satu rak (atau dua) yang secara logis adalah SATU komputer raksasa dengan 36–72 GPU yang tersambung via NVLink sebagai satu domain (disebut **NVL domain / L1 domain**).

Bandingkan dengan Modul 03: di sana server-rack terhubung lewat fabric Ethernet (spine-leaf). Di sini, **dalam satu NVL domain, GPU-GPU tidak lewat Ethernet sama sekali** — lewat NVLink. Dua dunia yang kita bedah terpisah:

| | Scale-up (dalam domain) | Scale-out (antar domain/cluster) |
|---|---|---|
| Media | NVLink (tembaga pasif, backplane) | Ethernet (CX7, Spectrum-X) / InfiniBand |
| Switch | NVSwitch (dalam rack) | Leaf/spine + border |
| Traffic | GPU↔GPU training sync | I/O, storage, client, antar node |
| Modul | **ini** | [Modul 03](/modul/03-data-hall), [Modul 04](/modul/04-bgp) |

## Dua konfigurasi yang akan kamu temui

### NVL36 (single rack) — 36 GPU

- 9× compute tray 2RU (masing-masing 2 board × 2 GPU = 4 GPU) → 5 tray di referensi awal, sisa RU diisi switch
- 9× **NVL36 NVLink Switch tray** 1RU
- Satu L1 domain: 36 GPU × 18 port NVLink masing-masing → 18 NVSwitch

### NVL72 (single rack) — 72 GPU

- 18× compute tray 1RU (4 GPU per tray)
- 9× **NVL72 NVLink Switch tray** — "non-scalable" (semua port menghadap backplane, tidak ada OSFP ke luar)
- Satu L1 domain penuh: 72 GPU → 18 NVSwitch
- Hybrid cooling: CPU, GPU, CX7, NVSwitch = liquid cooled; sisanya air

### NVL72 dual-rack (2×36) — konfigurasi TTM lama

- Dua rack NVL36 yang dihubungkan **cross-rack** pakai **LACC** (Linear Active Copper Cable): 162 kabel OSFP antar rack
- Dua L1 domain digabung back-to-back → tetap 72 GPU dalam satu domain NVLink

::: tip Kenapa ini penting untuk kerjaanmu
Saat commissioning/installasi NVL72 dual-rack, 162 cross-rack LACC adalah pekerjaan kabel fisik besar — dan tiap kabel adalah titik gagal potensial. Rack NVL72 single-rack tidak punya kabel cross-rack sama sekali (semua di backplane) — itu alasan konfigurasi ini jadi preferensi banyak DC.
:::

## Compute Tray — isi di dalamnya (Bianca board)

Satu compute tray = 2× **Bianca compute board**. Satu Bianca = **1 Grace CPU + 2 Blackwell GPU** (rasio 1CPU:2GPU).

Angka daya per komponen (penting untuk MEP):

| Komponen | Daya |
|---|---|
| Grace CPU | ~100 W nominal (max 300 W, meminjam dari GPU) |
| Blackwell GPU | 2 × 1200 W max |
| **CPU+GPU per board** | **~2500 W** |
| Per tray (2 board) | **~5 kW** — sebelum switch, fan, drive |

Tabel jaringan di dalam tray (dari topologi PCIe):

- **4× CX7 400G** — back-end network (scale-out, ke fabric compute) — liquid cooled
- **2× BF3** — front-end network (north-south, storage/management) — terhubung ke ToR switch
- **Up to 8× E1.S NVMe** — storage lokal, ter-attach ke BF3
- **HMC module** di board primer (management)
- BMC — out-of-band management (via MCTP over USB ke Grace, Redfish VNIC)

::: tip Analogi dengan modul lalu
CX7 = NIC untuk east-west antar rack (ke leaf compute). BF3 = NIC untuk north-south (ke ToR/ToR switch di rack). Topologi rack NVL72 referensi: 2–3 ToR switch (3 saat development, 2 untuk produksi).
:::

## NVLink Switch Tray — "spine-nya dalam rack"

Kalau di Modul 03 spine meneruskan antar leaf, di dalam rack peran itu diambil NVSwitch:

- NVL36 switch tray: 2 NVSwitch ASIC — separuh port ke backplane (GPU), separuh ke OSFP (untuk cross-rack di konfigurasi dual-rack)
- NVL72 switch tray: 2 NVSwitch ASIC, **semua** port ke backplane
- **Cable cartridge** — modul kabel NVLink pasif yang independently serviceable (bisa ditaroh-dicabut satuan tanpa bongkar rack) — ini yang kamu pegang di lapangan saat validation

## Partner ecosystem — siapa buat apa (Group A–D)

Struktur rantai pasok yang penting kamu pahami saat berkoordinasi dengan vendor:

| Group | Apa | Contoh | Siapa tanggung jawab |
|---|---|---|---|
| **A** | NVIDIA direct products | Bianca board, NVSwitch tray, HMC, kabel cross-rack, CX7/BF3 | NVIDIA jual siap + specs |
| **B** | NVIDIA reference designs | MGX rack design, compute tray design, PDB, riser, OSFP board | NVIDIA kasih desain, partner pakai/modifikasi |
| **C** | Third-party components | Rack (Rittal/LiteOn), bus bar 1400A (Amphenol/TE), power shelf 33kW (Delta/LiteOn), manifold (Cooler Master), cold plate | NVIDIA kasih requirement; partner sourcing |
| **D** | ODM integration | integrasi tray & rack | System partner (validasi & integrasi penuh) |

::: tip Konteks kerjamu
ZanKore/Aivres/BDx/Titanicom yang kamu koordinasi adalah "system partner" di tabel ini — L10/L11 integration, instalasi tray, kabel, validasi. Itu sebabnya kamu bertemu banyak pihak dengan scope berbeda: siapa buat apa sudah didefinisikan di sini.
:::

## Rack infrastructure — angka yang perlu hafal

| Item | Nilai | Catatan |
|---|---|---|
| Rack | MGX, 48 RU, 600×2236×1068 mm | bus bar tengah, manifold belakang kiri-kanan |
| Bus bar | **1400 A** single zone | distribusi DC dalam rack |
| Power shelf | 1RU, **33 kW** (6 × 5.5 kW PSU) | input 200–277 VAC, full power butuh 240–277 VAC |
| Whip | 1× 60 A IEC60309 per shelf, 1.5–3.5 m | |
| Redundansi | NVL72: **6× power shelf**, N feed; NVL36: 4× | current sharing antar shelf tanpa batas jumlah |
| Manifold liquid | up to **100 LPM / ~67 kW** | rear blindmate UQD04 |
| CDU | Liquid-to-liquid preferred; L2A butuh 35°C ambient | L2L menjaga independen dari ambient |
| Cooling di board | cold plate per board (1CPU+2GPU), tray-level internal manifold | |

::: warning Cross-check ke listrik (kekuatanmu!)
Per rack NVL72: 18 tray × ~5 kW + switch + overhead ≈ **>100 kW per rack**. Dengan 6 power shelf × 33 kW = 198 kW kapasitas terpasang (N feed, bukan 2N di level shelf). Angka ini yang menjelaskan kenapa DC untuk GB200 butuh distribusi daya 10× rapat DC klasik — dan kenapa bus bar 1400 A dipilih. Sambungkan ke [Modul 02](/modul/02-interkoneksi-dc): ini alasan arsitektur MEP DC AI berbeda total.
:::

## Feynman check — tes dirimu

1. Kenapa NVL72 single-rack tidak punya OSFP di NVSwitch tray-nya, padahal NVL36 punya?
2. Bedanya CX7 dan BF3 di compute tray — masing-masing melayani traffic arah mana?
3. Jika satu power shelf mati di rack NVL72 produksi, apakah rack tetap hidup? Hitung kapasitas yang tersisa.
4. Batu uji: mengapa cross-rack NVLink (dual-rack) pakai kabel tembaga aktif (LACC), bukan fiber/Ethernet?

<details><summary>Kunci jawaban</summary>

1. Karena NVL72 single-rack menutup domain 72 GPU sepenuhnya di dalam rack — semua port NVSwitch menghadap backplane, tidak ada yang perlu keluar rack. NVL36 menyisakan separuh port untuk OSFP yang dipakai menambah domain ke-36 (dual-rack).
2. CX7 = back-end (scale-out antar rack, ke fabric compute Ethernet). BF3 = front-end (north-south: storage, management, client). Ingat: CX7 liquid cooled, BF3 di IO bay.
3. Ya — 6 shelf menyuplai ~100+ kW beban; kapasitas 6×33=198 kW. Satu shelf mati → 5×33=165 kW, masih > beban. Tapi ini N feed, bukan 2N — jalur input tunggal tetap risiko.
4. Karena domain NVLink butuh bandwidth dan latency yang setara dalam-rack — fiber/optik menambah latency dan kompleksitas; kabel tembaga aktif jarak antar-rack (beberapa meter) masih cukup. Ethernet punya karakter yang tidak cocok untuk sync training yang sangat rapat.
</details>

## Terkait

- [Modul 03 — Data Hall](/modul/03-data-hall): scale-out fabric di luar rack
- [Modul 05 — EVPN/VXLAN](/modul/05-evpn-vxlan): overlay fabric antar rack
- Modul 08/09 (MEP Power & Liquid Cooling) — berikutnya, dari DCE reference designs
