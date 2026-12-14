---
name: desktop-signing
description: "Code-sign and notarize desktop apps for Windows and macOS so they install without SmartScreen or Gatekeeper warnings. Covers Windows signing (Azure Trusted Signing — the modern cloud alternative to EV certs — and the traditional signtool + .pfx / OV-token path) and macOS signing (Developer ID certificates, hardened runtime, and notarization via app-specific password or App Store Connect API key). Framework-agnostic: reusable by Electron (Electron Forge), Flutter desktop (macOS/Windows), Swift/Tauri, and any native desktop binary. Use this skill when the user asks about code signing a desktop app, notarization, Gatekeeper, SmartScreen warnings, Azure Trusted Signing, Developer ID, EV/OV certificates, signtool, @electron/windows-sign, @electron/osx-sign, @electron/notarize, 'sign my Windows app', 'notarize my Mac app', or 'why does my desktop app show an unknown-publisher warning'."
---

# Desktop Code Signing & Notarization (Windows + macOS)

Read and follow [`references/desktop-signing/protocol.md`](../../references/desktop-signing/protocol.md) (protocol SSOT). Scope: Unsigned desktop apps trigger scary OS warnings — **SmartScreen** ("Windows protected your PC") on Windows and **Gatekeeper** ("cannot be opened because the...
