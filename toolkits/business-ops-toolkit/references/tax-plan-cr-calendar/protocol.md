# tax-plan-cr-calendar — protocol

Version 1.0. Date: 2026-12-22.

Material independiente, no oficial. No es asesoría tributaria. Un contador
público revisa la lista de obligaciones antes de cargarla como rutina.

## Purpose

Build the obligation calendar and the monthly checklist for a Costa Rica
taxpayer, and make the Hacienda mailbox part of the routine.

## Source and validity

"Mapa Tributario 2027 · Costa Rica", edition 2026-11-25: the calendar bonus,
§2 (partial payments), §3 (withholdings), §4 (mailbox). Dates are for 2027.

## Obligations 2027 (from the calendar)

| Obligation | 2027 dates |
|---|---|
| IVA, monthly | the 15th of each month (for the previous month) |
| Simplified regime, quarterly | 15-ene · 15-abr · 15-jul · 15-oct |
| Renta, period 2026 | 15-mar (Monday) |
| Partial payments, period 2027 | 30-jun · 30-set · 31-dic |
| 2 % withholding by the State | within 15 calendar days of the next month |
| Withholding certification | January, or on request |
| EDDI-7 for transfers | works until 30-jun |

`[PENDIENTE]` When a date falls on a weekend or a holiday (15-may, 15-ago,
15-set in 2027), confirm in TRIBU-CR whether the deadline moves to the next
business day. The bundle says this rule is not in the cited norms.

## Buzón Hacendario (§4)

It is the only notification channel. A deadline counts from the notification,
not from the day the document was issued. Check it at least weekly and record
each notification with its date.

## Withholdings to remember (§12)

| Payment | Who withholds | Rate |
|---|---|---|
| Salary | employer | monthly brackets |
| Per diems, bonuses | payer | 15 % |
| Capital income, interest | issuers, payers | 15 % |
| State procurement payments | State, municipalities | 2 % of gross |
| Non-domiciled services with representative | the user company | 3 % on account |
| Non-domiciled transport and communications | the user company | 8.5 % unique |
| Non-domiciled reinsurance | the user company | 5.5 % unique |

The public-utility receipts are exempt from the State's 2 % (DGT).

## Method

1. Classify the taxpayer (salary, PF activity, legal person, simplified).
2. Pick the rows that apply from the tables above.
3. Add the local dates to a calendar with a reminder 5 business days before.
4. Write the monthly checklist:
   - electronic invoices issued and received;
   - IVA debit/credit computed;
   - IVA filed by the 15th (even at zero);
   - withholdings of the month, if an employer;
   - mailbox checked, notifications logged;
   - reserve kept for the annual Renta and partial payments.
5. Review quarterly with the contador against the filed receipts.

## Output template

```markdown
# Calendario tributario: <contribuyente> · 2027
| Obligación | Fecha | Periodicidad | Monto del periodo | Estado |
## Checklist mensual
## Notificaciones del buzón (fecha · documento · plazo)
## Pendiente de confirmar
```

## Quality rules

- Never load a date you did not read from the bundle or from a Hacienda document.
- Distinguish the obligation date from the notification date.
- A missed deadline is listed with its consequence, not hidden.
- No personal data beyond what the plan needs.
