---
title: EVPN/VXLAN — Overlay L2 di Atas Fabric L3
status: Selesai (dari RFC 7348/8365 + vendor design guidance, diajarkan ulang)
updated: 2026-12-08
---

# Modul 05 — EVPN/VXLAN

> Jawaban dari batu uji Modul 04: *"kalau semua spine-leaf pakai BGP L3, bagaimana server rack 1 merentangkan VLAN yang sama dengan rack 40?"*

## Masalahnya dulu — kenapa modul ini ada

Fabric modern (Modul 04) itu **full L3 ke semua titik**: leaf routing, tidak ada trunk VLAN antar rack. Keputusan ini bagus — broadcast domain kecil, failure terkontain, ECMP jalan penuh. Tapi muncul masalah lama yang tidak hilang:

- **Aplikasi butuh L2 sama.** Cluster database yang butuh heartbeat L2, VM yang di-vMotion antar rack, server yang subnet-nya dirancang satu segment.
- **Mobility.** Server dipindah rack, IP harus tetap sama — tapi di fabric L3 murni, subnet terikat lokasi rack.

Solusi lama (stretch VLAN lewat trunk L2 antar rack) menciptakan masalah baru: broadcast storm merentang fabric, spanning-tree mengunci bandwidth, loop satu rack merusak semua rack. Fabric L3 dan stretch L2 klasik saling memusnahkan.

Jawabannya: **jangan rentangkan kabelnya — rentangkan logikanya.** L2 dipindahkan sebagai **overlay** di atas fabric L3.

## VXLAN — pembungkusnya (data plane)

**VXLAN (RFC 7348)**: ambil frame Ethernet asli (L2), bungkus dalam **UDP paket** (port 4789), lalu kirim lewat fabric L3 biasa. Frame asli tidak tersentuh — dia jadi penumpang.

```
[ Frame L2 asli | VXLAN header (VNI) | UDP 4789 | IP luar (VTEP src→dst) | Ethernet fabric ]
```

- **VNI (VXLAN Network Identifier)**: 24-bit ID segmen overlay — VLAN yang bisa merentang rack. Analogi: VLAN 24-bit (16 juta segmen) vs VLAN 12-bit (4096).
- **Tunnel**: tidak dikonfigurasi per-tunnel seperti VPN lama. Tunnel VXLAN itu **ad-hoc**: leaf cukup tahu "VTEP tujuan untuk VNI ini", fabric L3 di bawahnya yang mengantar — routing biasa, ECMP biasa.

### VTEP — siapa yang bungkus/buka

**VXLAN Tunnel Endpoint** = entitas yang melakukan encapsulation/decapsulation. Di fabric DC standar, VTEP = **leaf switch** (bukan server) — server tetap bicara Ethernet biasa, tidak tahu VXLAN ada.

Yang perlu dipahami: **VTEP punya loopback IP sendiri** — ini identitasnya di overlay. Loopback ini diumumkan lewat BGP (Modul 04: leaf mengumumkan loopback VTEP). Dua VTEP yang "bertunel" sebenarnya cuma routing IP biasa antar loopback — tidak ada tunnel state di spine. Spine sama sekali tidak tahu VXLAN: dia cuma melihat paket UDP biasa. **Inilah keindahannya — fabric L3 tidak diubah sama sekali.**

## EVPN — control plane-nya

Pertanyaan yang tersisa: **bagaimana leaf tahu MAC server A ada di leaf rack 40?** Tanpa jawaban ini, VXLAN harus **flooding** frame unknown-unicast ke semua VTEP — broadcast storm kembali lewat pintu belakang.

**EVPN (RFC 8365)** = control plane untuk VXLAN, dibangun di atas **BGP** (MP-BGP, address family EVPN). Pola persis BGP Modul 04, tapi yang diumumkan bukan prefix IP — **MAC dan MAC-IP**:

1. Server A (MAC aa:bb, IP 10.5.0.10) bicara di VLAN 100 di rack 1.
2. Leaf1 melihat: "MAC aa:bb ada di VNI 100 milik saya" → mengumumkan via BGP EVPN: *"(VNI 100, MAC aa:bb) tinggal di VTEP leaf1 (loopback 10.255.0.1)"* — pesan tipe-2 (MAC/IP advertisement).
3. Leaf rack 40 menerima → sekarang tahu: traffic ke MAC aa:bb = bungkus VXLAN ke loopback leaf1. **Tidak perlu flooding.**
4. Server A pindah ke rack 40? Leaf40 mengumumkan MAC yang sama dari dirinya → update di semua leaf, **mobility jalan alami**.

Analogi Modul 04 tepat dipakai ulang: **ARP yang dulu broadcast, sekarang jadi route yang diumumkan**. EVPN mengubah L2 dari protokol "tembak dan lihat siapa jawab" menjadi protokol "daftar hadir yang diumumkan" — karakternya seperti routing, lengkap dengan withdraw saat host mati/pindah.

