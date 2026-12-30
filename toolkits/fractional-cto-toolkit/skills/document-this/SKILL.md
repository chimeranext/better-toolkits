---
name: document-this
description: >
  Helps decide what KIND of operational document you should write — SOP, playbook, or
  runbook — and routes you to the right authoring skill. Use this skill when the user
  is unsure what to write: "what should this be", "SOP or playbook or runbook", "is
  this a runbook", "how do I document X", "qué tipo de documento", "¿SOP, playbook o
  runbook?", "what do I write", or any ambiguous "I want to document …" request.
  It is a thin dispatcher: it runs the three-way ops taxonomy routing, names the type
  and its canonical home, and hands off to /sop-authoring, /playbook-authoring, or
  /runbook-authoring. NOT an authoring skill itself — it never writes the document.
  NOT for security-test plans (that is /assurance:pentest-playbook-setup).
---

# Document-This

Read and follow [`references/document-this/protocol.md`](../../references/document-this/protocol.md) (protocol SSOT). Scope: Decides which type of operational document you need and routes you to the right authoring skill.
