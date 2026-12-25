# tax-advise-freelancer-cr — protocol

Version 1.0. Date: 2026-12-22.

Material independiente, no oficial. No es asesoría tributaria. Un contador
público revisa y firma cualquier cifra que vaya a una declaración.

## Purpose

Advise a Costa Rica freelancer who bills services: what to register, what to
charge aside for IVA and Renta, the monthly routine, and the mistakes that cost
money. Practical, not a lecture.

## Source and validity

"Mapa Tributario 2027 · Costa Rica", edition 2026-11-25 (§8, §9-§10a, §12-§14,
calendar; Decreto 45333-H; Ley 7092; Ley 6826; Ley 10982).

## Inputs

- Services and clients (local, foreign, platforms).
- Monthly billing and expected annual gross; deductible costs.
- Other income: salary, rent.
- Family credits: children, spouse.
- IVA status: registered, invoices issued and received.
- Savings set aside today.

## Method

1. **Classify**: services = actividad lucrativa (PF) unless the taxpayer is an
   employee. A pure employee files no annual declaration; a freelancer does.
2. **Simplified check** (all at once): listed activity, purchases ≤ 186 base
  salaries, ≤ 6 people, one establishment, assets ≤ 350 base salaries. Most
  professional services do not qualify; say which requirement fails.
3. **Project the year** with `tax-compute-cr`:
   - taxable income = gross − deductible expenses;
   - annual brackets 2026 (exempt up to ₡6.244.000, then 10/15/20/25 %);
   - credits only if not used on a salary.
4. **IVA monthly**: débito − crédito, filed by the 15th even at zero. Card
   acquirers retain up to 6 % as a payment on account.
5. **Reserve** = projected Renta + IVA collected but not yet paid. IVA is not
   income: it is held for Hacienda. Quote the computed numbers, not a habit.
6. **Partial payments**: 75 % of the Renta in 3 installments (2027:
   30-jun · 30-set · 31-dic). Reserve for them.
7. **Mistakes to check**, one by one:
   - no electronic invoices for purchases → no IVA credit;
   - not filing IVA when there was no movement;
   - mixing personal and business spending;
   - using the same child/spouse credits twice;
   - ignoring the Buzón Hacendario;
   - assuming a foreign client means no IVA (verify per service);
   - spending the IVA collected.
8. **Scale check**: when revenue approaches ₡119.174.000, revisit `tax-orient-cr-regime`
   for the company option.

## Output template

```markdown
# Asesoría freelancer: <caso> · edición 2026-11-25
## Hechos
## IVA del mes (cálculo)
## Proyección anual de Renta (cálculo)
## Reserva recomendada
## Rutina mensual / anual
## Errores que te costarían dinero
## Cuándo (no) pasar a sociedad
```

## Quality rules

- Never state a tax as final: it is a projection from the stated assumptions.
- IVA collected is never shown as income or as savings.
- Every bracket and date cites the bundle edition.
- If the user gives no expense records, say the projection is an upper bound.
