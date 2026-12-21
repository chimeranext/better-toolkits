# Agent secret store — protocol SSOT

Una sola tienda de secretos multi-harness y una config no-secreta de providers.

| Archivo | Contenido | Permisos |
| --- | --- | --- |
| `~/.agents/secrets.env` | valores secretos (`export NAME=value`) | `0600`, mismo dueño |
| `~/.agents/llm-providers.toml` | providers, ranking, `env_path` | no secreto |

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
