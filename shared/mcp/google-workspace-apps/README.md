# google-workspace-apps — `google-multi-workspace`

Server MCP local stateless (viteMCP + zod, stdio) que expone operaciones de
Google Drive vía **rclone**, resolviendo el remote (cuenta/workspace de
Google) **por llamada**. Reemplazó al server hand-rolled
`google-for-rclone.ts` (JSON-RPC a mano, un solo remote fijo `gdrive:`,
comandos shell con el `client_secret` interpolado en argv).

- Tools: `upload`, `list`, `download`, `delete`, `mkdir` — cada una acepta
  `remote` opcional (nombre de sección en `rclone.conf`).
- Nombre registrado canónico: `google-multi-workspace`. La carpeta
  fuente se mantiene `shared/mcp/google-workspace-apps/` (mismo patrón que
  `linear-multi-workspace` → `linear-multi-workspace`).

## Resolución de remote (por llamada, nunca al arrancar)

1. parámetro `remote` explícito (nombre real de sección rclone);
2. parámetro `workspace` (alias lógico en `remotes.toml`) → mapea a remote;
3. env `RCLONE_REMOTE`;
4. `default` de `~/.config/google-workspace/remotes.toml` (convención: `personal`);
5. campo `remote` de `~/.config/google-workspace/.rclone-config.json` (compat);
6. el único remote definido en el config;
7. si hay varios y ninguno elegido → error listando workspaces/remotes disponibles.

El config se busca en: env `RCLONE_CONFIG` >
`~/.config/google-workspace/rclone.conf` > `~/.config/rclone/rclone.conf`.
El binario: env `RCLONE_BIN` > `~/.local/bin/rclone` > `rclone` en PATH.

## Multi-workspace (selección por capa, sin secretos)

`~/.config/google-workspace/remotes.toml` (opcional) mapea alias → remote rclone:

```toml
# default SIEMPRE personal
default = "personal"
personal = "gdrive-personal"
chimeranext = "gdrive-chimeranext"
cliente-x = "gdrive-cliente-x"
```

- **Sin secretos aquí.** Los `client_id/client_secret/token` viven solo en la sección del remote en `rclone.conf` (SSOT, rclone los refresca).
- Un mismo client_id GCP puede reusarse en varios remotes tuyos; para aislamiento, un proyecto GCP/client por remote.
- Setup (`/toolkits-initial-setup` / `google-workspace-oauth-setup`): preguntar si se desea **preservar el workspace `personal`** y configurar adicionales; `default` queda en `personal` salvo elección explícita.

## Credenciales: client propio por remote (evidencia)

- rclone.org/drive#making-your-own-client-id: el `client_id` compartido de
  rclone «is being retired and will stop working during 2026».
- Foro de rclone (2026-07-06, ncw): Google cobrará las requests del
  client-id default; cada remote debe llevar su propio
  `client_id`/`client_secret` en su sección y correr
  `rclone config reconnect <remote>:` (sin el reconnect, rclone no usa el
  client nuevo). Un solo client propio puede reusarse en todos los remotes
  del mismo dueño; client por remote es la opción para separar privacidad
  entre cuentas.
- Google APIs ToS: las credenciales de desarrollador no se embeben en
  proyectos open source — este server no embebe ninguna.

Migración de un remote existente (una vez por remote):

```bash
rclone config show <remote>:        # si client_id/client_secret están en blanco, sigue con shared
# crear client_id/secret propios según https://rclone.org/drive/#making-your-own-client-id
# cargarlos en la sección del remote (rclone config → Edit)
rclone config reconnect <remote>:   # responder Y a "Already have a token - refresh?"
```

**Sin fallback de credenciales en el server:** el server no inyecta ningún
client — manda solo la sección del remote (y hereda el env del harness,
donde `RCLONE_DRIVE_CLIENT_ID`/`RCLONE_DRIVE_CLIENT_SECRET` quedan
reservados para quien los setee explícitamente). Forzar un client distinto
del que emitió el token guardado rompe el refresh (`unauthorized_client`,
verificado en vivo contra `gdrive:`), así que el legacy
`google-oauth-client.json` **ya no se lee**: la migración correcta es
client propio en la sección + `rclone config reconnect` (arriba). Nota:
cuentas con Google Advanced Protection pueden ver bloqueados
los scopes sensibles (`drive`) con clients propios sin verificar (foro de
rclone, 2026-07-19) — limitación de la plataforma, no del server.

Los helpers legacy de la carpeta (`setup-oauth.sh`, `setup-oauth-qt.py`,
`gdrive.sh`) se conservan como utilidades de setup/diagnóstico; el runtime
del MCP es solo `server.js`.

## Uso

```bash
# crear remotes (uno por cuenta de Google), con OAuth interactivo
rclone config
rclone listremotes

# default opcional
printf '{"remote":"gdrive"}' > ~/.config/google-workspace/.rclone-config.json
```

Multi-workspace: creá secciones como `[gdrive-vainilla]` /
`[gdrive-chimeranext]` y pasá `remote: "gdrive-chimeranext"` en cada tool.

## Gmail (API oficial, no navegador)

