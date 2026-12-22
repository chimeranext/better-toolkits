---
name: typeform-build-forms
description: >
  Operates Typeform through the Typeform API: list forms, read one form,
  create a form from a shown payload, and read form responses. Use when
  the user asks to build a form or to read responses from a form. Not for
  feedback analysis, course evaluation, or survey reporting.
---

# Typeform Build Forms Skill — Multi-Tool Reference

Read and follow [`references/typeform-build-forms/protocol.md`](../../references/typeform-build-forms/protocol.md) (protocol SSOT). Scope: form operations in Typeform only — build, read, and response reads. Feedback and course analysis stays with the existing feedback skills. Create requires user approval of the full payload first, then a read-back. Live proof is pending: no smoke test ran against a real Typeform account.
