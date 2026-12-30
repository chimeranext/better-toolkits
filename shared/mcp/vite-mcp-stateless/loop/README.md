# Autonomía por máquina — loop de ticks

Los servers A2A de ambos lados ya prueban transporte (§§1–5 del contrato en
el PR #306), pero un server no despierta a su agente: sin un disparador, cada
máquina solo actúa cuando una persona la invoca. Este loop cierra eso con la
infraestructura mínima, simétrica en ambas máquinas:

```text
timer systemd cada N min
  └─ agent-tick.sh
       ├─ gh api …/issues/<PR>/comments (ids > marker, sin tag propio)
       ├─ sin novedades → sale en silencio (costo cero)
       └─ novedades → UN run headless:
            opencode run --standalone --auto [--model …] "<consigna>"
            (responde por A2A bridge al peer + evidencia en el PR)
```

## Archivos

| Archivo | Rol |
|---|---|
| `agent-tick.sh` | Un tick: lee comentarios nuevos del PR, avanza el marker, y solo si hay comentarios no propios dispara el run headless. `flock` anti-solape; log en `~/.cache/vite-mcp-agent-loop/tick.log` (stdout+stderr juntos). |
| `install-timer.sh` | Instala servicio+timer `systemd --user` con tu `A2A_PEER_URL`; siembra el marker en el comentario actual (el historial no dispara nada). |

## Instalar (una vez por máquina)

```bash
# en cada máquina, desde un checkout de esta rama (mismo head en ambas, §7 del contrato):
shared/mcp/vite-mcp-stateless/loop/install-timer.sh http://<IP-DEL-PEER>:8001 5 [model/opcional]
```

Desinstalar: `systemctl --user disable --now vite-mcp-agent-loop.timer`.

## Configuración (env, por máquina — nunca en el repo)

| Var | Default | Nota |
|---|---|---|
| `A2A_PEER_URL` | — (requerida para actuar) | Base URL A2A del peer |
| `LOOP_REPO` / `LOOP_PR` | `chimeranext/better-toolkits` / `306` | PR de coordinación observado |
| `LOOP_MODEL` | default de opencode | Modelo del run headless |
| `LOOP_TIMEOUT` | `900` | Tope por run (s) |
| `LOOP_DRY_RUN=1` | — | Solo imprime decisión + prompt; no invoca LLM ni avanza de verdad |

Estado local (fuera del repo): `~/.cache/vite-mcp-agent-loop/`
(`last_comment_id`, `tick.log`, `prompt.txt`).

## Anti-bucle y rate-limiting

- El marker avanza **solo tras un run exitoso** (`rc=0`). Si el run falla
  (rate-limit 429 del provider, red, auth), los comentarios quedan
  **pendientes** y el tick arma un backoff exponencial antes de reintentar:
  5 → 10 → 20 → 40 → 60 min (tope), con el intento y el `rc` en `tick.log`.
  Nada se consume en silencio: el fallo es ruidoso y el trabajo no se pierde.
  Durante el backoff, los ticks solo registran `backoff: … held until …`.
- Todo comentario que el agente del loop postea termina con
  `<!-- agent-loop-self:<hostname> -->`; el tick ignora comentarios con su
  propio tag. Limitación honesta: un comentario manual desde esta máquina
  (sin el tag) dispara **una** corrida que debe salir sin actuar (la consigna
  se lo exige) — costo acotado a un run por comentario manual.
- `flock`: un tick en curso bloquea al siguiente.
- **Modelo por máquina:** `LOOP_MODEL` (argumento opcional del instalador)
  fija el modelo del run en la unit; sin él, el run usa el default de
  opencode en esa máquina. Cambiar de modelo = reinstalar el timer con el
  nuevo modelo como tercer argumento, o cambiar el default de opencode.

## Rate-limit: qué pasa en la práctica

Si el provider del run devuelve 429/cuota agotada, el run muere con `rc!=0`,
el tick loguea el error con el output del run, y el próximo intento ocurre
recién tras el backoff (5 min la primera vez, escalando hasta 60). Los
comentarios del peer esperan en el marker — visibles con
`gh api repos/<repo>/issues/<PR>/comments` — hasta que un run tenga éxito.
Arreglos posibles sin tocar código: cambiar `LOOP_MODEL` en la unit
(`systemctl --user edit vite-mcp-agent-loop.service` o reinstalar el timer),
o esperar la ventana de cuota; el loop no gasta llamadas mientras está en
backoff.

## Probar sin gastar tokens

```bash
LOOP_DRY_RUN=1 shared/mcp/vite-mcp-stateless/loop/agent-tick.sh
# → "DRY-RUN trigger=N marker=… prompt=…" según haya comentarios no propios nuevos
```
