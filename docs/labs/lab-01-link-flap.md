---
title: Lab 01 — Link Flap
status: Selesai
updated: 2026-12-08
tags: [troubleshooting, fisik, MPO, NVL72]
---

# Lab 01 — Link Flap di Rack NVL72

> Studi kasus dari lapangan (EZSVS, anonymized). P1–P4 incident process, koordinasi vendor.

## Gejala

- Link port GPU server naik-turun berulang (flap) dalam interval tidak beraturan
- Terjadi di beberapa port sekaligus di satu rack — tidak menyebar ke rack lain
- Monitoring (PRTG/Grafana) menangkap event flap; vendor switch & server saling menunjuk

## Hipotesis (urut kemungkinan)

1. End-face fiber kontaminasi — penyebab fisik #1
2. MPO tidak duduk penuh di cassette/port
3. RX power margin tipis — di atas threshold tapi dekat batas bawah
4. Transceiver defective (satu sisi)
5. Polarity salah (biasanya mati total, bukan flap — tapi perlu dicegah)

## Verifikasi fisik

| Langkah | Alat | Hasil yang dicari |
|---|---|---|
| Inspeksi end-face | EXFO FIP-500 (tip MPO) | kontaminasi/debris/scratch |
| Baca DOM kedua ujung | CLI switch / BMC | RX power: band normal vs -40 dBm vs marginal |
| Reseat MPO | tangan + cleaned connector | apakah flap berhenti |
| Swap test | transceiver cadangan | flap ikut modul atau ikut port? |

## Verifikasi logis

- Apakah link yang "up" berpaket normal? (ping/iperf singkat)
- Error counter di port: CRC, symbol error — naik saat flap?

## Pelajaran

1. **Flap multi-port satu rack = curiga ke medium bersama** (trunk MPO, cassette), bukan per-kabel.
2. **DOM dulu sebelum swap hardware** — 5 detik baca angka, hemat 30 menit bongkar.
3. FIP-500 image sebelum/sesudah cleaning = bukti untuk vendor, tidak perlu debat.
4. Rumus dua lapis berlaku: fisik dulu (karena paling sering dan paling murah diperbaiki), baru logis.

## Check pemahaman

- [ ] Bisa jelaskan kenapa flap ≠ mati total (sinyal margin vs hilang)
- [ ] Baca DOM dan tafsirkan angkanya tanpa contekan
- [ ] Tahu kapan eskalasi ke vendor dan bukti apa yang dibawa
