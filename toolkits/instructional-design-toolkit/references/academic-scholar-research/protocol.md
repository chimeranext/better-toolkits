# /academic-scholar-research — protocol SSOT

Harness-agnostic body. Thin entry: `commands/academic-scholar-research.md`.

---

# Academic scholar research: $ARGUMENTS

Fetch a Notion page/database **tree** to markdown files with **verbatim URLs**
(bookmarks, videos, embeds, files). Uses the custom `notion-multi-workspace` MCP
(`shared/mcp/notion-multi-workspace/`, REST API, ViteMCP stateless) — NOT the native
Notion MCP, which drops bookmark destinations (renders
`<unknown url="page#fragment">`).

**Arguments format:** `{url-or-id} [--depth N] [--max-pages N] [--out <dir>]`

- **url-or-id**: hub page or database URL (or 32-hex id). Default depth 4, max 6.
- **--out**: destination dir for `.md` files (default: ask; academy dumps go
  under `docs/vertivo/<slug>/`). Writes outside the active workspace need
  explicit human OK (HITL doctrine) — propose the tree first.

## Phase 1 — Preflight

1. Check `notion-multi-workspace` is connected (tool available). If not:
   - Is `NOTION_API_KEY` exported (`echo ${#NOTION_API_KEY}` >0)?
   - Is the server in OpenCode MCP config (see `shared/mcp/notion-multi-workspace/README.md`)?
   - Is the integration invited (Share) to the target pages?
   - Never invent URLs or token values; stop and report which check failed.
2. Parse root id (the server accepts full URLs too).

## Phase 2 — Fetch

1. `query_database` first when root is a DB → inventory table (title + URL per
   row). Present it; confirm scope before the heavy fetch when >50 rows.
2. `fetch_tree {root, max_depth, max_pages}` → per-page markdown + inventory.
3. If `truncated: true`: report counts, ask whether to raise `--max-pages` /
   `--depth` or split by subtree.

## Phase 3 — Write

1. One `.md` per page (`README.md` index for the hub with links + source URLs).
2. Frontmatter per file: `> source: <notion-url>` + extraction date.
3. `file:` attachment URLs are signed (~1h expiry) — never present them as
   permanent; note re-fetch in the file.
4. Verify: every `fetch_tree` page landed in exactly one file; list orphans.

## Non-goals

- No binary downloads by default (images/files stay as URLs; download only on
  explicit `--fetch-assets`, storing under `<out>/assets/`).
- No CAMPUS/cmi5 mapping here — that is `new-course` / downstream commands
  consuming these dumps.

## Migrated from SKILL.md (SSS remediation)

Skill de investigación profunda (inspirado en Google Gemini Deep Research) que produce
capítulos de curso estructurados para el repo `../academia`. Combina:

1. **Notion recursive crawl** — vía `notion-multi-workspace` MCP (REST API) para resolver el
   blind spot de bookmarks del MCP nativo.
2. **Scrapers web** — `crw` (rápido, URL→markdown), `Scrapling` (stealth/dynamic
   fallback), `yt-dlp` (transcripts), `webfetch` (último recurso).
3. **Síntesis por capítulos** — el agente organiza el contenido crawlado en
   capítulos de curso listos para `new-course`.

## When to use

- User pide "deep research", "investigación profunda", "armar un capítulo",
  "investigar este tema para un curso", "research para academy".
- User tiene una DB de Notion tipo "Biblioteca de Guías" y quiere convertirla
  en contenido de curso.
- User quiere scrapear contenido web (YouTube, artículos, PDFs) para
  alimentar capítulos de curso.

## Scrapers disponibles (tools del agente)

| Tool | Uso | Cuándo |
|------|-----|--------|
| `crw <url>` | URL→markdown rápido | artículos, PDFs, páginas estáticas |
| `Scrapling` | stealth fetch dinámico | sitios con anti-bot, JS-rendered |
| `yt-dlp --write-subs --skip-download` | transcript YouTube | videos |
| `webfetch` | fallback HTTP | cuando crw/Scrapling fallan |

**Importante:** estos son tools del agente (shell/CLI), no herramientas de
herramientas. Se invocan desde el shell del agente. Nunca uses `2>/dev/null`.

## Academic sources (captured 2026-12-22)

Scholarly search complements the Notion crawl and the web scrapers. Prefer the
source that answers the question, and cite every paper (DOI or URL).

