# notion-multi-workspace — custom Notion MCP (REST, sin pérdida)

Local stdio MCP server que se salta el límite del MCP nativo de Notion
(`https://mcp.notion.com/mcp` renderiza bookmarks como `<unknown
url="page#fragment">` sin destino). Habla con la Notion REST API, donde
`bookmark.url` viene verbatim, y fetchea recursivo página/database →
markdown con inventario de URLs.

## Requisito: token (una vez, 5 min)

1. `notion.so/my-account/integrations` → New integration → Internal (`academy-fetch`).
2. Guarda el secret en `~/.agents/secrets.env` (modo `0600`, nunca en claro en chat ni en el repo) como una variable de entorno, p. ej. `NOTION_VERTIVOLATAM_KEY=...`.
3. En `~/.config/notion/credentials.toml` guarda solo el **nombre** de la variable (no el secreto): alias por workspace + `default`.
4. Concedé el acceso al contenido de cada página/DB a extraer (paso manual obligatorio, ver *Acceso al contenido* más abajo).

### Varios workspaces (mismo patrón que Linear/Slack)

Una integration vive en **un solo** workspace. Para cada workspace
extra: creá una integration propia ahí, invitala a sus páginas/DB y
referenciá su variable de entorno en `~/.config/notion/credentials.toml`
(permisos `0600`, nunca en el repo ni en chat). El TOML guarda nombres
de env vars, no secretos:

```toml
default = "personal"
vertivolatam = "NOTION_VERTIVOLATAM_KEY"
```

El valor real vive en `~/.agents/secrets.env` o en el entorno del proceso.
Las tools aceptan `workspace`: `fetch_tree {root, workspace: "vertivolatam"}`.
Resolución: parámetro `workspace` → `NOTION_API_KEY` del env/secrets.env → `default`
del TOML (alias → env var name → env/secrets.env). Override de ruta:
`NOTION_CREDENTIALS_FILE` / `AGENTS_SECRETS_ENV_FILE`.
SSOT de rutas por servicio: `shared/bootstrap/agents/better.md`
(sección *Per-service MCP credential files*); resumen en el `AGENTS.md` raíz.

### Método de autenticación y vencimiento (portal de desarrolladores)

Creá la conexión en https://app.notion.com/developers?spaceId=<workspace-id>
(el `spaceId` fija el workspace de la conexión; no se puede cambiar después):

- **Token de API** (usar este): token estático con alcance a un solo
  workspace, compartido entre colaboradores con su propia configuración
  de acceso; no apto para Marketplace. Es el modelo que consume el
  TOML por workspace de este server.
- **OAuth**: token de usuario con acceso limitado a quien consiente;
  admite múltiples espacios de trabajo y apps de Marketplace. Es el
  modelo del MCP oficial (`https://mcp.notion.com/mcp`), no de este
  server custom.

Vencimiento: **Sin vencimiento** o ventana de un año con rotación
documentada para automatización privada (se revoca o rota manualmente
desde el portal). Vencimiento finito más corto solo si el token se
comparte ampliamente; al expirar hay que renovarlo en
el TOML o el server deja de responder.

Al crear: 1) copiá el secret una sola vez, 2) concedé el acceso al
contenido (sección siguiente, obligatorio), 3) guardá el token en el
TOML de la sección anterior.

### Acceso al contenido: grant manual obligatorio (sin endpoint API/CLI)

El token de una internal connection actúa como bot **sin acceso por
defecto**: cada página/database que el bot debe leer tiene que ser
concedida explícitamente por un dueño de la conexión. No existe
endpoint en la API pública ni comando en el CLI oficial (`ntn`) para
otorgarlo — verificado contra el inventario completo de endpoints del
CLI (2026-12-15) — así que ningún server, incluido este, puede
auto-concedérselo; un bot que pudiera hacerlo dejaría de ser scoping
de seguridad. El login del CLI tampoco ayuda acá: actúa como otro
actor (su propio bot/sesión) y no concede acceso a esta conexión.

Concedé cada página/DB por una de estas vías (1 minuto, una vez):

- **Portal (directo):** `https://app.notion.com/developers/connections/<connection-id>?spaceId=<workspace-id>` → **Acceso al contenido** → **Editar acceso** → seleccionar la página/DB.
- **En Notion:** abrir la página/DB → `••• → Conexiones → Agregar conexión` → buscar el nombre de la conexión.

Síntomas al diagnosticar:

| Error | Causa | Acción |
|---|---|---|
| `404 object_not_found` / `neither an accessible page nor database` (con el alias correcto) | Grant ausente para esa página/DB en ese workspace | Conceder acceso según arriba; el mensaje de error del server incluye la URL directa de la conexión |
| `401 unauthorized` | Token inválido o expirado | Rotar/renovar el secret en el portal y en el TOML |
| `Unknown Notion workspace` | Alias inexistente en el TOML | Revisar el nombre del alias (suele ser el slug del workspace, p. ej. `vertivolatam`) |

Fuentes:

- Portal de desarrolladores: https://app.notion.com/developers
- MCP oficial (migración SSE → Streamable HTTP): https://developers.notion.com/guides/mcp/get-started-with-mcp
- SDK oficial de TypeScript: https://github.com/makenotion/notion-sdk-js
- Workers: https://developers.notion.com/workers/get-started/overview
- Guía de bases de datos: https://developers.notion.com/guides/data-apis/working-with-databases
- Colección Postman: https://www.postman.com/notionhq/notion-s-api-workspace/collection/52041987-03f70d8f-b6e5-4306-805c-f95f7cdf05b9
- CLI de Notion: https://developers.notion.com/cli/get-started/overview · https://developers.notion.com/cli/guides/api-requests
- Content access de internal connections: https://developers.notion.com/guides/connections-and-tokens/internal-connections

## OpenCode (server oficial del better-toolkits)

```json
{
  "mcp": {
    "servers": {
      "notion-multi-workspace": {
        "type": "local",
        "command": ["node", "/ABS/better-toolkits/shared/mcp/notion-multi-workspace/server.js"]
      }
    }
  }
}
```

PATH de node: el proceso server necesita `node` resoluble (misma regla que
`chrome-devtools-mcp` en `setup-opencode.md`: si falla con `Connection
closed`, pinea `environment.PATH` con el dir del binario de node).

Verificar: `opencode mcp list` → `✓ notion-multi-workspace connected`.

## Tools

| Tool | Uso |
|------|-----|
| `fetch_tree {root, max_depth=4, max_pages=300}` | hub/DB → markdown por página + inventario. Bookmarks, videos, embeds y archivos con URL verbatim; `child_page`/`child_database` recursan; archivos `file:` llevan aviso de expiración (~1h, re-fetch para renovar firma) |
| `query_database {database}` | filas planas (título + URL + props), sin recursión |

Límites honestos: ~3 req/s (throttle interno 350ms); `max_pages` corta con
`truncated: true`; bloques `table_row` → pipes; tipos no mapeados se marcan
`<!-- unsupported block -->` en vez de perderse en silencio.

## Dev

```bash
npm install
npm test   # node --test test/ — fetch mockeado, sin red ni token
```
