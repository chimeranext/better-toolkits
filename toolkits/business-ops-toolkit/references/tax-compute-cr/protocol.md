# tax-compute-cr — protocol

Version 1.0. Date: 2026-12-22.

Material independiente, no oficial. No es asesoría tributaria. Un contador
público revisa y firma cualquier cifra que vaya a una declaración.

## Purpose

Compute the common Costa Rica Renta and IVA numbers from the official 2026
tables, with every step visible and auditable.

## Source and validity

- Bundle: "Mapa Tributario 2027 · Costa Rica", edition 2026-11-25 (8 PDFs,
  downloaded 2026-12-22 from the owner's Drive).
- Brackets: Decreto 45333-H (La Gaceta 229, 2025-12-05), LISR (Ley 7092)
  arts. 15, 33, 34, 35. The 2027 figures may change under Ley 10982: state the
  edition used with every result.

## Inputs

- Taxpayer form: `asalariado` | `independiente` | `persona jurídica`.
- Salary: gross monthly, children, spouse status.
- Independent activity: annual gross income and deductible expenses.
- Legal person: annual gross income and net income.
- IVA: monthly sales and purchases, with or without electronic invoices.

## Method

### Renta salario (monthly, 2026)

| Monthly salary | Rate | Max tax of the bracket |
|---|---:|---:|
| up to ₡918.000 | exempt | ₡0 |
| ₡918.000–₡1.347.000 | 10 % | ₡42.900 |
| ₡1.347.000–₡2.364.000 | 15 % | ₡152.550 |
| ₡2.364.000–₡4.727.000 | 20 % | ₡472.600 |
| over ₡4.727.000 | 25 % | no cap |

1. The rate applies only to the excess of each bracket, never to the whole
   salary.
2. Credits subtract from the tax, not from the salary: ₡1.710 per child per
   month, ₡2.590 for a non-working spouse (only one spouse deducts).
3. Aguinaldo is exempt up to one twelfth of the year's salaries.

Worked example (from the bundle): ₡1.500.000, 2 children, spouse.
`0 + (1.347.000−918.000)×10% + (1.500.000−1.347.000)×15% = 42.900+22.950 =
65.850`; credits `2×1.710+2.590 = 6.010`; retained **₡59.840**.

### Actividad lucrativa, persona física (annual, 2026)

| Taxable income | Rate | Max tax |
|---|---:|---:|
| up to ₡6.244.000 | exempt | ₡0 |
| ₡6.244.000–₡8.329.000 | 10 % | ₡208.500 |
| ₡8.329.000–₡10.414.000 | 15 % | ₡312.750 |
| ₡10.414.000–₡20.872.000 | 20 % | ₡2.091.600 |
| over ₡20.872.000 | 25 % | no cap |

Annual credits: ₡20.520 per child, ₡31.080 for the spouse. Do not reuse credits
already used on a salary (art. 34, final paragraph).

Worked example: taxable ₡12.000.000, 1 child → `208.500+312.750+317.200 =
838.450`; minus `20.520` → **₡817.930**. It is due 2027-03-15 and is the base
of the 2027 partial payments.

### Persona jurídica (pyme, 2026)

| Net income | Rate |
|---|---:|
| first ₡5.621.000 | 5 % |
| ₡5.621.000–₡8.433.000 | 10 % |
| ₡8.433.000–₡11.243.000 | 15 % |
| over ₡11.243.000 | 20 % |

Applies only when gross income is at most ₡119.174.000; above it, 30 % (art. 15 a).
No child or spouse credits. Worked example: ₡9.000.000 → **₡647.300**.

### IVA

1. Débito = sales × 13 % (general rate). Crédito = purchases × 13 % with an
   electronic invoice tied to the activity.
2. Pay `débito − crédito`. An excess credit carries to the next month
   (art. 28).
3. Deadline: the 15th of each month for the previous month. File even when the
   amount is zero.
4. Card acquirers retain up to 6 % as a payment on account (not in the
   simplified regime). Pymes, independientes and professionals registered with
   MEIC/MAG may pay IVA on credit sales up to 90 days after the invoice.
5. Worked example: sales ₡2.000.000 → ₡260.000; purchases ₡800.000 →
   ₡104.000; payable **₡156.000** by 2027-02-15.

## Output template

```markdown
# Cálculo: <tributo> · <contribuyente> · edición 2026-11-25
| Paso | Base | Tarifa | Monto | Nota |
## Resultado
## Qué debe confirmar un contador
```

## Quality rules

- Never apply a rate to the whole amount when the bracket says "exceso".
- Show unrounded intermediate values and round only the final amount.
- Label every number `oficial` (from the bundle table) or `ejemplo`.
- A computation is not a filed declaration.
