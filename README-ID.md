<div align="center">

<h1 align="center">Awesome Cloudflare <img src="https://img.shields.io/github/stars/zhuima/awesome-cloudflare?label=Stars" alt="stars"></h1>

Repositori ini menghimpun alat dan proyek open-source berbasis Cloudflare untuk membantu developer independen mempercepat pengembangan dan menekan biaya operasional secara praktis.

[Chinese](./README.md) / [English](./README-EN.md) / [Spanish](./README-ES.md) / [German](./README-DE.md) / [Indonesian](./README-ID.md)

![awesome-cloudflare](./docs/awesome-cloudflare-en.svg)

</div>

# [<img src="https://img.techrk1688.eu.org/file/e44951f61086ae4dc9591.png" width="250" align="right" alt="Cloudflare">](https://www.cloudflare.com)

> [![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&pause=1000&vCenter=true&multiline=true&random=false&height=80&lines=Selected+open+source+projects;+from+Cloudflare+guides,+blogs+and;+other+resources+listed.)](https://git.io/typing-svg)

Cloudflare menyediakan layanan Content Delivery Network (CDN), mitigasi DDoS, keamanan internet, Domain Name System (DNS) terdistribusi, serta komputasi serverless di jaringan edge global (Workers, Pages, D1, KV, R2, Durable Objects, dan Workers AI).

**Kriteria Inklusi:**

- Membantu developer independen meningkatkan produktivitas pengembangan
- Membantu menekan biaya infrastruktur hingga gratis/nol rupiah
- Sederhana, praktis, dan mudah di-deploy

## Hub Bahasa Indonesia & Dokumentasi Fork

- **Panduan Pemeliharaan Fork**: [FORK.md](./FORK.md) — Dokumentasi kebersihan branch antara fork `ridloabelian/awesome-cloudflare` dan upstream `zhuima/awesome-cloudflare`, validator katalog (`scripts/validate-readme.mjs`), serta pemantauan drift mingguan.
- **Katalog Lengkap Berbahasa Indonesia**: [Kitab Cloudflare — Stack Nol Rupiah (`ridloabelian/awesome-cloudflare-id`)](https://github.com/ridloabelian/awesome-cloudflare-id) — Direktori berbahasa Indonesia yang membahas stack gratis dan pola arsitektur edge di ekosistem Cloudflare.
- **Versi Online Upstream**: [Awesome Cloudflare Online Navigation](https://cloudflare.chuhai.tools)

## Stack Terkurasi — Proyek Open-Source Cloudflare

| Nama | Fitur | Alamat Online | Status |
| --- | --- | --- | --- |
| [Waflare](https://github.com/ridloabelian/waflare) | Sistem operasi WhatsApp self-hosted di atas satu Cloudflare Worker + Durable Objects + D1 tanpa dependensi runtime: inbox CRM 24 jam, server MCP dual-mode 28 tool (Streamable HTTP + stdio/Glama), pipeline suara Workers AI Whisper/TTS, agen AI + SQL/RAG, serta auditor transparansi kunci E2EE Cloudflare Plexi. Lisensi MIT. | <https://ridlo.id/waflare> | Aktif |
| [edge-pulse](https://github.com/ridloabelian/edge-pulse) | Monitor server multi-edge dan ketersediaan HTTP 100% paket gratis berbasis Web Standard API murni tanpa dependensi runtime. Dapat di-deploy ke Cloudflare Workers + D1 (serta Vercel/Netlify/Deno + Turso atau Node 22) dengan agregasi 365 hari, linimasa insiden, badge status SVG, dan alert webhook. Lisensi MIT. | | Aktif |
| [edge-funnel](https://github.com/ridloabelian/edge-funnel) | Mesin atribusi konten first-party serverless dan analitik kohort seumur (`D+1/D+3/D+7`) di atas Cloudflare Workers + D1 + Cron Triggers. Pelacakan bebas cookie dengan smart redirect `<10ms`, skrip kolektor `<2KB`, rotasi hash pengunjung harian, dan webhook atribusi pendapatan. Lisensi MIT. | | Aktif |
| [edge-anything](https://github.com/ridloabelian/edge-anything) | Mesin migrasi backend dan verifikasi paritas perilaku berbasis agen AI untuk memindahkan backend yang ada ke Cloudflare Workers, D1, KV, R2, Queues, dan Containers sambil membuktikan kesamaan perilaku. Tanpa dependensi runtime, lengkap dengan CLI, server MCP, dan Agent Skills. Lisensi MIT. | | Aktif |
| [Ads Autonomous CLI](https://github.com/ridloabelian/ads-autonomous-cli) | Asisten pemasaran AI multi-agen otonom di atas Cloudflare Pages, Workers, dan Workers AI. Mengambil data Meta Ads Library dan menjalankan 4 agen AI secara paralel (Copywriter, Analyst, Strategist, Auditor) ke dalam dashboard laporan web. Lisensi MIT. | <https://main.ads-dashboard-4ce.pages.dev> | Aktif |
| [BansosRouter](https://github.com/ridloabelian/bansosrouter) | Gateway LLM AI 100% paket gratis (Rp 0 / $0 Lock) yang berjalan di atas Cloudflare Workers + D1 + KV untuk orkestrasi dan perutean model secara hemat biaya di edge. | | Aktif |

## Navigasi Cepat Kategori Upstream

Jelajahi daftar lengkap proyek komunitas pada katalog upstream berbahasa Inggris ([README-EN.md](./README-EN.md)) dan Mandarin ([README.md](./README.md)):

- [Hosting Gambar (Image Hosting)](./README-EN.md#image-hosting) · [中文版](./README.md#图床)
- [Email (Email)](./README-EN.md#email) · [中文版](./README.md#邮箱)
- [Blog & CMS (Blog)](./README-EN.md#blog) · [中文版](./README.md#博客)
- [Template & Kerangka Awal (Scaffolding)](./README-EN.md#scaffolding) · [中文版](./README.md#脚手架)
- [Pemendek Tautan (Short Links)](./README-EN.md#short-links) · [中文版](./README.md#短链)
- [Analitik Situs Web (Website Analysis)](./README-EN.md#website-analysis) · [中文版](./README.md#网站分析)
- [Tunnel Zero Trust (Tunnel)](./README-EN.md#tunnel) · [中文版](./README.md#隧道)
- [Akselerasi & Proxy (Acceleration)](./README-EN.md#acceleration) · [中文版](./README.md#加速)
- [Berbagi Berkas (File Sharing)](./README-EN.md#file-sharing) · [中文版](./README.md#文件分享)
- [Penyimpanan Objek (Object Storage — 中文版)](./README.md#对象存储)
- [Uji Kecepatan (Speed Test)](./README-EN.md#speed-test) · [中文版](./README.md#测速)
- [Pemantauan & Status Page (Monitoring)](./README-EN.md#monitoring) · [中文版](./README.md#监控)
- [Alat Pengembang (Developer Tools — 中文版)](./README.md#开发者工具)
- [Artikel (Articles)](./README-EN.md#articles) · [中文版](./README.md#文章)
- [Lainnya (Others)](./README-EN.md#others) · [中文版](./README.md#其他)
- [Tutorial (Tutorials)](./README-EN.md#tutorials) · [中文版](./README.md#教程)

## Kontributor Upstream

<a href="https://github.com/zhuima/awesome-cloudflare/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=zhuima/awesome-cloudflare" />
</a>
