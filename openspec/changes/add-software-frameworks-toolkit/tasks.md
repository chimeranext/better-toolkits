# Tasks — add-software-frameworks-toolkit

## 1. Artefactos OpenSpec

- [x] 1.1 Crear `openspec/changes/add-software-frameworks-toolkit/` con `.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md` y delta `specs/software-frameworks-toolkit/spec.md`
- [x] 1.2 Correr `openspec validate add-software-frameworks-toolkit` y verificar exit 0

## 2. Toolkit: metadatos y README

- [x] 2.1 Crear `toolkits/software-frameworks-toolkit/.claude-plugin/plugin.json` (versión 0.1.0)
- [x] 2.2 Crear `toolkits/software-frameworks-toolkit/package.json` con catálogo de las 6 skills
- [x] 2.3 Crear `toolkits/software-frameworks-toolkit/README.md` con la frontera make-no-mistakes / WAF / assurance / app-gtm y el mapa skill → `[COD]`/`[INF]`

## 3. Skills y protocolos

- [x] 3.1 `node-build-api`: protocolo (typescript T1–T6 + `ci-pipeline-baseline`, `container-image-baseline`, `secrets-runtime-baseline`, `observability-baseline`) y shim SSS
- [x] 3.2 `node-deploy-serverless`: protocolo (typescript + `iac-terraform-baseline`, `environments-promotion`, `secrets-runtime-baseline`) y shim SSS. Proveedor como input, sin skill `aws-*`
- [x] 3.3 `reactnative-build-app`: protocolo (typescript + `ci-pipeline-baseline`, `environments-promotion`, `secrets-runtime-baseline`) y shim SSS
- [x] 3.4 `dotnet-build-api`: protocolo (csharp R1–R5 + `ci-pipeline-baseline`, `container-image-baseline`, `secrets-runtime-baseline`, `observability-baseline`) y shim SSS
- [x] 3.5 `dotnet-build-frontend`: protocolo (csharp R1–R5 + `ci-pipeline-baseline`, `environments-promotion`, `secrets-runtime-baseline`. Publicación deriva a `maui-publishing`) y shim SSS
- [x] 3.6 `webflow-build-site`: protocolo (typescript acotado al JS embebido + `environments-promotion`, `secrets-runtime-baseline`. Hueco de record HTML/CSS declarado) y shim SSS

## 4. Verificación y evidencia

- [x] 4.1 Correr `validate-skills.py`, `check-sss-shims.py`, `check-skills-catalog.py` y `openspec validate`. Registrar comandos y resultados en la evidencia
- [x] 4.2 Verificar toolchains presentes (`node`, `tsc`, `dotnet`) y declarar por skill el smoke pendiente o ejecutado, sin afirmar despliegues
- [x] 4.3 Escribir `evidence/evidence-software-frameworks.md` con archivos cambiados, comandos corridos con exit/resultados, verificación ejecutada e incertidumbres (incluida la dependencia `[INF]` de Wave 1-A)
- [x] 4.4 Commits en grupos lógicos con mensajes validados por `prose_gate.py commit-msg`, staging solo por paths reclamados, sin push
- [x] 4.5 Borrar `subordinate-software-frameworks.md` antes del último commit y verificar `git status` limpio
