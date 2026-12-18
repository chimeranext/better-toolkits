# Proposal — add-software-frameworks-toolkit

Change ID: `add-software-frameworks-toolkit`

## Why

Fase 6.2 del macro-plan (`~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md` §5).
Los puestos de desarrollo por stack siguen en estado **Parcial** (§3):
1 Back-End Node, 17 React Native, 26 Back-End .NET, 27 Front-End .NET, 29 Webflow.
La auditoría §4 marca `[DEV]` como gap por stack.
`asp.net`/`webflow`/`amplify` tienen 0 skills.
`react-native` tiene 1 skill tangencial.
Flutter ya está cubierto.

Falta el conocimiento de *framework de programación* para construir sobre esos stacks.
Ese conocimiento se apoya en los records existentes.
Los records `[COD]` viven por lenguaje en
`shared/references/conventions/language/{typescript,csharp}/` (Fase 6.1).
Los records `[INF]` de infraestructura viven en
`shared/references/conventions/platform/infrastructure/` (Wave 1-A, Fase 6.0).
Ambos ya están en `dev`.

Esta change crea el toolkit nuevo `software-frameworks-toolkit` con 6 skills.
Cada skill cubre una capacidad de stack.
Cada skill tiene un protocolo que cita su record `[COD]` y el baseline `[INF]` aplicable.

## What Changes

- Nuevo toolkit `toolkits/software-frameworks-toolkit/`:
  `.claude-plugin/plugin.json`, `package.json` con el catálogo de skills,
  y `README.md`.
  El README declara la frontera de nombres frente a `make-no-mistakes-toolkit`
  (proceso) y `well-architected-frameworks-toolkit` (proveedores cloud).
- 6 skills. Cada skill tiene un shim SSS en `skills/<slug>/SKILL.md` y un
  protocolo en `references/<slug>/protocol.md`.

  | Skill | Puesto (§3) | Record `[COD]` | Baseline `[INF]` primario |
  |---|---|---|---|
  | `node-build-api` | 1 | typescript | `ci-pipeline-baseline` |
  | `node-deploy-serverless` | 1 (Amplify/Lambda/S3/Cognito, cuerpo) | typescript | `iac-terraform-baseline` |
  | `reactnative-build-app` | 17 | typescript | `ci-pipeline-baseline` |
  | `dotnet-build-api` | 26 | csharp | `ci-pipeline-baseline` |
  | `dotnet-build-frontend` | 27 (.NET MAUI) | csharp | `ci-pipeline-baseline` |
  | `webflow-build-site` | 29 | typescript (solo JS embebido. Ver incertidumbre) | `environments-promotion` |

- Registro del toolkit en `.claude-plugin/marketplace.json` raíz con versión 0.1.0.

## Capabilities

### New Capabilities

- `software-frameworks-toolkit`: conocimiento de frameworks de programación
  (Node, React Native, .NET, Webflow) para construir y desplegar
  hello-services por stack.
  Cada protocolo usa el record `[COD]` del lenguaje y el baseline `[INF]`
  aplicable.
  El toolkit declara una frontera de nombres explícita.
  Esa frontera separa proceso (`make-no-mistakes`), proveedores cloud (WAF)
  y transversales (assurance / app-gtm-release).

### Modified Capabilities

- `marketplace`: se agrega la entrada `software-frameworks-toolkit` 0.1.0 en
  `.claude-plugin/marketplace.json`. No se modifica ningún otro toolkit.

## Impact

- Paths tocados: `openspec/changes/add-software-frameworks-toolkit/**`,
  `toolkits/software-frameworks-toolkit/**` y `.claude-plugin/marketplace.json`.
- Non-goals: skills IoT (Wave 3 `iot-toolkit`, Fase 6.3).
  Non-goal: skills por proveedor cloud.
  Los prefijos `aws-*`/`azure-*`/`google-*` son exclusivos de
  `well-architected-frameworks-toolkit`.
  Non-goal: el puesto DevOps 25.
  Se reparte a WAF/assurance según Fase 6.2 y no vive acá.
  Non-goal: publicación en tiendas.
  SSOT es `cicd-setup`/`maui-publishing` en app-gtm-release.
  Non-goal: `package.json` de otros toolkits.
- Despliegues no ejecutados: ningún protocolo ni la evidencia afirma un
  build/despliegue real por stack.
  Cada smoke no corrido se declara pendiente en su protocolo y en
  `evidence/evidence-software-frameworks.md`.
- Éxito verificable: `openspec validate add-software-frameworks-toolkit` pasa.
  `validate-skills.py`, `check-sss-shims.py` y `check-skills-catalog.py`
  pasan sobre el toolkit.
  Cada protocolo cita su `[COD]` y su `[INF]` por ruta.
  El catálogo `package.json` coincide con las carpetas en disco.
