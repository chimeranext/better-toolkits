"""Recompute every worked case in the six protocols. Run: python3 cases.py"""

# production-plan-master: weekly MPS, lot multiple 10, safety 30
demand, pab = [100, 120, 110, 90], 80
mps: list[int] = []
for need in demand:
    q = 0
    while pab + q - need < 30:
        q += 10
    pab = pab + q - need
    mps.append(q)
cap = 150 * 0.92 * 0.95 * 0.99
assert mps == [50, 120, 110, 90] and pab == 30, (mps, pab)
assert round(cap, 1) == 129.8
assert 80 + 50 - 30 - 45 == 55  # ATP week 1
print(
    "MPS",
    mps,
    "PAB end",
    pab,
    "C_eff",
    round(cap, 2),
    "loads%",
    [round(m / cap * 100, 1) for m in mps],
    "ATP W1 55",
)

# production-plan-materials: B FOQ100, C/D LFL
assert 220 + 20 - 50 - 100 == 90 and 50 + 100 + 100 - 220 == 30
assert 180 + 20 - 30 == 170
assert 110 + 15 - 70 == 55 and 70 + 55 - 110 == 15 and 90 + 15 - 15 == 90
assert 300 + 30 - 200 == 130 and 200 + 130 - 300 == 30 and 600 + 30 - 30 == 600
print("MRP B/C/D nets OK: B 90->100 (W5), 170->200 (W6); C 55/90; D 130/600")

# demand-forecast-plan: back-test Apr-Jun, 3MA vs SES(a=0.3)
d = [100, 120, 110, 130, 150, 140]
ma = [abs(d[i] - sum(d[i - 3 : i]) / 3) / d[i] * 100 for i in range(3, 6)]  # noqa: E203
F = 100.0
ses: list[float] = []
for i, v in enumerate(d):
    if i >= 3:
        ses.append(abs(v - F) / v * 100)
    F = F + 0.3 * (v - F)
assert round(sum(ma) / 3, 2) == 14.18 and round(sum(ses) / 3, 2) == 17.45
assert (130 + 150 + 140) / 3 == 140.0
assert 140 * 0.5 + 150 * 0.3 + 130 * 0.2 == 141.0
print(
    "FORECAST 3MA MAPE",
    round(sum(ma) / 3, 2),
    "SES MAPE",
    round(sum(ses) / 3, 2),
    "Jul 3MA 140 WMA 141",
)

# costing-process-orders A: job costing, OH rate 40/DLH
assert 4200 + 120 * 25 + 120 * 40 == 12000 and 12000 / 400 == 30.0
assert 3000 + 80 * 25 + 80 * 40 == 8200 and 8200 / 200 == 41.0
assert 12000 + 8200 == 4200 + 3000 + (120 + 80) * 25 + 8000
# B: process costing
assert 9000 / 1000 == 9.0 and 9200 / 920 == 10.0
assert 800 * 19 + (200 * 9 + 120 * 10) == 9000 + 9200 == 18200
assert round((24 - 19) / 24 * 100, 1) == 20.8
print(
    "JOB O1 12000/30.00 O2 8200/41.00; PROCESS transferred 15200 + WIP 3000 = 18200, margin 20.8%"
)

# costing-allocate-abc A: ABC vs traditional; B: purchasing time rate
x_oh = 10 * 500 + 5 * 480 + 900 * 16
y_oh = 50 * 500 + 45 * 480 + 100 * 16
assert (x_oh, y_oh, x_oh + y_oh) == (21800, 48200, 70000)
assert (60000 + x_oh) / 2000 == 40.9 and (24000 + y_oh) / 1000 == 72.2
trad = 70000 / 3000
assert round(60000 / 2000 + trad, 2) == 53.33 and round(24000 / 1000 + trad, 2) == 47.33
assert round(72.2 - (24 + trad), 2) == 24.87
assert 22 * 8 * 60 == 10560 and round(20 * 12000 / 10560, 2) == 22.73
print(
    "ABC X 40.90 Y 72.20; TRAD X 53.33 Y 47.33; subsidy Y 24.87/unit; compras 22.73/compra"
)

# costing-analyze-break-even
assert 48000 / (40 - 25) == 3200 and 3200 * 40 == 128000
assert 4000 * 15 - 48000 == 12000 and (48000 + 18000) / 15 == 4400
wcm = (2 * 12 + 20) / 3
assert round(48000 / wcm) == 3273
assert abs((48000 / wcm * 2 / 3) * 12 + (48000 / wcm * 1 / 3) * 20 - 48000) < 1e-6
print(
    "BE 3200u / 128000; profit@4000 12000; target18000 -> 4400u; mix BE 3273u (P2182 Q1091)"
)

print("ALL CASES PASS")
