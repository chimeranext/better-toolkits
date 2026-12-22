# tax-advise-entrepreneur-cr — protocol

Version 1.0. Date: 2026-12-22.

Material independiente, no oficial. No es asesoría tributaria. Un contador
público revisa y firma las decisiones antes de ejecutarlas.

## Purpose

Advise a serial entrepreneur in Costa Rica who runs several ventures:
what each one owes, which legal form fits, and what changes when one grows.
Options and numbers, not opinions.

## Source and validity

"Mapa Tributario 2027 · Costa Rica", edition 2026-11-25 (§8, §11, §12, §13,
§14; Decreto 45333-H; Ley 7092; Ley 6826; Ley 10982 for 2027).

## Inputs (one fact sheet per venture)

- Name, activity, legal form today (PF, PJ, simplified, none).
- Revenue and deductible costs for the last period.
- IVA: sales, purchases, electronic invoicing.
- People on payroll, if any.
- Owners and their role; salary from the company, if any.
- Other personal income (salary, rents) and personal credits (children, spouse).

## Method

1. **Inventory** the ventures in one table: form, revenue, IVA status, obligations.
2. **Map** each venture to its obligations:
   - PF activity → annual Renta 0-25 %, partial payments, credits.
   - PJ → pyme 5-20 % under ₡119.174.000 gross, else 30 %; no personal credits.
   - Simplified → quarterly Renta+IVA if every requirement holds.
   - Employer → monthly withholdings and social charges.
3. **Structure options** (with `structure-decision` from venture-studio for
   the corporate side):
   - keep PF: simpler, personal liability, credits apply;
   - create a PJ: separation, pyme rates, but a second set of books and fees;
   - mix: PJ for the risky venture, PF for the consulting.
4. **Quantify** each option with `tax-compute-cr` on the same assumptions.
5. **Risk flags**: crossing ₡119.174.001 gross flips to 30 %; IVA on several
   activities needs clean records; a company paying the owner a salary has
   `[UNVERIFIED]` deductibility here (a contador rules).
6. **Decision log**: option chosen, assumptions, what would reverse it, owner.

## Output template

```markdown
# Asesoría fiscal entrepreneur: <nombre> · edición 2026-11-25
## Inventario de ventures
| Venture | Forma | Ingreso anual | IVA | Obligaciones |
## Opciones por venture
| Opción | Impuesto estimado | Costo fijo | Riesgo | Supuestos |
## Recomendación condicionada
## Banderas de riesgo
## Qué debe confirmar un contador
## Decision log
```

## Quality rules

- One taxpayer per row: a person and a company are different taxpayers even
  when the same human owns both.
- Never mix activities in one IVA declaration without keeping separate records.
- Keep personal credits out of the company calculation.
- Every number comes from `tax-compute-cr` with the same edition stated.
- Present options with their cost, never a single "you should".
