# software-frameworks-toolkit

Status: **scaffold 0.1.0** — six skills with full protocols. Build/deploy
smokes against real accounts, devices, or workspaces are declared pending
per protocol; nothing here claims an executed deployment.

Programming-framework knowledge: how to build and deploy on Node,
React Native, .NET, and Webflow. Each protocol composes two records by
path reference (it never copies them):

- **[COD]** the language convention record in
  `shared/references/conventions/language/<lang>/` (`typescript` T1–T6,
  `csharp` R1–R5).
- **[INF]** the infrastructure baseline in
  `shared/references/conventions/platform/infrastructure/`
  (`ci-pipeline-baseline`, `iac-terraform-baseline`,
  `container-image-baseline`, `environments-promotion`,
  `secrets-runtime-baseline`, `observability-baseline`).

## Name frontier (read this first)

Three different things share the word "frameworks" in this monorepo:

| Toolkit | "Frameworks" means | Owns |
| --- | --- | --- |
| `make-no-mistakes-toolkit` | the disciplined dev lifecycle | process: OpenSpec pipeline, implement/review/dogfood |
| `software-frameworks-toolkit` (this one) | programming frameworks/stacks | stack knowledge: how to build on Node, React Native, .NET, Webflow |
| `well-architected-frameworks-toolkit` | cloud architecture frameworks | providers: Azure/AWS/Google Well-Architected pillars |

**Namespace rule:** the prefixes `aws-`, `azure-`, and `google-` are
exclusive to `well-architected-frameworks-toolkit`. Skills here are
prefixed by the programming framework (`node-`, `reactnative-`,
`dotnet-`, `webflow-`), never by a cloud provider. A provider is an
input of the consuming repo's IaC, referenced — never enumerated — here.
That is why the DevOps role (macro-plan puesto 25) does not live in this
toolkit: it splits to WAF (`aws-deploy-terraform`,
`azure-deploy-devops`) and assurance (`gitlabci-pipeline-ops`).

Cross-references (SSOT elsewhere, pointer only):

- Flutter/Dart stacks → `flutter-*` in assurance-toolkit.
- App publishing and store CI, MAUI platform publishing → `cicd-setup`
  and `maui-publishing` in app-gtm-release-toolkit.
- Testing, security, liveness, SRE transversals → assurance-toolkit
  (its `code-conventions-audit` consumes `[COD]`/`[INF]` warn-no-block).
- IoT stacks (balena, Node-RED, MQTT) → `iot-toolkit`, a separate
  toolkit by tool nature (macro-plan Fase 6.3).

## Skills

| Skill | Stack capability | `[COD]` record | `[INF]` baselines |
| --- | --- | --- | --- |
| `node-build-api` | TypeScript Node HTTP API: scaffold, typecheck, test, local health smoke, container shape | `language/typescript` | `ci-pipeline-baseline`, `container-image-baseline`, `secrets-runtime-baseline`, `observability-baseline` |
| `node-deploy-serverless` | Deploy that API as functions + static/storage + hosted auth via the repo's IaC: plan, HITL, promote, rollback | `language/typescript` | `iac-terraform-baseline`, `environments-promotion`, `secrets-runtime-baseline`, `ci-pipeline-baseline` |
| `reactnative-build-app` | React Native (TypeScript) app: frozen install, typecheck, tests, JS bundle, per-platform build evidence | `language/typescript` | `ci-pipeline-baseline`, `environments-promotion`, `secrets-runtime-baseline` |
| `dotnet-build-api` | .NET HTTP API: locked restore, analyzers as errors, format verify, tests, local health smoke | `language/csharp` | `ci-pipeline-baseline`, `container-image-baseline`, `secrets-runtime-baseline`, `observability-baseline` |
| `dotnet-build-frontend` | .NET MAUI frontend: locked restore, per-target-framework build, tests; store publishing derives to app-gtm | `language/csharp` | `ci-pipeline-baseline`, `environments-promotion`, `secrets-runtime-baseline` |
| `webflow-build-site` | Webflow site: inventory, staging-first build, embedded JS under the typescript record, HITL publish, rollback snapshot | `language/typescript` (embedded JS only; no language record exists for the visual builder or HTML/CSS) | `environments-promotion`, `secrets-runtime-baseline` |

## Layout

- `skills/<slug>/SKILL.md` — SSS slim shim (frontmatter + title + one
  pointer paragraph).
- `references/<slug>/protocol.md` — protocol SSOT per skill: scope,
  frontier, procedure, `[COD]`/`[INF]` map, gates, guardrails, evidence,
  and declared smoke status.
- `.claude-plugin/plugin.json`, `package.json` — identity, version, and
  the skills catalog (must match the folders on disk).

## How to use

1. Open the skill shim; it points to its protocol.
2. Read the protocol's `[COD]` and `[INF]` records by path before acting.
3. Run the declared local gates in the consuming repo. Collect the
   evidence the protocol names (commands, outputs, artifact digest or
   version). A deploy or publish step runs only behind its HITL gate.
4. Anything transversal (test strategy, security gates beyond the
   records, store submission) hands off to the SSOT named in the
   protocol's frontier section.
