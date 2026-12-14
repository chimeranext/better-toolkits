# Subordinate — Crear el toolkit `hide-and-seek-toolkit` (reversing de código ofuscado)

## Goal
Crear un toolkit nuevo en este monorepo worktree: `toolkits/hide-and-seek-toolkit/`,
que documente técnicas de **ofuscación (hide)** y su reverso (**seek**:
deobfuscación/análisis de código protegido) como capacidad reusable para
trabajo de ingeniería inversa autorizado sobre software propio o con permiso.

## Repo path / base
- Este worktree (raíz del contrato): cwd al arrancar.
- Rama: `hide-and-seek-toolkit` desde `origin/main`.
- Espejar convenciones de toolkits existentes: inspeccioná primero la estructura de
  `toolkits/make-no-mistakes-toolkit/` (skills/ con SKILL.md shim delgado +
  `references/<skill>/protocol.md` como SSOT según SSS) y de un toolkit chico
  adicional si hace falta. Frontmatter y estilo de los SKILL.md vecinos mandan.

## Fuentes (únicas. Fetch con webfetch/Scrapling; documentar fecha y qué aporta cada una)
1. https://github.com/morluto/awesome-reverse-engineering/blob/main/README.md
   (índice maestro: managed code, strings, decompiladores por plataforma)
2. https://github.com/hktalent/MyDocs/blob/main/Ferib%3A%20Reversing%20Common%20Obfuscation%20Techniques.md
3. https://www.sentinelone.com/cybersecurity-101/cybersecurity/Obfuscation-Cybersecurity/
   — URL exacta pedida por el controlador:
   https://www.sentinelone.com/cybersecurity-101/cybersecurity/Obfuscation-Cyber-Security/
4. https://www.preemptive.com/blog/code-obfuscation-techniques/
5. https://www.guardsquare.com/blog/decompiling-obfuscated-android-applications
6. https://www.elastic.co/security-labs/threat-command/llm-reversing-vs-llm-obfuscation
7. https://neil-fox.github.io/Reverse-Engineering-Obfuscated-Code/
8. https://publications.sba-research.org/publications/Code_Obfuscation_CameraReady.pdf (PDF: markitdown vía uvx o pdftotext)
9. https://pub.dev/packages/stealth_enum
10. https://github.com/aslamambiloly/stealth_enum_workspace

## Entregables (solo dentro de este worktree)
1. `toolkits/hide-and-seek-toolkit/README.md` — propósito (hide: técnicas de
   ofuscación/protección; seek: cómo revertirlas con método), cuándo usarlo y
   cuándo no, nota de autorización/ética (solo análisis autorizado), mapa del toolkit.
2. `toolkits/hide-and-seek-toolkit/skills/hide-and-seek/SKILL.md` — shim delgado:
   frontmatter (name/description con triggers de uso, estilo de los vecinos) +
   referencia al protocolo.
3. `toolkits/hide-and-seek-toolkit/references/hide-and-seek/protocol.md` — protocolo
   completo, con secciones como mínimo:
   - Taxonomía hide: renombrado de identificadores, cifrado de strings, control-flow
     flattening, reflexión/carga dinámica, packers y protectores comerciales,
     chequeos anti-tamper (firma/instalador/licencia de plataforma, genérico),
     ofuscación por IA contra análisis con LLM.
   - Detección/triaje: señales por tipo de artefacto (Android/managed,
     bundles JS, binarios Dart/AOT) y herramientas por plataforma del índice de la fuente 1.
   - Workflow seek: inventario/hash del artefacto, metadatos/entrypoints, strings,
     decompilación managed-code, instrumentación dinámica, reconstrucción de
     semántica; evidencia reproducible (offsets, símbolos, comandos).
   - Caso Dart/Flutter: enums y nombres ofuscados (fuentes 9–10) sin prometer
     deofuscación total de AOT.
   - Límites y seguridad: no ejecutar muestras no confiables fuera de sandbox,
     no eludir protecciones sobre software sin autorización.
   - Bibliografía anotada: las 10 fuentes con qué aporta cada una.
4. Registro del toolkit: determiná cómo se registran los toolkits existentes
   (marketplace.json, catálogos, scripts de validación en `scripts/ci/`).
   Si el patrón es claro, registralo siguiendo el patrón exacto (incluido bump
   de versión si la política SemVer del repo lo exige para toolkits nuevos).
   Si no es claro, NO inventes: dejá el toolkit creado y reportá los pasos de
   registro pendientes con evidencia de dónde miraste.
5. OpenSpec: verificá si el repo exige un change en `openspec/` para toolkits
   nuevos (mirando cambios recientes). Si aplica, creá el mínimo siguiendo la
   plantilla vigente; si no aplica, decilo con evidencia en tu reporte.

## Fuera de alcance
- Commits y pushes (los hace el controlador tras revisar el diff).
- Tocar toolkits/standards existentes (solo lectura como plantilla).
- Descargar o ejecutar muestras de código no confiables; solo lectura de docs/repos públicos.
- Inventar capacidades/herramientas que las fuentes no respalden.

## Evidencia esperada en tu reporte final
- Archivos creados/modificados (rutas exactas).
- Comandos de validación corridos y resultados (scripts de catálogo del repo si existen;
  al menos un chequeo de que el árbol nuevo es coherente con los vecinos).
- Fuentes efectivamente leídas vs. no alcanzables (con el error exacto).
- Incertidumbres y decisiones de diseño que requieran ruling del controlador.

## Stopping conditions
- Una fuente es inalcanzable/paywall: documentala y seguí con el resto.
- La convención de registro de toolkits es ambigua: no improvises registro;
  reportá la ambigüedad con las rutas comparadas.
- Cualquier edición fuera de `toolkits/hide-and-seek-toolkit/` (+ registro/OpenSpec
  según el punto 4–5): parar y reportar en vez de expandir alcance.
