# Proposal — add-software-frameworks-toolkit

Change ID: `add-software-frameworks-toolkit`

## Why

Fase 6.2 del macro-plan (`~/Escritorio/MACRO-PLAN-puestos-bots-y-toolkits.md` §5):
los puestos de desarrollo por stack (1 Back-End Node, 17 React Native,
26 Back-End .NET, 27 Front-End .NET, 29 Webflow) hoy son **Parcial** (§3) y la
auditoría §4 marca `[DEV]` como gap por stack (`asp.net`/`webflow`/`amplify` = 0,
`react-native` = 1 tangencial; Flutter ya está cubierto). Falta el conocimiento
de *framework de programación* para construir sobre esos stacks, apoyado en los
records que ya existen: `[COD]` por lenguaje
(`shared/references/conventions/language/{typescript,csharp}/`, Fase 6.1) y
`[INF]` de infraestructura (Wave 1-A, Fase 6.0).

Esta change crea el toolkit nuevo `software-frameworks-toolkit` con 6 skills,
una por capacidad de stack, cada una con protocolo que cita su record `[COD]`
y el baseline `[INF]` que le aplica.

## What Changes

- Nuevo toolkit `toolkits/software-frameworks-toolkit/`:
  `.claude-plugin/plugin.json`, `package.json` con el catálogo de skills,
  `README.md` con la frontera de nombres frente a `make-no-mistakes-toolkit`
  (proceso) y `well-architected-frameworks-toolkit` (proveedores cloud).
- 6 skills (shim SSS en `skills/<slug>/SKILL.md` + protocolo en
  `references/<slug>/protocol.md`):

  | Skill | Puesto (§3) | Record `[COD]` | Baseline `[INF]` primario |
  |---|---|---|---|
  | `node-build-api` | 1 | typescript | `ci-pipeline-baseline` |
  | `node-deploy-serverless` | 1 (Amplify/Lambda/S3/Cognito, cuerpo) | typescript | `iac-terraform-baseline` |
  | `reactnative-build-app` | 17 | typescript | `ci-pipeline-baseline` |
  | `dotnet-build-api` | 26 | csharp | `ci-pipeline-baseline` |
  | `dotnet-build-frontend` | 27 (.NET MAUI) | csharp | `ci-pipeline-baseline` |
  | `webflow-build-site` | 29 | typescript (solo JS embebido; ver incertidumbre) | `environments-promotion` |

## Capabilities

### New Capabilities

- `software-frameworks-toolkit`: conocimiento de frameworks de programación
  (Node, React Native, .NET, Webflow) para construir y desplegar hello-services
  por stack contra el record `[COD]` del lenguaje y el baseline `[INF]`
  aplicable, con frontera de nombres explícita frente a proceso
  (`make-no-mistakes`), proveedores cloud (WAF) y transversales (assurance /
  app-gtm-release).

### Modified Capabilities

- (ninguna: no se toca ningún toolkit existente ni `marketplace.json` raíz;
  el registro en marketplace lo hace el controlador en la integración)

## Impact

- Paths tocados: `openspec/changes/add-software-frameworks-toolkit/**` y
  `toolkits/software-frameworks-toolkit/**` únicamente.
- Non-goals: skills IoT (Wave 3 `iot-toolkit`, Fase 6.3); skills por proveedor
  cloud (`aws-*`/`azure-*`/`google-*` son exclusivos de
  `well-architected-frameworks-toolkit`); el puesto DevOps 25 (se reparte a
  WAF/assurance según Fase 6.2, no vive acá); publicación en tiendas
  (SSOT `cicd-setup`/`maui-publishing` en app-gtm-release); `package.json` de
  otros toolkits; `marketplace.json` raíz.
- Despliegues no ejecutados: ningún protocolo ni la evidencia afirma un
  build/despliegue real por stack. Cada smoke no corrido se declara pendiente
  en su protocolo y en `evidence/evidence-software-frameworks.md`.
- Éxito verificable: `openspec validate add-software-frameworks-toolkit` pasa;
  `validate-skills.py`, `check-sss-shims.py` y `check-skills-catalog.py` pasan
  sobre el toolkit; cada protocolo cita su `[COD]` y su `[INF]` por ruta; el
  catálogo `package.json` coincide con las carpetas en disco.
