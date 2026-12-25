# tax-orient-cr-regime — protocol

Version 1.0. Date: 2026-12-22.

Material independiente, no oficial. No es asesoría tributaria. Un contador
público confirma el régimen antes de cualquier inscripción.

## Purpose

Orient which Renta form and which regime fits a taxpayer, and compare the
freelancer path with the company path on the facts, not on folklore.

## Source and validity

The "Mapa Tributario 2027 · Costa Rica" bundle, edition 2026-11-25 (§8, §11,
§14; Decreto 45333-H; Ley 7092; Ley 6826; Decreto 43881-H as amended by
45209-H).

## Inputs

- Where the income comes from: salary, professional services, commerce,
  rent, capital.
- Annual gross and expected deductible costs.
- Expected annual purchases with IVA.
- People who work in the business, number of public establishments, fixed assets.
- Whether a legal person already exists.

## The four Renta forms (§8)

| Form | Who | How it is paid |
|---|---|---|
| Salario | employee | monthly withholding by the employer (arts. 32-34). A pure employee files no annual declaration |
| Actividad lucrativa (PF) | professional, trade, commerce | annual tax, brackets 0-25 % (art. 15 c); 75 % paid in 3 installments the next year (art. 22) |
| Persona jurídica | company | 30 %, or 5-20 % if gross income ≤ ₡119.174.000 (art. 15) |
| Capital | rents, interest, gains | 15 % (art. 31 ter) |

The annual declaration is due within 2 months and 15 calendar days after the
year closes (art. 20).

## Simplified regime (§14)

Every requirement must hold at the same time:

- One of the 22 listed activities (retail, food, bakery, crafts, art, fishing, taxi…).
- Annual purchases with IVA ≤ 186 base salaries.
- At most 6 people, owner excluded (SIEC microenterprises: at most 5).
- One establishment open to the public.
- Fixed assets ≤ 350 base salaries.

It pays Renta and IVA together each quarter with a factor over purchases
(Decreto 43881-H). Leaving a requirement means moving to the general regime
immediately; a reclassification by Hacienda costs the difference plus
sanctions (art. 42 LIVA).

## Decision method

1. Restate the facts as a table (income, costs, purchases, people, assets).
2. Test simplified eligibility against every requirement; list which fails.
3. Compare freelancer (PF) against company (PJ):
   - PF: 0-25 % brackets, child/spouse credits, personal liability.
   - PJ: pyme 5-20 % under the threshold or 30 % above it, no credits,
     separation of patrimony.
   - Salary paid by the company to the owner: deductibility and social charges
     are `[UNVERIFIED]` here; a contador must rule.
4. Quantify both with `tax-compute-cr` using the same assumptions.
5. Name what would change the answer (revenue above ₡119.174.000, IVA volume,
   employees, personal credits).

## Output template

```markdown
# Orientación de régimen: <caso>
| Hecho | Valor | Fuente |
## Elegibilidad simplificado
## Comparación independiente vs sociedad
| Concepto | PF | PJ pyme | Supuesto |
## Recomendación condicionada
## Qué debe confirmar un contador
```

## Quality rules

- Never state a final tax opinion; state options, numbers, and conditions.
- Cite the bundle section for every rule.
- State the year of the numbers (2026 tables, edition 2026-11-25).
- If a fact is missing, ask for it; do not fill it.
