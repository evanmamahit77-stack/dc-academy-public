---
title: Data Hall
status: Selesai
updated: 2026-12-08
---

# Modul 03 — Data Hall: Border, Spine, Leaf, GPU

> Hierarki jalan raya di dalam gedung — dan aturan emas: **kabel kuning menyala ≠ connectivity**.

## Empat tokoh

| Tokoh | Peran dalam satu kalimat | Analogi |
|---|---|---|
| **Border** | Satu-satunya pintu keluar-masuk cluster ke dunia luar; di sini BGP bicara dengan carrier (ASN) | Pos bea cukai / gerbang tol |
| **Spine** | Pusat lalu lintas antar rack — tidak menyentuh server, tidak ke internet | Jalan lingkar / tol dalam kota |
| **Leaf** | Switch top-of-rack; semua server hanya bicara ke leaf-nya | Jalan komplek |
| **GPU node** | Pemilik rumah — traffic awal dan berakhir di sini | Rumah |

## Diagram interaktif

Diagram lengkap alur traffic (north-south orange, east-west biru, fabric ungu) — buka di tab baru atau lihat versi statis di bawah:

<iframe src="/diagram/datahall.html" style="width:100%;height:900px;border:1px solid #30363d;border-radius:8px"></iframe>

## Tiga aturan emas

1. Server **tidak pernah** bicara langsung ke spine/border — hanya ke leaf-nya.
2. Leaf **tidak pernah** terhubung langsung ke leaf lain. Antarrack wajib naik ke spine: **leaf → spine → leaf = 3 hop yang selalu sama**.
3. Spine tidak punya kabel ke internet. **Hanya border yang tahu internet ada.**

Kenapa 3 hop tetap penting: latency fabric bisa diprediksi ke mana pun, dan bandwidth east-west merata (ECMP — [Modul 06](/modul/06-gpu-fabric)).

Kenapa dua spine: redundansi — persis dua feeder di panel listrik. Spine 1 mati, semua leaf masih punya path lewat Spine 2.

## North-South vs East-West

- **North-south** = masuk/keluar cluster: Internet → Carrier → MMR → Border → Spine → Leaf → GPU
- **East-west** = antar server di dalam cluster: GPU A → Leaf 1 → Spine → Leaf 3 → GPU C
- GPU se-rack: cukup leaf, 1 hop, tidak naik spine

Cluster AI modern: **90%+ traffic east-west** — inilah alasan historis DC meninggalkan desain 3-tier (access→aggregation→core) dan pindah ke spine-leaf.

::: tip NVLink — dunia terpisah
Dalam satu rack NVL72, GPU↔GPU terhubung **NVLink/NVSwitch** — bukan Ethernet, tidak lewat leaf/spine. Scale-up (dalam rack) vs scale-out (antar rack, lewat fabric). Dua dunia berbeda, sering tertukar di meeting. Detail di [Modul 06](/modul/06-gpu-fabric).
:::

## Connectivity = dua lapis

<iframe src="/diagram/connectivity-layers.html" style="width:100%;height:900px;border:1px solid #30363d;border-radius:8px"></iframe>

### Lapis fisik — "kabelnya lewat mana?"

```
Carrier → MMR → ADC/Floor Dist → Border → Spine → Leaf → GPU
```

Setiap panah = satu kabel yang bisa disentuh, diinspeksi, dan salah pasang:

1. **Carrier → MMR:** fiber karier masuk patch panel MMR
2. **MMR → ADC:** cross-connect yang dibeli dari operator DC
3. **ADC → Border:** sinyal luar masuk equipment ZanKore
4. **Border → Spine → Leaf:** fiber inter-rack (tray riser, banyak MPO-12)
5. **Leaf → GPU:** dalam rack — DAC (tembaga) atau AOC, jarak meter

Di lapis ini "connectivity" = port up, RX/TX power di range, end-face bersih, kabel masuk port yang benar.

### Lapis logis — "apa yang dikatakan perangkat?"

1. **Border ↔ Carrier:** eBGP ("lewat saya Anda reach internet / subnet ZanKore")
2. **Spine ↔ Leaf:** BGP internal fabric — tiap leaf mengumumkan subnet rack-nya
3. **Leaf → server:** ARP/MAC lookup terakhir
4. **Server ↔ server (training):** RDMA/RoCE — [Modul 06](/modul/06-gpu-fabric)

Di lapis ini "connectivity" = BGP session established, route terlihat, ping/traceroute berhasil.

## Rumus penuntun

::: warning Aturan emas
**Kabel kuning menyala ≠ connectivity. Connectivity = fisik hidup DAN logis hidup.**
:::

| Gejala | Lapis fisik | Lapis logis |
|---|---|---|
| Fiber menyala, link down | RX power di luar range / end-face kotor / transceiver mismatch | — |
| Link up, tidak reach internet | — | BGP ke carrier belum established |
| Bisa antar-rack, tidak bisa ke internet | Border OK | Border problem |
| Tidak bisa antar-rack | fiber inter-rack | BGP fabric problem |

Troubleshooting profesional = dua pertanyaan berurutan: **(1) fisik hidup? (2) logis hidup?** Kerjakan urut, jangan campur.

::: tip Bahasa meeting
"Connectivity" berarti hal berbeda per konteks: *inter-DC connectivity* (DWDM/cross-connect antar gedung), *cluster connectivity* (fabric spine-leaf), *tenant connectivity* (tenant → service). Pertanyaan "connectivity yang mana, dari mana ke mana?" sudah terdengar senior.
:::

## Latihan (jawab sebelum buka kunci)

1. Fiber antar rack menyala kuat, tapi GPU rack 3 tidak bisa reach GPU rack 5 — sebutkan kemungkinan penyebab lapis fisik, lalu lapis logis.
2. Paket dari internet menuju GPU rack 3: sebutkan semua kabel dan semua "percakapan" yang dilewati, berurutan.

<details><summary>Kunci jawaban</summary>

1. Fisik: RX power margin, MPO tidak duduk penuh, polarity, transceiver mismatch. Logis: BGP fabric — leaf 3 atau leaf 5 tidak mengumumkan subnet, atau route hilang di spine.
2. Kabel: fiber karier → MMR → cross-connect → ADC → fiber ke rack border → inter-rack fiber → rack 3 → DAC ke GPU. Percakapan: eBGP border↔carrier (sudah established), BGP fabric (peta subnet), ARP/MAC leaf 3 → GPU.
</details>

## Terkait

- [Modul 02 — Interkoneksi DC](/modul/02-interkoneksi-dc): bagaimana kabel sampai ke rack
- [Modul 04 — BGP](/modul/04-bgp): otak di lapis logis
- [Lab 01 — Link Flap](/labs/lab-01-link-flap): studi kasus nyata
