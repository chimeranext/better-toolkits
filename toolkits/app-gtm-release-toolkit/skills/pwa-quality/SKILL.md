---
name: pwa-quality
description: "Validate and improve a Progressive Web App's quality before shipping to stores. Covers Web App Manifest schema, service worker patterns (Workbox 7 / offline-plugin / vanilla), Lighthouse PWA audits (the 14 PWA checks), HTTPS + mixed content, install prompts (beforeinstallprompt), iOS-specific quirks (apple-touch-icon, status bar, safe-areas), and common pitfalls that block app store submission. Use this skill when the user asks about PWA readiness, manifest validation, service worker setup, Lighthouse PWA score, Workbox, offline-plugin, install prompts, 'is my PWA ready', 'why does my PWA fail Lighthouse', PWA Builder requirements, or before /ship-pwa runs gate validation."
---

# PWA Quality: Manifest, Service Worker, Lighthouse, and Multi-Store Readiness

Read and follow [`references/pwa-quality/protocol.md`](../../references/pwa-quality/protocol.md) (protocol SSOT). Scope: **Manifest correctness** — `manifest.json` (or `manifest.webmanifest`) is schema-valid and contains the fields stores require.
