# Find Largest Files in Drive (gwscli, adapted)

> Provenance: adapted from `googleworkspace/cli` recipe
> `gdrive-recipe-find-large-files` (Apache-2.0). The original one-liner
> (`orderBy: "quotaBytesUsed desc"`) targets the community `gws`
> Discovery surface and **cannot** be transliterated: in the official
> `gwscli`, `drive search_files --orderBy` accepts only `modifiedTime`
> and `viewedByMeTime`, and `drive list_recent_files` accepts only
> `recency`, `lastModified`, and `lastModifiedByMe` (verified via
> `--help`, 2026-12-14). There is also no size query term.
> Load `gwscli-shared` (adapted) first.

## Adapted Procedure (enumerated, with limits)

1. Enumerate candidates metadata-only (no content snippets):

```bash
gwscli drive list_recent_files --pageSize 50 --excludeContentSnippets
gwscli drive search_files --query "owner = 'me' and trashed = false" --pageSize 50 --excludeContentSnippets
```

2. For each candidate that may be large, read size fields:

```bash
gwscli drive get_file_metadata --fileId <id>   # confirm size/quota fields via --schema first
```

3. Sort client-side by the size field from step 2 (e.g. with `jq -s`
   over collected metadata) and review with the user before any
   trash/share action.

## Limits (read before running at scale)

- Enumeration is **incomplete by construction**: recent/search pages are
  not a full-account size ranking. Treat results as "largest among
  sampled", never "largest in Drive".
- Per-file metadata calls cost API quota and tokens; keep `--pageSize`
  and candidate counts small.
- For a true account-wide size ranking, use the
  `google-multi-workspace` MCP Drive tools instead (`list` via rclone
  returns per-file sizes for the whole remote; sort locally), and for
  Gmail quota use `larger:<size>` queries with `gmail_search_summary`.