### BGP-nya sama dengan Modul 04

EVPN berjalan di session BGP yang sama (atau parallel) dengan underlay:

- Leaf ⇄ spine tetap eBGP per-link; EVPN dibawa sebagai **address family tambahan** (`advertise-all-vni` di konfigurasi FRR/Cumulus).
- Yang dilihat di `show bgp summary` sama seperti Modul 04 — session harus Estab, tambah angka prefix EVPN.

## Peta lengkap — dua lapis dalam satu fabric

| Lapis | Isi | Protokol | Modul |
|---|---|---|---|
| Underlay | Reachability antar VTEP (loopback) | eBGP / routing L3 | 04 |
| Overlay | MAC/IP host, VNI, tunnel | VXLAN + BGP EVPN | **ini** |

**Underlay mencapai overlay** — kalau BGP underlay down, tunnel semua VNI mati meskipun konfigurasi EVPN sempurna. Urutan troubleshooting Modul 07 tetap berlaku, ditambah satu tingkat: fisik → underlay → overlay.

## Kapan dipakai vs kapan tidak

**Dipakai saat:**
- L2 harus merentang rack/POD (VM mobility, cluster heartbeat, subnet bersama)
- Multi-tenant: tiap tenant VNI sendiri, isolasi alami
- Fabric ingin tetap L3 penuh di bawah (control-plane-driven, tanpa flooding)

**Tidak perlu saat:**
- Segmen L2 lokal per rack saja — VLAN biasa cukup
- **Fabric compute GPU (ZanKore, Modul 03/06)**: traffic back-end GPU ke CX7 adalah **routed L3** ke fabric Ethernet — RDMA/RoCE v2 jalan di atas IP routing, tidak butuh overlay L2 antar rack. Ini alasan desain referensi back-end fabric GPU itu murni L3 (BGP + RoCE), sementara front-end/storage (BF3) bisa pakai EVPN bila kebutuhan tenant mengharuskan.

::: warning Untuk pembahasan kerjamu
Kalau ada yang bilang "fabric GPU kita pakai EVPN untuk traffic GPU" — tanyakan: traffic GPU (RoCE) memang butuh lossless L2? Desain referensi NVIDIA: back-end = routed L3 + PFC/ECN di hop hop. EVPN di sisi front-end untuk storage/management = wajar. Bedakan dulu network mana yang dibicarakan.
:::

## Feynman check — tes dirimu

1. Spine tidak mengerti VXLAN — jadi siapa yang membungkus dan membuka frame, dan bagaimana dia tahu ke mana mengirim?
2. Tanpa EVPN, apa cacat VXLAN murni? Kaitkan dengan masalah yang dulu membuat stretch VLAN dicoret.
3. Server pindah rack tanpa ganti IP — jelaskan alur kejadian di layer leaf dan BGP.
4. Batu uji: fabric GPU back-end di desain referensi tidak pakai EVPN — kenapa, padahal front-end bisa saja pakai?

<details><summary>Kunci jawaban</summary>

1. VTEP di leaf. Dia tahu tujuan lewat BGP EVPN: MAC tujuan diumumkan terikat ke loopback VTEP asal; frame dibungkus VXLAN ke loopback itu, dan diantar oleh routing L3 biasa (underlay BGP Modul 04).
2. Tanpa control plane, unknown-unicast harus diflood ke semua VTEP — broadcast merentang fabric, persis masalah stretch VLAN lama, hanya berpindah media. EVPN mengganti flooding dengan pengumuman eksplisit.
3. Leaf rack baru belajar MAC dari server, mengumumkan via BGP EVPN dengan dirinya sebagai VTEP; semua leaf mengganti pemetaan MAC→VTEP (update, biasanya dengan incremental sync); traffic ke IP itu sekarang dibungkus ke loopback leaf baru. Untuk sesi TCP yang sedang berjalan, ada migrasi — tapi alamat tidak berubah.
4. Karena traffic GPU back-end itu routed L3 (RoCE v2 di atas IP) — tidak ada kebutuhan L2 merentang rack, jadi overlay tidak menambah apa-apa; yang kritis di sana adalah lossless (PFC/ECN) dan konvergensi, bukan L2 stretch. Front-end menyajikan layanan tenant/storage yang bisa butuh L2 sama — di situ EVPN relevan. Teknologi dipilih oleh kebutuhan traffic, bukan fashion.
</details>

## Terkait

- [Modul 04 — BGP](/modul/04-bgp): underlay yang membawa tunnel ini
- [Modul 03 — Data Hall](/modul/03-data-hall): topologi yang diisi overlay
- [Modul 06 — GPU Fabric](/modul/06-gpu-fabric): kenapa back-end GPU tidak butuh overlay
- [Modul 07 — Ops & Validasi](/modul/07-ops-validasi): urutan fisik → underlay → overlay
