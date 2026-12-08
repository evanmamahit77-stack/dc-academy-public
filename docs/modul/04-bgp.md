---
title: BGP — Control Plane Fabric
status: Selesai (dari Cisco/Juniper/Arista design guidance, diajarkan ulang)
updated: 2026-12-08
---

# Modul 04 — BGP

> Control plane fabric DC modern. Fondasinya: ASN (Modul 02), lalu eBGP, lalu fabric spine-leaf (Modul 03). Modul ini menjawab: bagaimana peta jaringan terbentuk di dalam data hall, dan kenapa pakai BGP bukan OSPF.

## BGP dalam satu kalimat

**Protokol routing yang saling bertukar peta antar "negara" (Autonomous System)** — bukan menghitung jalur tercepat secara matematis seperti OSPF, tapi **mengumumkan "di AS saya ada prefix ini"** dan tetangga memutuskan mau percaya/tidak lewat policy. BGP = routing berbasis **kebijakan dan reputasi**, OSPF = routing berbasis **biaya link**.

Analogi listrik kamu (Modul 02): kalau interkoneksi antar DC itu PLN ⇄ tower ⇄ private, maka **ASN = nomor identitas perusahaan** dan **BGP = rapat koordinasi di mana tiap pihak menyebutkan jaringan apa yang dia layani**.

## Bunga dasar BGP — tiga konsep

### 1. Neighbor (peer) & session

BGP jalan antar **pasangan router yang berjanji saling bicara** — bukan broadcast ke semua orang. Sebelum tukar rute, dua router membangun **session TCP port 179**. State yang akan sering kamu lihat di lapangan:

| State | Arti |
|---|---|
| Idle | Belum mencoba / tidak ada rute ke peer |
| Active | Coba koneksi TCP tapi gagal — **red flag: cek reachability & ACL** |
| OpenSent / OpenConfirm | Negosiasi parameter |
| **Established** | Session hidup, rute bisa mengalir — **ini yang dicari** |

Session tidak established = semua rute sesudahnya tidak ada. Ini yang di Modul 07 kita sebut: **fisik dulu** — TCP butuh reachability, jadi cek interface/MTU/VLAN sebelum curiga konfigurasi BGP.

### 2. Advertisement — "saya punya prefix ini"

Setelah established, tiap router mengumumkan prefix miliknya. Format pesan: *"prefix X, via AS-path berikut, dengan atribut berikut"*. Router penerima mengevaluasi lewat atribut, terutama:

- **AS_PATH**: daftar ASN yang dilewati — **lebih pendek lebih disukai**. Ini juga loop guard: jika ASN-ku sendiri muncul di path, tolak.
- **NEXT_HOP**: ke mana paket harus dilempar.
- **LOCAL_PREF** (iBGP) & **MED**: alat "ngotot" memilih jalur.

### 3. eBGP vs iBGP — satu kata kunci perbedaan

| | eBGP | iBGP |
|---|---|---|
| Antar | AS **berbeda** | **satu** AS yang sama |
| Default behavior | Tambah ASN sendiri ke AS_PATH, re-advertise | Tidak re-advertise ke peer iBGP lain (butuh full-mesh **atau route-reflector**) |
| Di fabric DC | leaf ⇄ spine, leaf ⇄ border | jarang — fabric modern hindari |

## Kenapa fabric DC pakai BGP, bukan OSPF

Ini pertanyaan yang pasti muncul di pembahasan. Jawabannya bukan "OSPF jelek", tapi **skala dan kontainmen failure**:

1. **Blast radius**. Di OSPF semua router dalam satu area flood LSA ke semua orang — satu flap, semua kalkulasi ulang (SPF). Di BGP eBGP per-link: session mati di satu link hanya mengubah rute yang lewat link itu. Fabric besar = failure lokal, tidak global.
2. **Skala prefix**. DC dengan ribuan subnet: tabel BGP jauh lebih efisien daripada database OSPF.
3. **AS-per-rack = domain kontainmen alami**. Setiap leaf (atau rack) ASN sendiri → masalah di rack 40 tidak pernah bocor ke rack 3.
4. **Policy jadi mudah**. BGP bisa "jangan iklankan prefix ini ke border", "prefer jalur ini untuk traffic GPU" — OSPF tidak punya alat semacam itu secara natural.
5. **Sama dengan dunia interconnect**. Border DC bicara BGP dengan carrier (Modul 02) — satu protokol dari dalam rack sampai ke Internet, tidak perlu distribusi ulang.

::: tip Fakta industri
BGP EVPN (Modul 05) dan Ethernet VPN untuk AI fabric keduanya dibangun di atas BGP. Belajar BGP = satu investasi yang dipakai di tiga lapis.
:::

## Peta terbentuk: leaf mengumumkan subnet rack-nya

Topologi Modul 03 (spine-leaf). Pola desain standar (bukan satu-satunya, tapi yang kamu temui):

- **Setiap leaf = 1 ASN** (mis. leaf1 = 65001, leaf2 = 65002...). Spine bisa 1 ASN shared (iBGP antar spine) atau ASN per-spine — dua-duanya ada di lapangan.
- **Leaf ⇄ spine = eBGP per-link**, biasanya point-to-point /30 atau /31 (RFC 3021, hemat).
- Leaf mengumumkan: subnet server rack-nya (mis. 10.1.3.0/24), loopback VTEP-nya (untuk EVPN, Modul 05).
- Spine tidak perlu tahu "dunia luar" — dia murni transit antar leaf.