| Source | Access | Use for |
|--------|--------|---------|
| **Semantic Scholar** | REST Academic Graph API, `api.semanticscholar.org`. Free with a shared rate limit; an API key raises it. | Paper search, citations, references, recommended papers, datasets |
| **Consensus** | MCP connector, or REST `GET https://api.consensus.app/v1/search` with an API key (paid plans). | Evidence questions with peer-reviewed citations; Threads for follow-ups; library read/write |
| **Elicit** | API v2 at `https://elicit.com/api/v2` (key) or MCP at `https://elicit.com/api/mcp` (OAuth 2.0, HTTP transport). Pro/Scale/Enterprise. | `/search/papers`, `/search/trials`, research-agent sessions, systematic reviews, full-text upload |

Rules:

1. Never print or store an API key. Read it from the environment.
2. One citation per claim. A paper you did not query does not exist for the
   chapter.
3. Respect rate limits: pace requests and back off on 429.
4. Elicit mutations act for the user: get an explicit yes before you create,
   modify, or share a session or a review on their behalf.
5. Record in the manifest which source produced each reference
   (`semantic-scholar`, `consensus`, `elicit`, `notion`, `web`).

Sources read: `semanticscholar.org/product/api`, `consensus.app/home/mcp/`,
`consensus.app/home/api/`, `docs.elicit.com/` (+ `llms.txt`, `openapi.json`),
`support.elicit.com/en/articles/14757404-use-elicit-via-mcp-server`.

## Pipeline

### Step 1 — Notion crawl (si hay DB de Notion)

```bash
/academic-scholar-research <notion-db-url> --out docs/<tema>/
```

- `query_database` primero (inventario: título + URL por fila).
- `fetch_tree {root, max_depth, max_pages}` → markdown por página + inventario.
- Escribe `docs/<tema>/sitemap.yaml` con el árbol recursivo.

### Step 2 — Enriquecer recursos externos

```bash
scripts/notion-enrich.py --sitemap docs/<tema>/sitemap.yaml
```

Para cada `resources[]` por `kind`:
- `youtube` → `yt-dlp --write-subs --skip-download -o <out>/yt_%(id)s <url>`
- `article` → `crw <url>` → markdown
- `pdf` → `crw <url>` → extract
- `image` → `curl -sS -o <out>/assets/<nombre> <url>`
- `bookmark` → resolver destino vía REST API → recargar según el destino
- `notion_page` → `fetch_tree` recursivo

### Step 3 — Síntesis del capítulo

El agente (no un script) organiza el contenido crawlado en un capítulo:

1. Leer el sitemap + el contenido de cada página.
2. Por cada guía, extraer: conceptos clave, pasos, herramientas, ejemplos.
3. Escribir `docs/<tema>/capitulos/<capitulo>.md` con:
   - Frontmatter (título, fuente, fecha de extracción)
   - Objetivos de aprendizaje
   - Conceptos clave (definiciones)
   - Procedimientos paso a paso
   - Recursos externos (URLs verbatim)
   - Ejemplos y casos
4. Generar `docs/<tema>/manifest.json` con estado por recurso.

### Step 4 — Verificación

- Cada página de `fetch_tree` aterrizó en exactamente un archivo.
- Cada bookmark URL se resolvió a un destino real (nunca `<unknown>`).
- Sin `2>/dev/null` en ningún script.
- El manifest registra estado por recurso (dumped/enriched/pending/failed).

## Sitemap YAML spec (v1)

```yaml
version: 1
source:
  notion_database: <url>
  data_source: collection://<id>
  guides_count: N
  extracted_at: "<ISO>"
  extraction_mode: recursive
guides:
  - id: "01"
    skill: "Skill Name"
    type: Dura Tecnológica | Dura en Finanzas | Blanda Corporativa | Blanda Personal
    notion_url: https://app.notion.com/p/<id>
    local_path: docs/<tema>/<slug>/
    children:
      - { kind: notion_page, title: "...", notion_url: ..., local_path: ... }
    resources:
      - { kind: youtube, url: "..." }
      - { kind: article, url: "..." }
```

### Node kinds (fixed enum)
`notion_page | youtube | article | pdf | image | bookmark | notion_page_mention`

### Contract
- `local_path` of hub = folder; each subguide = `.md`. The wrapper dumps there.
- `resources` = inventory of external URLs only; NOT resolved in the sitemap.
- If `local_path` doesn't exist when the wrapper runs → fail explicitly (never silently).
- The YAML is regenerable from `notion-multi-workspace`; never edit by hand.

## Reusabilidad

Cualquier startup con una DB de Notion tipo "Biblioteca de Guías" puede apuntar
el crawler a su propia URL y obtener un volcado local + sitemap. La DB Vertivo
es la instancia de referencia.

## Related

- `shared/mcp/notion-multi-workspace/` — custom MCP (REST API) que bypassa el blind spot del nativo.
- `references/academic-scholar-research/protocol.md` — command SSOT.
- `commands/academic-scholar-research.md` — thin entry.
