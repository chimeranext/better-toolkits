---
name: document-it
description: >
  Alias of `document-this` — decide what KIND of operational document to write (SOP,
  playbook, or runbook) and route to the matching authoring skill. Use `/document-it`
  interchangeably with `/document-this` for any "I want to document X" request, or
  when unsure "SOP or playbook or runbook". Identical behavior: it is a thin dispatcher
  that runs the three-way ops taxonomy routing, names the type and its canonical home,
  and hands off to /sop-authoring, /playbook-authoring, or /runbook-authoring. NOT an
  authoring skill itself — it never writes the document. NOT for security-test plans
  (that is /assurance:pentest-playbook-setup).
---

# Document-It (alias)

Read and follow [`references/document-it/protocol.md`](../../references/document-it/protocol.md) (protocol SSOT). Scope: This is an alias of the **`document-this`** skill.
