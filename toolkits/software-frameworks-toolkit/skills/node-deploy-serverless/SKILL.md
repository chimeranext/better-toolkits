---
name: node-deploy-serverless
version: 0.1.0
description: >
  Deploys a Node API in serverless shape (functions, artifact storage,
  hosted frontend/auth) through the consuming repo's own IaC: pinned
  tool versions, reviewable plan before apply, dev to staging to prod
  promotion of the same artifact, HITL before production, rollback by
  redeploying the previous version. Use when the user asks to "deploy
  serverless", "desplegar en serverless", "subir la API a Lambda/
  Amplify", or "promover a producción". The cloud provider is an input
  of the repo IaC, never a skill prefix here (aws-*/azure-*/google-*
  belong to WAF).
---

# node-deploy-serverless

Read and follow [`references/node-deploy-serverless/protocol.md`](../../references/node-deploy-serverless/protocol.md) (protocol SSOT). Scope: deploy a gated Node API in serverless shape under the [COD] typescript record and the [INF] iac-terraform/environments-promotion/secrets baselines, with plan-before-apply, human approval on the exact production plan, and rollback declared before the first apply; no deployment is claimed unless the protocol evidence was produced by a real run.