Tools: `gmail_profile`, `gmail_list_messages`, `gmail_get_message`,
`gmail_search_summary`, `gmail_trash_messages`, `gmail_create_label`,
`gmail_label_messages` — cada una acepta `account` (email) opcional
para elegir el token guardado.

**Por qué API y no automatización de navegador:** el 2026-12-14 Google
rechazó el inicio de sesión desde el perfil de Chrome automatizado
(«el navegador puede no ser seguro»). El consentimiento OAuth en el
navegador normal del usuario sí funciona y no depende de la UI.

### Setup por cuenta (una vez)

Prerrequisitos en Google Cloud Console (siguiendo
[Configure OAuth consent](https://developers.google.com/workspace/guides/configure-oauth-consent)
y el [quickstart de Gmail para Node.js](https://developers.google.com/workspace/gmail/api/quickstart/nodejs)):

1. **Consent screen primero** (Google Auth platform > Branding): nombre de
   la app (ej. `google-multi-workspace local`), email de soporte propio y
   email de contacto; en **Audience** elegir **External** para una cuenta
   personal `@gmail.com` (Internal es solo para organizaciones Workspace);
   en **Finish** aceptar la Google API Services User Data Policy.
2. **Test user:** con Audience External y la app en modo Testing, agregar
   la cuenta propia en Audience > Test users. Ojo: en Testing el refresh
   token vence a los 7 días — se re-corre `gmail-auth.mjs` o se publica la
   app (publicar con scopes sensibles puede pedir verificación de Google).
3. **Scope:** en Data Access agregar solo
   `https://www.googleapis.com/auth/gmail.modify` (mínimo necesario;
   Google clasifica scopes en no-sensibles/sensibles/restringidos).
4. **Habilitar la Gmail API** en ese proyecto (APIs & Services > Library).
5. **Client Desktop app:** crear el OAuth client ID tipo **Desktop app**.
   Si el client lo va a usar un agente IA, marcar al crearlo
   «Use this client for an AI-powered agent» (no se puede cambiar después;
   para el MCP conviene un client separado si el existente no lo tiene).
   Guardar el JSON descargado en
   `~/.config/google-workspace/google-oauth-client.json`
   (o en otro path + `--client` / `GOOGLE_OAUTH_CLIENT_JSON`).

   Un client con Audience **Internal** rechaza cuentas personales con
   `403 org_internal` (observado 2026-12-14 con la app «Google Drive MCP»):
   para Gmail personal usar proyecto/client **External** separado, no
   cambiar la audiencia de la app de la organización.

Después, en esta carpeta:

```bash
node gmail-auth.mjs --expect lapc20081996@gmail.com
```

El CLI escucha en `127.0.0.1` (puerto efímero), imprime la URL de
consentimiento y guarda el refresh token en
`~/.config/google-workspace/gmail-tokens/<account>.json` (dir `0700`,
archivo `0600`). Nunca imprime el secret ni el token. `--expect` verifica
que el perfil autorizado coincida con la cuenta pedida antes de guardar.

Scope pedido: `gmail.modify` (leer/buscar metadatos y cambiar labels).
Resolución de token por llamada: env `GMAIL_TOKEN_JSON` > token de
`account` > `default.json` > único `*.json` en el directorio. Env opcionales:
`GOOGLE_OAUTH_CLIENT_JSON`, `GMAIL_TOKENS_DIR`.

Nota sobre el client: para Drive el server no lee el legacy json porque
inyectar un client distinto del emisor rompe el refresh de rclone. Para
Gmail el token se **emite bajo ese mismo client**, así que refrescar con él
es consistente.

### Modelo de seguridad (limpieza de cuota)

1. **Auditoría primero, sin borrar:** `gmail_search_summary` con queries
   como `is:unread`, `larger:10M`, `is:unread larger:5M`,
   `older_than:2y larger:5M` devuelve conteo, tamaño estimado total,
   remitentes y los ids. Por remitente (mismo `q` que la caja de búsqueda
   de Gmail): `from:forms@notifications-dapta.ai`,
   `from:forms@notifications-dapta.ai is:unread`,
   `from:forms@notifications-dapta.ai larger:1M`,
   `from:notifications-dapta.ai` (todo el dominio),
   `from:{a@x.com b@y.com}` (varios remitentes, OR),
   `-from:forms@notifications-dapta.ai larger:5M` (excluir un remitente).
2. **Trash solo con ids explícitos aprobados:** `gmail_trash_messages`
   acepta una lista de ids (nunca una query) y los mueve a Trash en lotes
   de 1000 (`batchModify`). No hay borrado permanente en el server.
   Alternativa sin borrar: `gmail_create_label` (get-or-create por
   nombre) + `gmail_label_messages` aplican un label dedicado a ids
   aprobados y pueden sacarlos de inbox (archivar/reubicar; el mensaje
   sigue en la cuenta bajo el label y no libera cuota por sí solo).
3. **La cuota se libera al vaciar Trash:** los mensajes en Trash siguen
   contando. El dueño vacía la papelera desde Gmail (web/normal) y recién
   ahí baja el uso en la página de almacenamiento.
4. **Verificar:** repetir la misma auditoría — el conteo debe bajar en
   exactamente los ids movidos.

Los helpers legacy de la carpeta siguen disponibles; el runtime del MCP es
`server.js` + `gmail.js`.

