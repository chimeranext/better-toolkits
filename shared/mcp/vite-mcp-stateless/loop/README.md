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

## Anti-bucle

- El marker avanza **antes** del run: comentarios consumidos nunca re-disparan, incluso si el run falla (el fallo queda ruidoso en `tick.log`).
- Todo comentario que el agente del loop postea termina con
  `<!-- agent-loop-self:<hostname> -->`; el tick ignora comentarios con su
  propio tag. Limitación honesta: un comentario manual desde esta máquina
  (sin el tag) dispara **una** corrida que debe salir sin actuar (la consigna
  se lo exige) — costo acotado a un run por comentario manual.
- `flock`: un tick en curso bloquea al siguiente.

## Probar sin gastar tokens

```bash
LOOP_DRY_RUN=1 shared/mcp/vite-mcp-stateless/loop/agent-tick.sh
# → "DRY-RUN trigger=N marker=… prompt=…" según haya comentarios no propios nuevos
```
