# Agent secret store — protocol SSOT

Una sola tienda de secretos multi-harness, config no-secreta de providers, y
el mismo reparto **TOML committable + dotenv solo secretos** para stacks
locales de cada repo.

| Archivo | Contenido | Permisos |
| --- | --- | --- |
| `~/.agents/secrets.env` | valores secretos (`export NAME=value`) | `0600`, mismo dueño |
| `~/.agents/llm-providers.toml` | providers, ranking, `env_path` | no secreto |
| `config/local-stack.toml` (ejemplo de repo) | puertos, URLs, buckets, `*_env` | no secreto, en git |
| `.env.secrets` (ejemplo de repo) | JWT, DB, claves S3, API keys | `0600`, gitignored |

Ningún harness (Claude Code, Cursor, OpenCode) lee secretos desde otro archivo.

## 1. `secrets.env` (secreto)

- Formato dotenv: una línea `export NAME=value` o `NAME=value` por variable.
- Comentarios con `#`. El loader no ejecuta shell.
- Debe existir, pertenecer al usuario actual y tener modo `0600` exacto.
- Nunca va al repo; nunca se imprime su contenido.

## 2. `llm-providers.toml` (no secreto)

Ejemplo completo: `llm-providers.example.toml` (en esta misma carpeta).

```toml
[secrets]
env_path = "~/.agents/secrets.env"

[models]

[[models.ranking]]
provider = "openrouter"
model = "nvidia/nemotron-3.5-lightning:free"

[models.providers.openrouter]
base_url = "https://openrouter.ai/api/v1"
api_key_env = "OPENROUTER_API_KEY"
```

Reglas del schema:

- `[secrets].env_path` es obligatorio; `~` se expande. Si falta, el loader falla
  cerrado.
- Cada provider con credencial declara `api_key_env` (nombre de variable de
  entorno, nunca valor). Un `api_key` literal en el TOML es error.
- `[[models.ranking]]` es array of tables con `provider` y `model` explícitos.
  `provider` debe existir en `[models.providers.*]`; `model` no puede estar
  vacío. El mismo modelo servido por dos providers son dos entradas.
- Métricas opcionales: solo OpenRouter publica throughput medido
  (`throughput_last_30m` por endpoint). NIM, OpenCode y Numes no publican
  throughput. Cualquier otra métrica es medición propia con fecha
  (`measured_at = "YYYY-MM-DD"`), nunca un valor inventado.

## 3. Precedencia

1. **Explícito** (flag de CLI / argumento de la operación).
2. **Entorno** (`NAME` en el proceso, o `LLM_PROVIDERS_FILE` para el archivo de
   config).
3. **Usuario** (`~/.agents/llm-providers.toml` + `~/.agents/secrets.env`).
4. **Repo** (`config.toml` en la raíz del repo, solo como fallback).

Un valor explícito gana sobre el entorno; el entorno gana sobre el archivo de
usuario; el archivo de usuario gana sobre el `config.toml` del repo.

## 4. Fail-closed

- Falta `~/.agents/llm-providers.toml` o `[secrets].env_path` → error y exit 1.
- `env_path` no existe, es de otro dueño o no tiene modo `0600` → error claro y
  exit 1.
- Provider no declarado en ranking, `model` vacío, `api_key` literal o
  `api_key_env` con forma de valor → error y exit 1.
- Ningún comando imprime valores secretos. `show` imprime nombres de variables
  (`api_key_env`) y `base_url`; `env` imprime solo exports de `base_url`.

## 5. Loader

`shared/scripts/llm-providers.py` (Python 3 + `tomllib`, sin dependencias):

```sh
python3 shared/scripts/llm-providers.py show       # vista no secreta
python3 shared/scripts/llm-providers.py env        # exports de base_urls
python3 shared/scripts/llm-providers.py run -- env # carga secretos + no secretos
python3 shared/scripts/llm-providers.py selftest   # fixtures temporales
```

`run -- <cmd...>` carga `secrets.env` y los `base_url` en el entorno del comando
hijo. El proceso hijo hereda el entorno actual y los valores del archivo ganan
sobre las variables con el mismo nombre.

## 6. Migración del host (la ejecuta el dueño)

El repo no toca archivos del host. Pasos manuales:

1. Crear `~/.agents` si falta: `mkdir -p ~/.agents && chmod 700 ~/.agents`.
2. Mover los valores existentes (`~/.config/opencode/mcp-secrets.env`,
   `~/.agents/.heimdall.env`, `~/.bashrc` exports) a `~/.agents/secrets.env`
   sin pegar valores en el chat ni en logs; `chmod 600 ~/.agents/secrets.env`.
