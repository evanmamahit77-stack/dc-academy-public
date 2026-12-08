---
title: Fondasi Fiber & Optik
status: Selesai
updated: 2026-12-08
---

# Modul 01 — Fondasi Fiber & Optik

> Atom dari semua konektivitas: cahaya berkedip di dalam kaca tipis seukuran rambut. Nyala = 1, mati = 0.

## Fiber Optik

Satu fiber = satu jalur cahaya. Data dikodekan nyala/mati. Tiga karakteristik yang menentukan segalanya:

| Karakteristik | Arti | Konsekuensi lapangan |
|---|---|---|
| **Attenuation** (redaman) | cahaya melemah sepanjang kabel (dB/km) | menentukan jarak maksimum per transceiver |
| **Jenis fiber** | MMF (multimode, oranye/aqua) vs SMF (singlemode, kuning) | tidak bisa dicampur; transceiver harus cocok |
| **Kebersihan end-face** | debu mikro di ujung konektor | **penyebab gangguan fisik #1 di DC** |

::: tip Analogi listrik
Fiber itu kabel listrik versi cahaya: redaman = drop tegangan, end-face kotor = terminal berkarat. Insting checklist-mu di panel listrik berlaku persis di fiber.
:::

## Transceiver

Modul optik di ujung perangkat. Menentukan speed, jarak, dan jenis fiber.

Contoh penamaan yang akan sering kamu lihat:

| Kode | Arti |
|---|---|
| QSFP-DD 400G **DR4** | 400G, jarak 500 m, MMF, konektor MPO (4 lane) |
| QSFP-DD 400G **FR4** | 400G, jarak 2 km, SMF, duplex |
| **DOM** | Digital Diagnostics Monitoring — bacaan RX/TX power & temperatur dari modul |

**DOM adalah alat verifikasi pertama** sebelum menyalahkan kabel:

- RX power ≈ −40 dBm → fiber putus atau kotor (sinyal tidak sampai)
- RX power terlalu tinggi → overload; pakai attenuator
- RX/TX di range tapi link flap → curiga kebineran/protocol, bukan optik

## MPO/MTP

Konektor fiber multi-core (8/12/16 core) dalam satu cassette — standar kabel inter-rack di DC.

- Satu **MPO-12** membawa 4× duplex 100G/400G
- **Polarity (A/B/C)** menentukan mapping TX↔RX — salah polarity = link mati walau semua port menyala
- Struktur kabel DC: **MMR → ADC → rack** memakai trunk MPO
- Inspeksi MPO dengan FIP-500 butuh tip khusus (bukan tip duplex biasa)

## Checklist lapangan (urutan standar)

1. Inspeksi end-face dengan FIP-500 — bersihkan/re-clean bila kontaminasi
2. Baca DOM kedua ujung — RX power masuk range?
3. Cek jenis transceiver & fiber match (SMF vs MMF, jarak)
4. Reseat kabel/MPO — tidak duduk penuh = flap
5. Baru lalu ke lapis logis (lihat [Modul 03](/modul/03-data-hall))

## Terkait

- [Modul 02 — Interkoneksi DC](/modul/02-interkoneksi-dc): fiber jarak jauh menjadi DWDM lambda
- [Modul 07 — Ops & Validasi](/modul/07-ops-validasi): playbook FIP-500 & DOM lengkap
