# /google-workspace-oauth-setup
---
description: Flujo guiado para configurar remote(s) rclone de Google Drive con tu propio OAuth client (client_id/secret por remote). Sin credenciales compartidas/embebidas.
version: 1.1.0
status: active
---

## ¿Para qué sirven estos valores?

Este MCP (`google-apps-multi-workspace`, `server.js`) opera Google Drive vía
`rclone` y resuelve el **remote** por llamada. Cada remote necesita **tu propio**
`client_id` y `client_secret` (OAuth 2.0 de Google Drive) guardados en la
sección del remote en `rclone.conf`. El server **no** inyecta ni embebe
credenciales: solo usa la sección del remote.

## EVIDENCIA / POR QUÉ ES OBLIGATORIO (no client compartido)

- **rclone (2026, acción requerida):** el `client_id` compartido de rclone
  **se retira y dejará de funcionar durante 2026**. Cada remote debe usar su
  propio `client_id`/`client_secret` y luego ejecutar
  `rclone config reconnect <remote>:` (responder **Y** a "Already have a token -
  refresh?") para que rclone use realmente el client nuevo. Repetir por **cada**
  remote. (https://forum.rclone.org/t/google-drive-and-google-photos-users-action-required/54005
  y https://rclone.org/drive/#making-your-own-client-id)
- **Google APIs Terms of Service** (b.1, Confidential Matters,
  https://developers.google.com/terms): las credenciales de desarrollador
  (passwords, keys, **client IDs**) identifican tu API client, deben mantenerse
  confidenciales y **no pueden incrustarse en proyectos open source**.
- **OAuth 2.0 Policies** (https://developers.google.com/identity/protocols/oauth2/policies):
  cada app debe tener su propio OAuth client (separado por plataforma).
- Implicación: **prohibido** usar el client compartido de rclone o credenciales
  embebidas. Un solo client propio puede reusarse en todos tus remotes (mismo
  dueño); client por remote si quieres separar privacidad.

## Flujo guiado (pasos)

### Paso 1 — Crear proyecto Google Cloud y habilitar Drive API
- https://console.cloud.google.com/ → crear proyecto.
- Habilitar **Google Drive API**.
- Configurar pantalla de consentimiento OAuth (si aplica).

### Paso 2 — Crear credenciales OAuth 2.0 (propias)
- **APIs & Services > Credentials** → **Create Credentials > OAuth client ID**.
- Tipo: `Desktop app` (rclone/CLI).
- Copiar `Client ID` y `Client Secret`.
- Guardar localmente (NO en este repo), p. ej.:
  - `~/.config/google-workspace/client_id.json`
  - `~/.config/google-workspace/client_secret.json`

### Paso 3 — Configurar el remote con tu propio client
```bash
rclone config
# n) New remote → name: gdrive (o gdrive-<workspace>) → Storage: drive
# client_id: <tu_client_id>
# client_secret: <tu_client_secret>
# scope: drive (o drive.readonly según necesidad)
# NO dejar client_id/client_secret en blanco (eso usa el client compartido en retiro)
```
Esto guarda en `~/.config/rclone/rclone.conf` (o el config que uses).

### Paso 4 — OBLIGATORIO si migras un remote existente: reconnect
Si el remote ya existía (o tenías token con client compartido), debes refrescar
el token contra TU client, si no rclone seguirá usando el client viejo:
```bash
rclone config reconnect <remote>:
# responder Y a "Already have a token - refresh?"
```
Repite Paso 3/4 por **cada** remote (una sección por cuenta/workspace).

### Paso 5 — Verificar acceso
```bash
rclone listremotes
rclone lsf <remote>:
```

### Paso 6 — Seleccionar default (multi-workspace; default = personal)
Crear `~/.config/google-workspace/remotes.toml`:
```toml
# default SIEMPRE personal
default = "personal"
personal = "gdrive-personal"
# work = "gdrive-work"
```
Regla de setup: **preguntar si se desea preservar el workspace `personal` y configurar adicionales**. No reemplazar `personal` salvo confirmación explícita; agregar workspaces nuevos como alias extra.
Compat: también sirve `RCLONE_REMOTE` o `.rclone-config.json` (`remote`).

## Resultado esperado
- Cada remote tiene `client_id`/`client_secret` propios en su sección de `rclone.conf` (no en blanco).
- El token fue refrescado con `rclone config reconnect <remote>:` tras poner el client propio.
- El MCP resuelve el remote por llamada (`remote` param / `RCLONE_REMOTE` / `.rclone-config.json` / único remote).
- `rclone` se ejecuta por `execFile` (argv, sin shell). Sin `client_id/secret` en este repo ni en argv.

## Notas / limitaciones
- Cuentas con **Google Advanced Protection Program (APP)** pueden ver bloqueado
  el uso de clients propios no verificados para scopes sensibles (`drive`) (ver
  hilo rclone). Es una limitación de plataforma, no del MCP.
- No uses service-account-impersonation como sustituto de este flujo salvo que
  entiendas sus límites (p. ej. Shared-with-me).
