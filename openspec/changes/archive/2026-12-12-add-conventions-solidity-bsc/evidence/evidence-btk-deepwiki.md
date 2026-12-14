# Evidence — btk-deepwiki: auditoría DeepWiki `argotorg/solidity` contra el record `platform/solidity-bsc`

Fecha: 2026-12-12. Rama: `platform/solidity-bsc` (Draft PR #199). Sin commit ni push.

Pregunta respondida con trabajo: qué faltaba documentar en el record desde las
secciones DeepWiki 5.1/5.2/5.3/5.4/6.2/7.2/7.4 de `argotorg/solidity`.
Respuesta corta: faltaban (B1) el pin del optimizador/`via_ir` en R2, (B2) una
regla de propiedades fuzz/invariant y una de replay/fork como gate, y (B3) en
GATES la paridad de versión de forge CI==local y el gate de análisis estático.
La infra interna del compilador (5.1, 7.4) no se copia: se mapea al consumidor
o se declara N/A en la tabla de equivalencias del record.

## Método

- DeepWiki vía MCP oficial (`read_wiki_structure("argotorg/solidity")` +
  `ask_wiki_question` por tema), en esta sesión. El fetch web directo a esas
  páginas devuelve HTTP 429 desde este host (verificado por el controller el
  2026-12-12; no reintentado aquí por instrucción expresa de usar el MCP).
  Por contrato, DeepWiki queda citado en el record solo como fuente `listed`
  (S15) con la nota del 429: ninguna RULE nueva se apoya en contenido DeepWiki,
  sino en las fuentes oficiales de abajo. Las respuestas MCP se guardan aquí
  como evidencia de la auditoría, no como fuente normativa.
- Oficial Solidity: fetch directo de `docs.soliditylang.org/en/latest/using-the-compiler.html` (OK).
- Foundry Book vía Context7 (`/foundry-rs/book`): fuzz testing, invariant
  testing, fork testing y config de optimizer/`via_ir` (OK).
- Slither: fetch directo del repo `crytic/slither` (OK; README: static
  analyzer, `slither .`, integración CI).

## Estructura devuelta por `read_wiki_structure`

Sección 5 Testing Framework (5.1 Test Infrastructure, 5.2 Semantic Testing
System, 5.3 EVM Simulation for Testing, 5.4 Fuzzing and Property Testing),
6.2 CI/CD Pipeline, 7.2 Command Line Testing and Analysis,
7.4 Yul Optimizer Phaser Tool. Confirma la existencia de las secciones pedidas
y de 5.4, que el usuario no había listado.

## Por tema: pregunta MCP, respuesta (resumen fiel), fuente oficial, decisión

### 5.1 Test infrastructure

- Pregunta MCP: qué infra de test tiene el repo del compilador (lenguajes,
  frameworks, runners, directorios) y qué mapea a `forge test` para el consumidor.
- Respuesta MCP: runners nativos en C++ con CMake (`soltest` con Boost.Test
  para unit tests; `isoltest` interactivo con suites registradas); suites en
  árboles `test/libsolidity`, `test/libyul`, `test/libevmasm`. Lo reutilizable
  por un consumidor es solo el rol de runner de casos (`isoltest` ≈ `forge test`
  en función), no la implementación ni los fixtures.
- Fuente oficial usada: ninguna necesaria para la decisión; Foundry Book
  (S12/S13) sostiene el lado consumidor.
- Decisión: N/A en el record (infra interna de solc); sin regla nueva.

### 5.2 Semantic testing system

- Pregunta MCP: cómo funcionan los semantic tests (formato, `isoltest`,
  expectations, gas) y cuál es el equivalente de consumidor.
- Respuesta MCP: un `.sol` con comentarios finales que `parseExpectations()`
  convierte en llamadas ordenadas con expectativas (retorno, éxito/revert,
  efectos como eventos); `SemanticTest::run()` compila/despliega y ejecuta en
  legacy y/o Yul (y opcionalmente SSA CFG), con gas por modo registrado.
  Aclara que el material no muestra un sistema consumidor de replay/fork.
- Fuente oficial usada: Foundry Book fork testing (S13) para el lado consumidor.
- Decisión: regla nueva R13 (replay/fork pineado a bloque contra BSC) como
  análogo de consumidor; el sistema semántico interno no se reutiliza tal cual.
  Ojo: R13 se apoya en Foundry, no en esta sección.

### 5.3 EVM simulation for testing

- Pregunta MCP: qué simulación EVM usan los tests del compilador y su
  equivalencia con anvil/fork de Foundry.
- Respuesta MCP: `test/EVMHost` + `ExecutionFramework` sobre **evmone** vía
  EVMC; el host simulado aporta estado/callbacks y la VM ejecuta bajo la
  revisión EVM elegida. Aclara que conceptualmente se parece más a `forge test`
  contra una EVM in-memory con host mockeado que a anvil como nodo RPC, y que
  no es un fork de cadena viva. El intérprete Yul de fuzzing es una ruta distinta.
- Fuente oficial usada: Foundry Book (S12/S13) para el equivalente consumidor.
- Decisión: fila de equivalencia «EVM de forge (in-memory) + fork BSC (R13);
  host interno no reutilizable». Sin regla propia nueva (lo cubren R12/R13).

### 5.4 Fuzzing and property testing

- Pregunta MCP: qué fuzzing/property testing usa el compilador y su equivalente
  Foundry para contratos del consumidor.
- Respuesta MCP: fuzzers guiados por cobertura (AFL `solfuzzer`, harnesses
  libFuzzer de OSS-Fuzz) y property tests internos de Google FuzzTest sobre
  algoritmos del compilador; SMTChecker es verificación formal aparte, no
  fuzzing de inputs. El equivalente de consumidor es el fuzz/invariant de
  Foundry a nivel de contrato.
- Fuente oficial usada: Foundry Book fuzz + invariant (S12): `testFuzz_*` con
  parámetros, `vm.assume`/`bound`, `[fuzz] runs` (default 256) y `seed`;
  `invariant_*` con `targetContract`/`targetSelector` y patrón handler;
  advertencia de que el seed solo no garantiza mismos inputs sin pinear versión
  de forge, código, config y corpus.
- Decisión: regla nueva R12 (propiedades fuzz/invariant para las reglas puras
  ya existentes: R1, R7, R10, determinismo).

### 6.2 CI/CD pipeline

- Pregunta MCP: qué CI usa `argotorg/solidity` y qué mapea a paridad de
  toolchain para el consumidor.
- Respuesta MCP: CircleCI lleva la matriz principal build/test (Linux, ARM,
  macOS, Windows, Emscripten, sanitizers, fuzzing, checks varios) vía scripts
  del repo; GitHub Actions solo reconstruye/testea imágenes Docker de
  dependencias con digest pineado. Sugiere pinnear toolchain vía imágenes
  versionadas por digest en vez de asumir herramientas del host.
- Fuente oficial usada: ninguna de DeepWiki; el gate se formula como regla de
  consumidor (versión de forge pineada e idéntica CI==local, nunca `latest`).
- Decisión: N/A como pipeline ajeno; gate nuevo de paridad de toolchain en
  GATES del record.

### 7.2 Command-line testing and analysis

- Pregunta MCP: qué testing/análisis por CLI provee solc y su mapeo a gates
  de consumidor.
- Respuesta MCP: tres rutas propias — `isoltest` (interactivo, actualiza
  expectations), `soltest` (suite Boost) y `test/cmdlineTests.sh` (ejercita
  el ejecutable `solc` end-to-end: stdout/stderr/exit codes). No establece un
  gate `forge test` ni análisis estático del lado consumidor.
- Fuente oficial usada: Slither (S14) para el gate de análisis estático
  (`slither .`, integración CI); Foundry Book (S12) para `forge test`.
- Decisión: equivalencia a gates CLI del consumidor y gate nuevo de análisis
  estático en GATES (exclusiones solo justificadas y documentadas).

### 7.4 Yul optimizer phaser tool

- Pregunta MCP: qué es Phaser y su relevancia para el consumidor frente a
  pinnear la configuración del optimizador.
- Respuesta MCP: `yul-phaser` es una herramienta interna que busca secuencias
  de pasos del optimizador Yul con un algoritmo genético; es de descubrimiento/
  tuning, no reemplaza configurar el compilador. Para pinnear una secuencia
  elegida se usa `--yul-optimizations`; los builds normales conservan la
  secuencia built-in. El orden de pasos afecta la salida y una secuencia buena
  para un set de programas puede no generalizar.
- Fuente oficial usada: Solidity docs (S11): `settings.optimizer.enabled`
  (default false), `runs` (default 200), `details` (incl. `yul`,
  `yulDetails.stackAllocation`, `yulDetails.optimizerSteps`) y
  `settings.viaIR` (default false), registrados en metadata; Foundry Book:
  claves `optimizer`, `optimizer_runs`, `via_ir` y tabla `optimizer_details`.
- Decisión: N/A como herramienta interna; R2 extendida (pin de `optimizer`,
  `optimizer_runs` y `via_ir` explícitos, y de `optimizer_details` si se toca).

## Cambios aplicados (solo archivos claimed)

- `shared/references/conventions/platform/solidity-bsc/README.md`: versión
  0.1.0 → 0.2.0 (minor: obligaciones nuevas sin romper las existentes; status
  sigue `draft`); GOAL con optimizer/`via_ir`; fuentes S11–S15; R2 extendida;
  R12 y R13 nuevas; contraejemplos toml/solidity/bash; sección nueva
  «Internals del repo del compilador (no aplican al consumidor)» con la tabla
  5/5.1/5.2/5.3/5.4/6.2/7.2/7.4; GATES con paridad forge CI==local, análisis
  estático y job de fork separado; LESSON L3; addendum fechado al RECEIPT
  (receipt histórico intacto).
- `shared/references/conventions/_dogfood/solidity-bsc/foundry.toml`: pin
  `optimizer = true`, `optimizer_runs = 200`, `via_ir = false` (antes implícito:
  `forge config` mostraba `optimizer = false`, `optimizer_runs = 200`,
  `via_ir = false` por default).
- `shared/references/conventions/_dogfood/solidity-bsc/SHA256SUMS`: hash de
  `foundry.toml` actualizado.
- `shared/references/conventions/_dogfood/solidity-bsc/receipt.md`: addendum
  fechado (receipt histórico intacto).
- `openspec/changes/add-conventions-solidity-bsc/references.md`: filas S11–S15
  con método y fecha; DeepWiki `listed` con nota del 429.
- `openspec/changes/add-conventions-solidity-bsc/tasks.md`: task 2.3 marcada.
- Esta evidencia: `openspec/changes/add-conventions-solidity-bsc/evidence/evidence-btk-deepwiki.md`.

## Comandos corridos y resultados

Todos en el dogfood (cwd `_dogfood/solidity-bsc/`, forge en PATH), 2026-12-12:

- `forge config` (antes del pin): `optimizer = false`, `optimizer_runs = 200`,
  `via_ir = false`, `evm_version = "paris"`, `solc = "0.8.39"`.
- `forge build` (tras el pin): exit 0 — «Compiling 2 files with Solc 0.8.39».
- `forge test -vv` (tras el pin): exit 0 — 4 passed, 0 failed.
- `forge config` (tras el pin): `optimizer = true`, `optimizer_runs = 200`,
  `via_ir = false`.
- `forge build` + `forge test -vv` (re-verificación final): exit 0 / exit 0 (4/4).
- `sha256sum -c SHA256SUMS`: exit 0 (5 archivos OK) tras actualizar el hash.
- `openspec validate add-conventions-solidity-bsc --type change --no-interactive`:
  exit 0 («is valid»; dos avisos preexistentes sobre reglas de otro artefacto,
  ajenos a este cambio).
- Grep sobre el diff: sin rutas fuera del repo, sin exclusiones silenciosas
  (la única mención a exclusiones es la regla que exige justificarlas).
- `git status`: solo archivos claimed modificados + esta evidencia nueva; los
  artefactos ajenos de MUI/Next.js quedaron intactos y sin trackear.

`git diff --stat` (archivos trackeados): 6 files changed, 131 insertions(+),
11 deletions(-) — references.md +5, tasks.md +7, SHA256SUMS 1 línea,
foundry.toml +3, receipt.md del dogfood +8, README del record +117/−11 aprox.
Esta evidencia es el único archivo nuevo.

## Incertidumbre residual

- DeepWiki: el fetch web directo dio 429 (controller, 2026-12-12); esta sesión
  usó el MCP oficial, cuyas respuestas son resúmenes generados sobre el repo.
  Por eso el record cita DeepWiki solo como `listed` (S15) y ninguna RULE
  descansa en él: R2←S11, R12←S12, R13←S13, análisis estático←S14.
- 5.2/5.3 matizan el contrato: el sistema semántico del compilador no es un
  fork de cadena viva y su EVM simulada se parece a la in-memory de forge más
  que a un nodo anvil. R13 (fork BSC) se justifica con Foundry Book, no con
  DeepWiki; la tabla del record lo refleja así.
- R12/R13 y los gates nuevos (paridad forge, Slither, job de fork) quedan como
  reglas escritas: no se ejercitaron en el dogfood (sin forge-std/Soldeer ni
  fork en esta pasada) y Slither no se ejecutó localmente (se verificó su
  README/comando `slither .` por fetch). El pin de optimizer sí se ejercitó
  (build/test/config verdes arriba).
- La versión 0.2.0 es juicio minor según precedente `_template`/`platform/*`
  (agrega obligaciones sin invalidar las existentes); el controller puede
  ajustarla a patch si prefiere otro criterio. Status sigue `draft`.
