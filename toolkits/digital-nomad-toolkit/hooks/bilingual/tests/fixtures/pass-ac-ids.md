## 👤 HUMAN LAYER

### User Story

As a **fan**, I want **session close** so that **other browsers log out**.

### Background / Why

The other session stays open after Close all. This brief records the defect.

### Analogy

Like signing out of every device.

### UX / Visual Reference

None provided

### Known Pitfalls & Gotchas

Stage digest lag.

---

## 🤖 AGENT LAYER

### Objective

Invalidate the other browser session after Close all.

### Context Files

- `app/session.ts` — close-all handler

### Acceptance Criteria

- AC-01 [ ] Given a fan on stage. When the fan clicks Close all. Then the other browser returns to login.
- AC-02 [ ] When Close all succeeds, the API shall return HTTP 200.

### Technical Constraints

- Keep existing session cookies until the Then holds.
