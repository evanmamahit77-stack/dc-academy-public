# DC Academy

A self-authored, 7-module data center engineering curriculum — built from the field, not from textbooks.

I wrote this because the material I needed as an AI data center engineer didn't exist in one place: fiber optics fundamentals, facility interconnection, data hall operations, BGP, EVPN/VXLAN fabrics, and the GPU-specific layer that modern AI clusters added — NVLink domains, GB200 NVL72 rack topology, liquid cooling, and 100+ kW racks.

Every module ends with a Feynman check — questions I use to test whether I actually understand the layer, not just recognize the terms.

**Live site:** https://evanmamahit77-stack.github.io/dc-academy-public/

## Modules

| # | Module | What it covers |
|---|--------|----------------|
| 01 | Fondasi Fiber & Optik | Fiber optics, connectors, inspection, link budget |
| 02 | Interkoneksi DC | Facility interconnection, carrier meets, meet-me rooms |
| 03 | Data Hall | Rack topology, spine-leaf fabrics, ToR architecture |
| 04 | BGP | BGP internals, path selection, eBGP/iBGP in DC fabrics |
| 05 | EVPN/VXLAN | Overlay fabrics, control plane, multi-tenancy |
| 06 | GPU Fabric | GB200 NVL36/NVL72 topology, NVLink, NVSwitch, compute tray internals, 1400 A bus bar, liquid cooling, partner ecosystem |
| 07 | Ops & Validasi | Commissioning, validation workflows, field operations |

## Labs

- **Lab 01 — Link Flap:** root-cause isolation methodology for fabric link-flap events

## Why this exists

Most engineers learn data centers from diagrams. I learned them from fiber scopes, busway terminals, and 3 AM break-fix calls. This curriculum is my attempt to compress that field experience into something teachable — the same discipline I apply when writing runbooks and operations playbooks at work.

## Stack

Built with VitePress, deployed via GitHub Pages. This repository holds the built static site.
