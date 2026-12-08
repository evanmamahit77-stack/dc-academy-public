---
title: Progress
updated: 2026-12-08
---

# Progress Roadmap

Target: **paham interkoneksi DC sampai bisa kontribusi nyata di diskusi connectivity — akhir Desember 2026.**

## Fase 0 — Fondasi ✅
- [x] Fiber, transceiver, MPO, DOM ([Modul 01](/modul/01-fondasi-fiber))
- [x] DWDM, MMR, ADC, ASN, OSS ([Modul 02](/modul/02-interkoneksi-dc))
- [x] North-south vs east-west ([Modul 03](/modul/03-data-hall))

## Fase 1 — Data Hall & Connectivity ✅
- [x] Border/spine/leaf/GPU + aturan emas ([Modul 03](/modul/03-data-hall))
- [x] Dua lapis connectivity (fisik vs logis) + troubleshooting dua langkah
- [ ] VLAN/subnet ringkas *(masuk Sesi 4 pembuka)*

## Fase 2 — Routing ⏳ (sedang)
- [ ] [BGP](/modul/04-bgp): neighbor, eBGP vs iBGP, advertisement (Sesi 4 — next)
- [ ] `show bgp summary` & membaca route table

## Fase 3 — Overlay & GPU Fabric
- [ ] [EVPN/VXLAN](/modul/05-evpn-vxlan)
- [ ] [RDMA/RoCE](/modul/06-gpu-fabric), NVLink vs fabric

## Fase 4 — Aplikasi
- [ ] Gambar topologi interkoneksi DC sendiri (end-to-end)
- [ ] Lab Containerlab: spine-leaf BGP kecil di MacBook

## Feynman check (bukti paham)
- [ ] "Interkoneksi ke DC sebelah masuk north-south atau east-west?"
- [ ] Kenapa DC modern ganti big-core ke banyak spine kecil?
- [ ] MMR milik siapa, tanggung jawab karier berakhir di mana?
- [ ] Batu uji: bagaimana VLAN merentang antar rack di fabric L3? *(terjawab setelah Modul 05)*

---
*Di-update setiap sesi belajar. Sumber kebenaran detail: EVAN-OS/02_ENGINEERING/learning_roadmap.md*
