# google-workspace-apps — `google-apps-multi-workspace`

Server MCP local stateless (viteMCP + zod, stdio) que expone operaciones de
Google Drive vía **rclone**, resolviendo el remote (cuenta/workspace de
Google) **por llamada**. Reemplazó al server hand-rolled
`google-for-rclone.ts` (JSON-RPC a mano, un solo remote fijo `gdrive:`,
comandos shell con el `client_secret` interpolado en argv).

- Tools: `upload`, `list`, `download`, `delete`, `mkdir` — cada una acepta
  `remote` opcional (nombre de sección en `rclone.conf`).
- Nombre registrado canónico: `google-apps-multi-workspace`. La carpeta
  fuente se mantiene `shared/mcp/google-workspace-apps/` (mismo patrón que
  `linear-chimeranext` → `linear-multi-workspace`).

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
