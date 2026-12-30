# demand-forecast-plan — protocol

## Purpose

Produce a planning forecast from demand history, with the method named
and its error measured. The forecast feeds the MPS
(`production-plan-master`). It is not a sales promise.

Source insight, in own words: the planning workshop bases the forecast on
history, compares it against demand analysis, allows a margin of error,
and grades accuracy (the workshop speaks of confidence grades near 95%
and 98%) (`quNqb4NzBIw` 40:46–42:05). It also warns that demand with
seasonality must be spotted in the history and confirmed before it
enters the plan (`quNqb4NzBIw` 42:23–42:56), and that forecasts are
revised as behavior changes the stock policies
(`quNqb4NzBIw` 47:24–47:50).

SSOT: this toolkit owns demand forecasting for planning. The logistics
toolkit (`[LOG]`) references this protocol. It does not duplicate it.

## Inputs

- Demand history per period (same period length as the MPS bucket),
  with promotions, stock-outs, and one-off orders marked.
- Candidate methods (default set below).
- A back-test window: the last periods reserved to score methods.

## Outputs

- Forecast per future period, with the chosen method named.
- Back-test error of the chosen method (MAPE and RMSE).
- Bias note (systematic over- or under-forecasting) and a seasonality
  note when the history shows a recurring pattern.

## Method

1. **Clean the history.** Remove or flag stock-out periods (demand was
   capped by stock, so recorded sales understate demand) and one-off
   bulk orders. state what you removed.
2. **Run candidate methods** on the history:
   - Naive: next period = last period.
   - Simple moving average (SMA-n): mean of the last `n` periods.
   - Weighted moving average (WMA): weights that sum to 1, heaviest on
     the most recent period.
   - Exponential smoothing (SES): `F[t+1] = F[t] + α (A[t] − F[t])`,
     `0 < α < 1`. Higher α reacts faster and trusts recent data more.
   - Seasonal index (when a pattern repeats): forecast = trend/base ×
     seasonal index of that period.
3. **Back-test.** For each method, generate one-step-ahead forecasts for
   the back-test window (each forecast uses only earlier data). Score
   `MAPE = mean(|A − F| / A) × 100` and `RMSE = sqrt(mean((A − F)²))`.
4. **Pick by error, not by taste.** Choose the lowest MAPE (use RMSE as
   tie-break). State the error of every candidate, not only the winner.
5. **Forecast the horizon.** Apply the winner to future periods. Cap
   the forecast horizon at the MPS horizon; far-future single numbers
   without a range are fiction.
6. **Review on a cadence.** Re-run monthly (or per MPS cycle). If bias
   persists (mean error ≠ 0), correct the method or the inputs; do not
   just add a fudge factor. Feed the error size into safety stock in
   the MPS: larger MAPE → larger safety stock.

## Formulas

- SMA-n: `F = (A[t−n+1] + … + A[t]) / n`
- WMA: `F = Σ w[i] × A_i`, with `Σ w[i] = 1`
- SES: `F[t+1] = α × A[t] + (1 − α) × F[t]`
- APE per period: `|A − F| / A × 100`; MAPE = mean of APE.
- RMSE: `sqrt( Σ (A − F)² / n )`

## Worked case (verified)

Demand Jan–Jun: 100, 120, 110, 130, 150, 140. Back-test window:
Apr–Jun. Candidates: 3-period moving average (3MA) and SES with
α = 0.3 (initial forecast F_Jan = 100).

| Month | Actual | 3MA forecast | APE | SES forecast | APE |
|---|---:|---:|---:|---:|---:|
| Apr | 130 | 110.00 | 15.38% | 107.20 | 17.54% |
| May | 150 | 120.00 | 20.00% | 114.04 | 23.97% |
| Jun | 140 | 130.00 | 7.14% | 124.83 | 10.84% |

- 3MA: MAPE = (15.38 + 20.00 + 7.14) / 3 = **14.18%**; RMSE = 21.60.
- SES α=0.3: MAPE = (17.54 + 23.97 + 10.84) / 3 = **17.45%**;
  RMSE = 26.10.

Decision: 3MA wins on both scores. July forecast:

- 3MA: (130 + 150 + 140) / 3 = **140**.
- WMA (0.5, 0.3, 0.2, most recent heaviest): 140×0.5 + 150×0.3 +
  130×0.2 = **141**. The simple 3MA number already won the back-test,
  so the protocol publishes **140** and keeps WMA as the documented
  alternative if a later back-test favors it.

Publish with its error: "July = 140 units (3MA, back-test MAPE 14.2%).
Expected absolute error ≈ ±20 units." That range, not the point number,
sizes safety stock in the MPS.

## Verification checklist

- Every candidate error is printed; the winner is the minimum, with the
  tie-break named.
- Back-test forecasts use only past data (no look-ahead).
- Cleaned periods (stock-outs, one-offs) are listed.
- The published forecast carries method, MAPE, and horizon.

## Anti-patterns

- Picking a method because it is familiar and reporting no error.
- A single future number with no method, no error, and no date.
- Treating a seasonal peak as trend growth (check the seasonality note).
- Averaging forecasts from several methods with no back-test.

## Sources

- `quNqb4NzBIw` (macro-plan V2; PL1#6 mapping) — forecast from history,
  error margin, and accuracy grade: 40:46–42:05; seasonality in the
  history: 42:23–42:56; demand analysis versus forecast comparison:
  46:16–46:23; revision as behavior changes: 47:24–47:50.
- Method formulas (SMA, WMA, SES, MAPE, RMSE): standard forecasting
  method, stated in this protocol. PL1#6 has no local transcript file;
  see evidence.
