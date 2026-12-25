---
name: ap-pay-suppliers
description: >
  Prepares the accounts payable queue and a payment batch sheet from
  supplier invoices via spreadsheet tools. Use when the user asks what to
  pay, wants a payable list, duplicate checks, or a payment batch draft.
  The bot never executes payments; batch approval and payment execution
  are human steps with declared sign-off.
---

# AP Pay Suppliers Skill — Protocol Entry

Read and follow [`references/ap-pay-suppliers/protocol.md`](../../references/ap-pay-suppliers/protocol.md) (protocol SSOT). Scope: payable queue by due date, duplicate flags, match status, and a draft batch sheet in state `prepared / pending-sign-off`.
