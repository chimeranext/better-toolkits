---
name: landing-instrumentation
version: 1.0.0
description: >
  This skill should be used when the user asks to "instrument a landing",
  "wire up tracking", "install Pixel", "install GA4", "install PostHog",
  "set up Conversions API", "CAPI server-side", "fix attribution", "no
  estoy midiendo conversiones", "instrumentar landing", "instalar pixel",
  "no tengo trackeo", "/landing-instrument", or mentions a deployed landing
  that lacks Meta Pixel, GA4, PostHog, UTM scheme or Conversions API.

  Auto-activates when the user complains about: missing data en AAARRR
  dashboards, attribution gaps, iOS 14.5 Pixel signal loss, can't see
  conversions in Meta Ads, ad blockers eating events.

  Covers a 4-layer attribution stack: Meta Pixel (client) → Conversions API
  (server) → GA4 → PostHog → UTM scheme. Outputs working snippets, server
  code, and verification commands. NOT a substitute for proper landing-page
  design — pair with `/landing-page` upstream.
---

# Landing Instrumentation — 4-Layer Attribution Stack

Read and follow [`references/landing-instrumentation/protocol.md`](../../references/landing-instrumentation/protocol.md) (protocol SSOT). Scope: Sin tracking, AAARRR opera con datos imaginados.