3. Crear `~/.agents/llm-providers.toml` desde `llm-providers.example.toml`
   (sin valores secretos, solo nombres `api_key_env`).
4. En `~/.bashrc` / `~/.zshrc`, reemplazar cualquier línea que sourcee
   `mcp-secrets.env` por:
   `[ -f "$HOME/.agents/secrets.env" ] && source "$HOME/.agents/secrets.env"`.
   El chequeo compara el path completo: una línea con `mcp-secrets.env` no
   cuenta como `secrets.env`.
5. Correr `python3 shared/scripts/llm-providers.py selftest` y luego `show`.
6. Verificar en shell nueva: `echo ${#SLACK_MCP_CLIENT_SECRET}` > 0 (sin imprimir
   el valor) y `opencode mcp list`.

## 7. Regla de oro

Nunca imprimir secretos: ni en chat, ni en logs, ni en commits, ni en
`show`/`env`. Solo nombres de variables y referencias `{env:VAR}`.

## 8. Config local de proyecto (mismo contrato, alcance **project-level**)

Además del registro LLM en `~/.agents/` (perfil **agente** / multi-harness),
cada **repo consumidor de plugins** better-toolkits puede commitear
**parámetros locales no secretos** (dogfood, Compose, puertos) en un TOML
**genérico de proyecto** y dejar **solo credenciales** en el archivo que
nombra `[secrets].env_path`.

El schema es **product-agnostic** (puertos, URLs, object store, postgres,
redis, `*_env`). Los nombres de export (`POSTGRES_PORT`, `EVP_*`, etc.)
los define el loader del repo; el toolkit no fija marca ni stack.

**Jidoka — alcance del path:** el `env_path` del perfil **proyecto** MUST
ser relativo al repo (p. ej. `.env.secrets`) o absoluto **dentro** del
checkout. MUST NOT usar `~/.agents/…` ni otro path del perfil general de
Linux: ese árbol es solo para secretos multi-harness del agente
(`llm-providers.toml` → `~/.agents/secrets.env`). Mezclar secretos de app
ahí contamina el perfil del usuario y cruza proyectos.

Ejemplo genérico: `local-stack.example.toml` (esta carpeta). Paths concretos
(`config/local-stack.toml`, `.env.secrets`) los documenta el repo; el
contrato es el mismo que `llm-providers.toml` (salvo la restricción de path).

### 8.1 Qué va en cada archivo

| Tipo | TOML committable | `env_path` (gitignored, `0600`, under repo) |
| --- | --- | --- |
| Puertos (`[ports].postgres`, redis, object_store_*, http_api, web) | literales | — |
| URLs públicas, CORS origins, object-store endpoint | literales o derivados del puerto en el loader | — |
| Bucket, región, host DB, nombre de base | literales | — |
| Contraseñas, JWT, cookie secret, object-store keys, API keys | solo `*_env` | valores `NAME=value` |

Reglas de schema (fail-closed, igual espíritu que providers):

- `[secrets].env_path` obligatorio; paths relativos se resuelven desde la
  raíz del repo; `~` solo si el perfil lo permite — en perfil **proyecto**
  el loader MUST rechazar paths bajo `~/.agents/`. Archivo debe existir,
  pertenecer al usuario y tener modo `0600` exacto.
- Campos con credencial declaran `password_env`, `jwt_secret_env`,
  `secret_access_key_env`, `api_key_env`, `database_url_env`, etc. (nombre
  de entorno, nunca valor).
- Claves literales prohibidas en el TOML: `api_key`, `password`, `secret`,
  `token`, `private_key` con valor. Un valor con forma de token o prefijos
  tipo `sk-` se rechaza.
- Opcional: `access_key_id_env` aunque el id sea “público” en MinIO local,
  para no commitear ni siquiera defaults en repos que luego van a producción.

### 8.2 Precedencia (perfil proyecto)

1. **Explícito** (flag CLI / argumento del loader).
2. **Entorno** (variables del proceso; override del archivo, p. ej.
   `LOCAL_STACK_FILE` o el nombre que documente el repo).
3. **Usuario** (override no secreto que el repo documente; los secretos del
   proyecto NUNCA bajo `~/.agents/`).
4. **Repo** (default committable, p. ej. `config/local-stack.toml`).

