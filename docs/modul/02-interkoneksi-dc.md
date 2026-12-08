---
title: Interkoneksi DC
status: Selesai
updated: 2026-12-08
---

# Modul 02 — Interkoneksi Data Center

> Dari fiber mentah sampai "sirkuit sewaan": DWDM, MMR, ASN, dan OSS — empat istilah, empat lapisan berbeda.

## DWDM (Dense Wavelength Division Multiplexing)

Satu fiber bisa membawa **banyak warna cahaya sekaligus**. Cahaya putih = campuran merah-hijau-biru, dan prisma bisa memisahnya lagi.

```
        ┌──► warna merah    = stream data #1
laser ──┼──► warna hijau    = stream data #2
        └──► warna biru     = stream data #3
        ▼ prisma menggabungkan ▼
        ══════ satu fiber ══════►
        ▼ prisma di ujung memisahkan ▼
        ┌──► merah  → penerima 1
        └─► hijau   → penerima 2 ...
```

- **"Dense"** = padat: puluhan sampai ratusan warna (channel λ) dalam SATU fiber
- 40 warna × 400 Gbps = **16 Tbps lewat kabel seukuran rambut**
- Ujung-ujungnya ada kotak hardware = **DWDM mux/demux** ("prisma")

**Kapan dipakai:** jarak antar-DC jauh dan tidak mampu sewa banyak kabel → sewa 1 kabel, beli 40 warna. Per warna = sewa "satu jalur", disebut **lambda (λ)** atau **wave service**.

::: tip Bahasa BOQ
"1 × 100G lambda Jakarta–Karawang" = sewa satu warna dari sistem DWDM karier — **bukan** kabel baru.
:::

## MMR (Meet-Me Room)

Nama bahasa awamnya sudah sempurna: **ruangan bertemu**. Ruangan netral di DC tempat SEMUA pihak membawa kabelnya dan bersalaman lewat **cross-connect** (kabel pendek antar panel).

| Pihak | Punya apa | Tanggung jawab berakhir di |
|---|---|---|
| Karier | fiber sampai MMR | **MMR** |
| Operator DC | ruangan, patch panel, cross-connect | kabel MMR → rack tenant |
| Tenant (ZanKore) | equipment di rack | port switch sendiri |

Cross-connect dibayar **per kabel per bulan** ke operator DC.

::: tip Analogi listrik
MMR = GBT panel utama di gardu. PLN bawa jaringan sampai GBT, kamu bawa panel sampai AMLDT — di antaranya titik serah dengan meter dan proteksi.
:::

## ADC / Floor Distributor

Panel distribusi di lantai data hall, perantara MMR ke banyak rack. Kenapa perlu? Supaya MMR tidak penuh kabel panjang: sekali turun dari MMR ke ADC, lalu didistribusikan lokal per lantai/area.

## ASN (Autonomous System Number)

**Nomor KTP negara** di dunia internet. Tiap organisasi yang mengelola jaringannya sendiri punya satu (Google = 15169, Indosat punya sendiri). Unik global, dikeluarkan IANA.

Kenapa perlu? Routing antar organisasi tidak bisa percaya buta:

- **Di dalam "negara"**: atur sendiri (protokol internal / IGP)
- **Antar "negara"**: bicara lewat **BGP**, lawan bicara diidentifikasi lewat ASN
- eBGP = antar ASN (beda negara); iBGP = dalam satu ASN

```
┌── Negara A (ASN 65001) ──┐      ┌── Negara B (ASN 65002) ──┐
│   jalan internal sendiri │      │   jalan internal sendiri │
└──────────┬───────────────┘      └───────────▲──────────────┘
           │  pos bea cukai = BGP session     │
           └──► "lewat saya Anda reach X" ════╝
```

## OSS (Operations Support System)

Bukan hardware, bukan protokol — **perangkat lunak operasional** di belakang layar: inventaris sirkuit, provisioning, monitoring alarm, tiket gangguan. Saudaranya **BSS** = sisi komersial (penagihan, order).

Grafana/Zabbix/PRTG yang kamu pegang di Timika = mini-OSS infrastruktur sendiri.

::: warning Jebakan lapangan
Karier bilang *"masih provisioning di OSS kami"* = kabel fisik sudah terpasang, tapi belum dinyalakan/didaftarkan di sistem → link mati walau fiber menyala. Selalu pisahkan **fisik terpasang** dari **logis provisioned**.
:::

## Peta satu layar

```
   Internet dunia
        │
 ═══ DWDM ═══  (40 warna dalam 1 fiber, jarak jauh)
        │      antar organisasi → BGP, dibedakan lewat ASN
        ▼
     ┌─ MMR ─┐   semua pihak bawa kabel ke sini
     └───┬───┘   bersambung lewat cross-connect
         ▼
     ADC → rack ZanKore  (Modul 03)
         │
         ▼
     semua status sirkuit/alarm dikelola di OSS
```

## Urutan pemesanan yang logis (latihan terjawab)

1. **Fiber/wave ke MMR** — dulu mediumnya (DWDM/karier)
2. **Cross-connect** dari MMR ke rack — fisik baru bisa sampai
3. **ASN & BGP** — logis, dinyalakan setelah fisik siap

## Latihan mandiri

1. FIP-500 menemukan end-face kotor di patch panel — panel itu kemungkinan di ruangan mana, milik siapa?
2. Karier menawarkan "1 × 100G lambda" — secara fisik mereka menjual apa?
3. Link fiber menyala tapi tidak bisa reach internet — lapisan mana yang bermasalah, dan istilah apa yang relevan?

<details><summary>Kunci jawaban</summary>

1. MMR / patch panel di data hall — milik operator DC (kabel cross-connect), bukan milik karier.
2. Satu wavelength (warna cahaya) di sistem DWDM karier, dikirim lewat fiber yang sama dengan pelanggan lain.
3. Lapis logis — fisik hidup; kemungkinan BGP/route belum established. Lihat [Modul 03](/modul/03-data-hall).
</details>

## Terkait

- [Modul 01 — Fondasi Fiber](/modul/01-fondasi-fiber)
- [Modul 03 — Data Hall](/modul/03-data-hall): ke mana kabel pergi setelah ADC
