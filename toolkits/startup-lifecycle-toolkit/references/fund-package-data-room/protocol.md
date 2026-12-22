# fund-package-data-room — protocol SSOT

## Read first

- [`startup-lifecycle`](../../skills/startup-lifecycle/SKILL.md) hub: the
  journey, entity, and cap-table context.
- [`fund-design-round`](../../skills/fund-design-round/SKILL.md): the round
  process; this protocol is the diligence side of the same raise.
- Not repeated here: instrument math, investor pipeline, and term-sheet
  negotiation.

## 1. Folder index

One folder per diligence area. Create only the folders that apply, and keep
the numbered order:

```text
1-corporate/       incorporation, bylaws, board consents, foreign subsidiaries
2-financials/      statements, bank accounts, payroll, tax filings, model
3-cap-table/       cap table, SAFEs/notes, option plan, shareholder agreements
4-product/         architecture, repo links, roadmap, security policy, IP notes
5-metrics/         a metrics source-of-truth export + how each KPI is defined
6-legal/           contracts, NDAs, privacy policy, terms, litigation
7-team/            founders, key hires, org chart, employment agreements
8-fundraising/     deck, memo, this round's instrument template
```

Each folder gets an `index.md` with one row per artifact: name, date, owner,
source, and a one-line description.

## 2. Artifact sources

| Folder | Source of truth |
|---|---|
| 1-corporate | Registry filings, board minutes, signed resolutions |
| 2-financials | Accounting ledger (hledger/QuickBooks), bank statements, tax returns |
| 3-cap-table | Cap-table tool or the maintained sheet, signed SAFEs |
| 4-product | Repo README/architecture docs, security policy |
| 5-metrics | Analytics/DB export with the KPI definitions written down |
| 6-legal | Contract repository, DPA/privacy docs |
| 7-team | HR records, signed agreements |
| 8-fundraising | Deck and memo from the round |

Regenerate an artifact from its source instead of editing the copy.

## 3. Naming and versions

`YYYY-MM-DD_<area>_<descriptor>_v<N>.<ext>` (example
`2026-12-20_financials_monthly-pnl_v3.pdf`). One artifact per concept; older
versions move to `_old/`, not kept beside the current one.

## 4. Redaction before upload

Never upload:

- API keys, tokens, `.env` files, or credentials of any kind.
- Customer PII (names, emails, phone numbers) that diligence does not need.
- Third-party confidential contracts without a redacted copy.

Run a scan before adding files:

```bash
grep -rInE '(sk-|ghp_|ntn_|AIza|BEGIN [A-Z ]*PRIVATE KEY)' <folder> || echo "clean"
```

If a match appears, redact and re-export; never "just this once".

## 5. Diligence checklist

- [ ] Certificate of incorporation + good standing
- [ ] Bylaws and board consents
- [ ] Cap table (fully diluted) + SAFE/note copies
- [ ] IP assignments from founders and contractors
- [ ] Financial statements + tax filings
- [ ] Bank accounts and material contracts
- [ ] Key customer/supplier contracts
- [ ] Privacy policy, terms, DPA
- [ ] Litigation / open disputes (declare "none" explicitly)
- [ ] Metrics export with KPI definitions
- [ ] Team agreements and option plan

Each item: present, redacted if needed, or declared missing with the reason.

## 6. Access by stage

| Stage | Access |
|---|---|
| Intro | Teaser (1 page) + index only |
| First meeting | 2-financials summary, 4-product summary |
| Diligence | Full room with per-investor accounts |
| Signed term sheet | Add sensitive items (contracts, cap-table detail) |

Use per-investor permissions with an expiration date; log who has access.
Revoke after the round closes.

## Done

The room is done when every checklist item is present or explicitly declared
missing, the access matrix is recorded, and the index matches the files.
