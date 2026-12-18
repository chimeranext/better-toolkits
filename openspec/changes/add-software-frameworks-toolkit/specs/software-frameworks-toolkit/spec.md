# Spec Delta — software-frameworks-toolkit

## Purpose

Toolkit nuevo `toolkits/software-frameworks-toolkit/` de frameworks de
programación (Node, React Native, .NET, Webflow). Tiene 6 skills de
build/deploy. Cada skill tiene un protocolo que cita su record `[COD]` de
lenguaje y su baseline `[INF]` de infraestructura por ruta. El protocolo no
duplica esos records. Tampoco duplica los SSOT transversales de otros
toolkits.

## ADDED Requirements

### Requirement: Taxonomía de seis skills por capacidad de stack

El toolkit SHALL contener exactamente las skills `node-build-api`,
`node-deploy-serverless`, `reactnative-build-app`, `dotnet-build-api`,
`dotnet-build-frontend` y `webflow-build-site`, nombradas
`<framework>-<verbo>-<objeto>` con verbos de build/deploy del vocabulario
controlado del macro-plan (§2). Cada skill SHALL constar de un shim SSS en
`skills/<slug>/SKILL.md` y un protocolo en `references/<slug>/protocol.md`.

#### Scenario: Cada capacidad de stack tiene un hogar

- **WHEN** un lector lista `toolkits/software-frameworks-toolkit/skills/`
- **THEN** aparecen las seis carpetas con la nomenclatura anterior

#### Scenario: Skill sin protocolo no pasa el gate

- **WHEN** una skill carece de `references/<slug>/protocol.md` o su shim no
  enlaza a esa ruta con la forma SSS
- **THEN** `check-sss-shims.py` reporta la violación como nueva

### Requirement: Frontera de nombres frente a WAF y a make-no-mistakes

El toolkit SHALL usar como prefijo el framework de programación. Nunca usa
un proveedor cloud como prefijo. Ninguna skill SHALL llamarse `aws-*`,
`azure-*` o `google-*`. Esas revisiones son SSOT de
`well-architected-frameworks-toolkit` y se referencian por puntero. El
README SHALL declarar la frontera. `make-no-mistakes-toolkit` es proceso de
desarrollo. `software-frameworks-toolkit` es conocimiento de stack.
`well-architected-frameworks-toolkit` son frameworks de arquitectura cloud.

#### Scenario: Despliegue serverless sin skill de proveedor

- **WHEN** un agente debe desplegar una API Node serverless
- **THEN** usa `node-deploy-serverless` con el proveedor concreto como input
  de la IaC del repo, sin que exista una skill `aws-deploy-*` en este toolkit

### Requirement: Cada protocolo cita su `[COD]` y su `[INF]`

Cada protocolo SHALL citar por ruta monorepo-relativa el record `[COD]` de
su lenguaje. La ruta es `shared/references/conventions/language/typescript/README.md`
o `.../csharp/README.md`. Cada protocolo SHALL citar al menos un baseline
`[INF]` en `shared/references/conventions/platform/infrastructure/`. Cada
protocolo SHALL derivar sus gates locales de las reglas de esos records. No
SHALL copiar el texto de los records. La skill Webflow SHALL declarar que no
existe record de lenguaje para el builder visual ni para HTML/CSS. La cita
typescript SHALL limitarse al JS embebido.

#### Scenario: Cambio en el record se propaga por referencia

- **WHEN** el record typescript cambia una regla T*
- **THEN** el protocolo que lo cita refleja el cambio sin edición propia,
  porque solo contiene la ruta y la aplicación al stack

### Requirement: Gates, guardrails y evidencia por protocolo

Cada protocolo SHALL declarar un procedimiento paso a paso. SHALL declarar
gates locales ejecutables del stack. SHALL declarar guardrails de secretos
(baseline `secrets-runtime-baseline`: nombres de variables sí, valores nunca
en repo). SHALL declarar un gate humano donde hay despliegue o publicación
(baseline `environments-promotion` / `iac-terraform-baseline`: plan y HITL
sobre el artefacto exacto). SHALL declarar la evidencia que una corrida debe
producir (comandos, salidas, digest/versión del artefacto).

#### Scenario: Secreto en el repo es defecto bloqueante

- **WHEN** un procedimiento encuentra un valor secreto commiteado o impreso
  en un log
- **THEN** el protocolo ordena frenar, rotar según el baseline y registrar
  el hallazgo, no seguir el despliegue

### Requirement: Ningún despliegue no ejecutado se afirma

Ningún protocolo ni artefacto de esta change SHALL afirmar un
build/despliegue/publicación real por stack. Todo smoke no corrido (cuenta
cloud, device/emulador, workspace Webflow, SDK ausente) SHALL declararse
pendiente en el protocolo y en la evidencia.

#### Scenario: SDK .NET ausente en el entorno

- **WHEN** el entorno no tiene SDK de .NET ejecutable
- **THEN** `dotnet-build-api` y `dotnet-build-frontend` declaran su smoke
  pendiente en vez de afirmar un build

### Requirement: Catálogo y metadatos del toolkit

`package.json` SHALL listar en su campo `skills` exactamente las seis
carpetas presentes en disco, con `"source": "chimeranext/better-toolkits"`.
`.claude-plugin/plugin.json` SHALL declarar identidad y versión `0.1.0`.
Esta change SHALL NOT tocar `package.json` de otros toolkits. El registro
en `.claude-plugin/marketplace.json` raíz debe coincidir con la versión del
plugin.

#### Scenario: Catálogo desactualizado falla el gate

- **WHEN** una carpeta de skill existe sin entrada en el catálogo (o al
  revés)
- **THEN** `check-skills-catalog.py` y `validate-skills.py` fallan
