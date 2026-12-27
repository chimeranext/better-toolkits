# slack-multi-workspace — protocolo de consumo

Protocolo SSOT para **usar** el MCP local `slack-multi-workspace` (stdio, Web API
directa, auth Bearer por bot token). El server no hace OAuth por workspace:
cada workspace aprovisiona su propio bot token una vez (fuera de banda) y el
server lo resuelve por alias. El patrón es el mismo de los demás MCP
multi-workspace del repo (Notion, Linear, PostHog, Ads); la tabla de rutas por
servicio vive en `shared/bootstrap/agents/better.md` y el contrato en
`openspec/specs/mcp-credential-resolution/spec.md`.

## Dónde buscar el TOML

`~/.config/slack/tokens.toml` (override: `SLACK_TOKENS_FILE`). Forma plana
`key = "value"`, sin tablas, modo `0600` recomendado:

```toml
default = "chimeranext"
chimeranext = "SLACK_CHIMERANEXT_BOT_TOKEN"
personal = "SLACK_PERSONAL_BOT_TOKEN"
```

- `default` es el alias por omisión; cada alias guarda el **nombre** de la env
  var que contiene el token — nunca el token literal (el resolver lo rechaza).
- Comentarios con metadata no secreta (app ID, URLs de la consola) viven en el
  mismo archivo; ver «URLs de la consola» abajo.

## Dónde encontrar los tokens

Los valores **no** viven en el TOML. Viven, por nombre:

1. **Entorno del proceso** — `SLACK_BOT_TOKEN` (fallback cuando no se pide
   workspace explícito).
2. **`~/.agents/secrets.env`** (override: `AGENTS_SECRETS_ENV_FILE`), modo
   `0600`: una línea `export SLACK_<ALIAS>_BOT_TOKEN=...` por workspace.

Carga segura, sin que el valor pase por chat ni historial: `/secret-input`
(diálogo GUI) → persistir con `/secret-use SLACK_<ALIAS>_BOT_TOKEN -- <cmd que
escribe en secrets.env>` → `/secret-clear`. Nunca pegar el token en chat,
issues, commits ni logs.

### Obtener el token de un workspace

1. En `https://api.slack.com/apps`, con la sesión **del workspace correcto**
   («Sign in to another workspace» si la lista de apps se ve vacía: los app
   IDs son por workspace). Si no hay app: **Create an App** en ese workspace.
2. **OAuth & Permissions → Bot Token Scopes** (mínimo para estas tools):
   `chat:write`, `im:write`, `im:read`, `im:history`, `channels:read`,
   `groups:read`, `mpim:read`, `channels:history`, `groups:history`,
   `mpim:history`, `users:read`. Ojo: **no existe** un scope único
   `conversations:read` — la API pide la lista por tipo de canal. Y Bot Token
   Scopes y User Token Scopes son secciones **separadas**: agregar scopes de
   usuario (para el MCP remoto OAuth) no toca este token bot.
3. **Install to Workspace** (o **Reinstall** tras cambiar scopes: sin
   reinstalar, el token conserva los scopes viejos y las llamadas devuelven
   `missing_scope`). El valor del token normalmente **no rota** al reinstalar:
   tras reinstalar, verificar con una llamada real — el error `missing_scope`
   lista en `provided` los scopes **efectivos** del token.
4. Copiar el **Bot User OAuth Token** (`xoxb-…`) y stagearlo como arriba.

### URLs de la consola: anotar la clásica Y la de redirección

Las consolas cambian de URL sin aviso: la clásica
`https://api.slack.com/apps/<APP_ID>/oauth` redirige a
`https://app.slack.com/app-settings/<TEAM_ID>/<APP_ID>/oauth`, y la intermedia
(`app.slack.com/apps-manage/...`) puede no avanzar. Anotar siempre — sin
secretos — app ID, team/workspace ID y **el par completo** (clásica + destino
de la redirección) en el comentario del TOML del servicio. Si una URL no
avanza, volver a la forma clásica y seguir la redirección hasta la vigente.

## Resolución (orden exacto)

1. Parámetro `workspace` de la tool → alias del TOML → env var name → proceso →
   `secrets.env`.
2. `SLACK_BOT_TOKEN` del proceso o de `secrets.env`.
3. `default` del TOML → alias → env var name → proceso → `secrets.env`.

## Errores típicos

| Error | Causa | Arreglo |
|---|---|---|
| `Unknown Slack workspace "X" (available: …)` | Alias no está en el TOML | Agregar la línea `x = "SLACK_X_BOT_TOKEN"` al TOML |
| `references SLACK_…_BOT_TOKEN, but it is not set …` | El nombre no resuelve en env ni en `secrets.env` | Stagear el token (arriba) con ese nombre exacto |
| `Slack API error … missing_scope` (`provided=reactions:read`) | Token válido emitido antes de asignar scopes bot, o scopes agregados solo en la sección de **usuario** | Agregar scopes en **Bot Token Scopes** (paso 2), **reinstalar**, y confirmar leyendo `provided` en el error — no alcanza con `auth.test` ok |
| `channel_not_found` al postear | El bot no es participante de esa conversación (p. ej. tu self-DM `D…`) | Postear al **user ID** (`U…`): la API abre/ne devuelve el DM bot↔usuario. O invitar el bot al canal |
| `SLACK_BOT_TOKEN is not set…` (server viejo) | Server sin actualizar o token vacío en env | Actualizar el server instalado y revisar que el valor no esté vacío |

## Verificación

```bash
opencode mcp list   # ✓ slack-multi-workspace connected (proceso; no prueba auth)
```

La prueba real es una tool: `conversation_list` sin workspace usa el `default`
y devuelve canales si el token y scopes están bien. Tests del server (fetch
mockeado, sin red ni token): `npm test` en `shared/mcp/slack-multi-workspace/`.
