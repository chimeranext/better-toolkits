# toolkits-initial-setup delta

## MODIFIED Requirements

### Requirement: OpenCode CLI entry

Headless or OpenCode-only setups SHALL use the harness one-liner
(`curl -fsSL https://toolkits.chimeranext.dev/install-<harness>.sh | bash`, with
`<harness>` = `opencode` | `claude` | `cursor` | `pi`) as the documented entry.
The bootstrap CLI stays available through its direct path
(`node <clone>/shared/bootstrap/cli/bin/better-toolkits.js setup`), never through
an npm package binary.

#### Scenario: OpenCode without plugin

- **WHEN** a developer has no Claude/Cursor plugin installed
- **THEN** documentation directs them to the harness one-liner
- **AND** the CLI runs the same protocol phases as the slash command
