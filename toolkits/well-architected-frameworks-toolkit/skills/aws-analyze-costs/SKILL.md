---
name: aws-analyze-costs
version: 0.1.0
description: >
  Analyzes actual AWS spend from billing sources. Queries exported cost
  data, reconciles estimate against actuals, and flags anomalies, idle
  resources, and commitment gaps. Use when the user asks for "AWS actual
  costs", "cost analysis", "gasto real en AWS", or "análisis de costos
  cloud". Needs billing-account read access. Stub scaffold.
---

# aws-analyze-costs

Read and follow [`references/aws-analyze-costs/protocol.md`](../../references/aws-analyze-costs/protocol.md) (protocol SSOT). Scope: AWS actual spend analysis from billing exports (estimate-vs-actual variance, anomalies, idle resources) (stub scaffold).
