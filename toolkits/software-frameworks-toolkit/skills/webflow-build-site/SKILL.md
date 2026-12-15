---
name: webflow-build-site
version: 0.1.0
description: >
  Builds and publishes a Webflow site the safe way: inventory pages,
  CMS, forms and custom code, govern embedded JavaScript under the
  typescript record, build and verify on staging first, capture a
  rollback snapshot, publish to production only behind human approval
  of the exact verified candidate, then re-verify production. Use
  when the user asks to "build a Webflow site", "publicar en
  Webflow", "publish the site", or "armar el sitio en Webflow". No
  language record exists for the visual builder or HTML/CSS; that gap
  stays declared.
---

# webflow-build-site

Read and follow [`references/webflow-build-site/protocol.md`](../../references/webflow-build-site/protocol.md) (protocol SSOT). Scope: inventory, stage, verify, and publish a Webflow site under the [INF] environments-promotion/secrets baselines, with embedded JS governed by the [COD] typescript record and the visual-builder/HTML/CSS record gap declared in the protocol; publish requires HITL on the exact staging-verified candidate and a rollback reference captured before changes.