Explícito gana sobre entorno; entorno sobre usuario; usuario sobre default
del repo.

### 8.3 Loader del repo (espejo de `llm-providers.py`)

Implementación de referencia en este monorepo:
`shared/scripts/llm-providers.py` (alcance agente LLM). Los repos de
aplicación deberían exponer el mismo contrato de CLI:

```sh
python3 scripts/local-stack.py show       # vista no secreta (puertos, URLs, *_env)
python3 scripts/local-stack.py env        # export solo no secretos
python3 scripts/local-stack.py run -- …   # secretos + no secretos en el hijo
python3 scripts/local-stack.py selftest   # fixtures temporales (recomendado)
```

Comportamiento:

- `show` imprime rutas resueltas, puertos, endpoints y nombres `*_env`; no
  lee valores secretos al stdout.
- `env` imprime `export VAR=…` solo para claves no secretas (puertos, URLs,
  bucket, region, etc. — con los nombres de entorno que el repo elija).
- `run -- <cmd…>` fusiona entorno actual + `env` + parse dotenv de
  `env_path` (mismo parser que `llm-providers.py`: líneas `KEY=value` / `export
  KEY=value`, sin ejecutar shell). El hijo hereda; el loader no imprime
  valores secretos.

Derivación: el loader MAY construir endpoints desde `[ports]` (p. ej.
object-store API) si el TOML documenta la regla; el TOML debe listar
puertos o la URL explícita para que `show` sea legible sin adivinar.

### 8.4 Migración en un repo consumidor (plugins)

1. Inventariar `.env` actual: separar puertos/URLs/buckets (→ TOML) de
   secretos (→ `.env.secrets` bajo el repo).
2. Crear TOML desde `local-stack.example.toml`; mapear claves genéricas a
   los exports que ya usen Makefile/Compose/scripts del repo.
3. Mover secretos al archivo de `env_path`; `chmod 600`; añadir a
   `.gitignore`.
4. Cablear targets Make / scripts versionados con `loader run --` (o
   `eval "$(loader env)"` + source secrets solo vía `run`) — hoy muchos
   repos aún leen solo `.env` monolítico; eso es deuda hasta el cableado.
5. `selftest` + `show` antes de abrir PR; nunca pegar valores secretos en el
   chat ni en commits.

## 9. Quién hace qué (capas y responsabilidades)

No es evidente qué actor lee cada archivo y quién materializa la decisión de
modelo. Este es el reparto:

| Capa | Lee | Escribe | Nunca hace |
| --- | --- | --- | --- |
| **Dueño** | ranking propio | `llm-providers.toml` (ranking), `secrets.env` (valores) | editar la config de cada worker a mano |
| **`llm-providers.toml`** | — | — | contener valores secretos |
| **`secrets.env`** (`0600`) | — | — | decidir qué modelo se usa |
| **Loader `llm-providers.py`** | TOML + `env_path` | nada | imprimir valores |
| **Controller (agente)** | ranking vía loader | `opencode.json` del worker (modelo), ledger | inventar flags o modelos |
| **herdr** | — | tabs, panes, procesos | elegir modelos |
| **Worker opencode (TUI)** | su `opencode.json` + entorno | su trabajo | leer el TOML, pushear, mergear, crear subagents |
| **OmniRoute (gateway)** | requests `/v1` | rutas, fallback, cuotas | leer el TOML o `secrets.env` |

Flujo: el dueño define el ranking → el loader lo lee y resuelve nombres de
credenciales → el controller escribe el modelo elegido en el `opencode.json`
del cwd del worker y arranca `herdr agent start … -- --standalone` → el worker
llama a OmniRoute (`http://127.0.0.1:20128/v1`) → el gateway habla con el
provider real.

Reglas que salen del reparto:

- **opencode no lee el TOML ni parsea `secrets.env`.** Solo entiende su
  `opencode.json` y variables de entorno. Las credenciales pueden llegar por
  `{env:VAR}` (exportadas por `loader run --`), pero el **modelo** es un string
  plano en la config: el schema de opencode no documenta sustitución `{env:…}`
  para `model`.
- **El TUI no tiene `--model`.** Los workers se arrancan con `--standalone`;
  `--model` existe solo en `opencode run` (headless), que un worker herdr no
  usa.
- **El controller traduce.** Es el único que convierte “ranking + credenciales”
  en “config del harness concreta”. Si no hay entrada que resuelva, se detiene
  y reporta; no adivina.