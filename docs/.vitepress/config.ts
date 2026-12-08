import { defineConfig } from 'vitepress'

export default defineConfig({
  title: "DC Academy",
  description: "Academy pribadi Evan — AI Data Center Infrastructure & Networking",
  lang: "id-ID",
  themeConfig: {
    nav: [
      { text: "Modul", link: "/modul/01-fondasi-fiber" },
      { text: "Diagram", link: "/diagram/" },
      { text: "Labs", link: "/labs/" },
      { text: "Progress", link: "/progress" }
    ],
    sidebar: [
      {
        text: "Modul",
        items: [
          { text: "01 · Fondasi Fiber & Optik", link: "/modul/01-fondasi-fiber" },
          { text: "02 · Interkoneksi DC", link: "/modul/02-interkoneksi-dc" },
          { text: "03 · Data Hall", link: "/modul/03-data-hall" },
          { text: "04 · BGP", link: "/modul/04-bgp" },
          { text: "05 · EVPN/VXLAN", link: "/modul/05-evpn-vxlan" },
          { text: "06 · GPU Fabric", link: "/modul/06-gpu-fabric" },
          { text: "07 · Ops & Validasi", link: "/modul/07-ops-validasi" }
        ]
      },
      {
        text: "Labs",
        items: [
          { text: "Daftar Lab", link: "/labs/" },
          { text: "Lab 01 · Link Flap", link: "/labs/lab-01-link-flap" }
        ]
      },
      { text: "Progress", link: "/progress" }
    ],
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "Cari", buttonAriaLabel: "Cari" },
          modal: { noResultsText: "Tidak ada hasil", placeholder: "Cari topik..." }
        }
      }
    },
    outline: { level: [2, 3], label: "Di halaman ini" },
    socialLinks: [],
    footer: { message: "DC Academy — belajar privat Evan Mamahit", copyright: "2026" }
  }
})