Alur satu rute: leaf1 mengumumkan `10.1.3.0/24` → spine1 & spine2 menerima → mengumumkan ke leaf2, leaf3... → sekarang semua leaf tahu "10.1.3.0/24 ada di leaf1, via spine A atau B". **ECMP**: dua jalur sama bagus → traffic dibagi. Redundansi tidak dikonfigurasi sebagai "backup" — dia hasil alami AS-path yang setara.

### Trace: leaf 3 mati — apa yang terjadi

Ini latihan dari outline. Urutan kejadian:

1. Interface link mati → **session eBGP leaf3⇄spine1/spine2 turun** (TCP hilang, tidak perlu timeout panjang — keuntungan fisik langsung diketahui).
2. Spine menarik semua rute yang diajarkan leaf3 (**withdraw**), mengumumkan penarikan ke leaf lain.
3. Leaf1/leaf2: rute ke subnet rack-3 lewat jalur lain yang masih ada (kalau ada) atau hilang dari tabel.
4. Waktu konvergensi: sub-detik sampai detik — jauh lebih cepat daripada OSPF area besar.

Bandingkan kebalikannya: kalau hanya **satu link** leaf3⇄spine1 mati, session ke spine2 tetap hidup — leaf3 tetap reachable, traffic pindah ECMP tanpa drama. Inilah kenapa **dua link ke dua spine** itu standar minimum, bukan luxury.

## Membaca `show bgp summary` — mata di lapangan

Output khas (format mirip antar vendor):

```
BGP summary information for VRF default
Router identifier 10.0.0.1, local AS number 65100
Neighbor     V  AS           MsgRcvd  MsgSent  State-PfxRcd
10.0.0.11    4  65101        1523     1610     Estab 12
10.0.0.12    4  65102        1519     1602     Estab 12
10.0.0.13    4  65103        0        0        Active 0
```

Cara bacanya:

- **State-PfxRcd = Established + jumlah prefix diterima**. Ini kondisi sehat.
- **State apa pun selain Estab** (Active, Idle, OpenSent) = session down. `Active` bukan "aktif" — justru **gagal** (mencoba koneksi TCP, belum berhasil). Kesalahan baca paling umum pemula.
- `Active` dengan MsgRcvd 0 → kemungkinan besar lapis fisik/reachability (cek lagi Modul 07 lapis fisik dulu), atau AS number salah di satu sisi.

::: warning Milik kerjamu
Saat GPU validation EZSVS, sebelum nyatakan fabric selesai: **semua baris di `show bgp summary` harus Estab dengan jumlah prefix sesuai desain**. Jumlah prefix 0 padahal Estab = session hidup tapi ada yang tidak mengumumkan — masalah policy, bukan connectivity.
:::

## Kaitan ke dunia kerjamu

- Di ZanKore fabric compute (Modul 03/06): CX7/leaf/spine bicara BGP sebagai control plane scale-out.
- Border ⇄ carrier (Modul 02): eBGP eksternal — ASN perusahaan vs ASN carrier.
- Saat troubleshooting: link flap fisik (Lab 01) yang berulang akan muncul sebagai **session BGP flapping** di log — dua lapis connectivity, satu kejadian.

## Feynman check — tes dirimu

1. Kenapa fabric DC modern pakai eBGP per-link (ASN per leaf), bukan satu OSPF besar?
2. `Active` di `show bgp summary` artinya apa, dan langkah pertama cek apa?
3. Satu dari dua link leaf3 mati — kenapa traffic tidak putus sama sekali?
4. Batu uji: session BGP Established tapi prefix yang diterima 0 — apa yang sedang terjadi dan di mana masalahnya?

<details><summary>Kunci jawaban</summary>

1. Kontainmen failure (eBGP per-link: failure lokal, tidak flood global), skala prefix, ASN per rack sebagai domain alami, policy yang fleksibel, dan satu protokol konsisten sampai border/carrier.
2. Session GAGAL establish — router mencoba koneksi TCP ke peer tapi belum berhasil. Jangan tertipu namanya. Cek pertama: lapis fisik/reachability (interface UP? VLAN benar? MTU?) baru konfigurasi (AS number, neighbor address, ACL).
3. Karena session ke spine lain masih Established dan rute tetap diumumkan lewat sana; dengan dua jalur setara (ECMP), kehilangan satu jalur hanya mengurangi kapasitas, tidak memutus jalur.
4. TCP dan negosiasi BGP sukses, tapi peer tidak mengirim prefix — kemungkinan: policy/Route-Map yang memfilter semua, network statement tidak ada/mismatch, atau VRF salah. Masalah ada di lapis policy/logis, bukan connectivity.
</details>

## Terkait

- [Modul 02 — Interkoneksi DC](/modul/02-interkoneksi-dc): ASN & eBGP ke carrier
- [Modul 03 — Data Hall](/modul/03-data-hall): topologi spine-leaf yang diisi BGP ini
- [Modul 05 — EVPN/VXLAN](/modul/05-evpn-vxlan): BGP dipakai membawa MAC/IP antar rack
- [Modul 07 — Ops & Validasi](/modul/07-ops-validasi): urutan fisik → logis saat session down
