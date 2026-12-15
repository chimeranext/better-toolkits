# notion-chimeranext — custom Notion MCP (REST, sin pérdida)

Local stdio MCP server que se salta el límite del MCP nativo de Notion
(`https://mcp.notion.com/mcp` renderiza bookmarks como `<unknown
url="page#fragment">` sin destino). Habla con la Notion REST API, donde
`bookmark.url` viene verbatim, y fetchea recursivo página/database →
markdown con inventario de URLs.

## Requisito: token (una vez, 5 min)

1. `notion.so/my-account/integrations` → New integration → Internal (`academy-fetch`).
2. Guarda el secret `ntn_…` en `~/.config/notion/credentials.toml` (alias por workspace + `default`, modo `0600`, nunca en claro en chat ni en el repo). Ver sección siguiente.
3. En Notion: Share de cada página/DB a extraer → invita a la integration.

### Varios workspaces (mismo patrón que Linear/Slack)

Una integration vive en **un solo** workspace. Para cada workspace
extra: creá una integration propia ahí, invitala a sus páginas/DB y
guardá su token en `~/.config/notion/credentials.toml` (permisos
`0600`, nunca en el repo ni en chat):

```toml
default = "personal"
vertivo = "ntn_…"
```

Las tools aceptan `workspace`: `fetch_tree {root, workspace: "vertivo"}`.
Resolución: parámetro `workspace` → `NOTION_API_KEY` del env → `default`
del TOML. Override de ruta: `NOTION_CREDENTIALS_FILE`.
SSOT de rutas por servicio: `shared/bootstrap/agents/better.md`
(sección *Per-service MCP credential files*); resumen en el `AGENTS.md` raíz.

## OpenCode (server oficial del better-toolkits)

```json
{
  "mcp": {
    "servers": {
      "notion-chimeranext": {
        "type": "local",
        "command": ["node", "/ABS/better-toolkits/shared/mcp/notion-chimeranext/server.js"]
      }
    }
  }
}
```

PATH de node: el proceso server necesita `node` resoluble (misma regla que
`chrome-devtools-mcp` en `setup-opencode.md`: si falla con `Connection
closed`, pinea `environment.PATH` con el dir del binario de node).

Verificar: `opencode mcp list` → `✓ notion-chimeranext connected`.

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
