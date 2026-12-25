# toolkits-initial-setup Specification

## ADDED Requirements

### Requirement: No repo-root MCP override
The repository root SHALL NOT carry an OpenCode MCP server
registration. Sessions started anywhere in the repo SHALL resolve the
canonical MCP servers from the global configuration written by
bootstrap setup (installed copies under the MCP destination), so a
fresh worktree needs no per-folder dependency state for MCP startup.

#### Scenario: Fresh worktree resolves global servers
- **WHEN** an OpenCode session starts in a fresh worktree that has no `node_modules` in any `shared/mcp` folder
- **THEN** the local MCP servers start from the global canonical registration without `ERR_MODULE_NOT_FOUND`

#### Scenario: Consumer machine never clones for MCPs
- **WHEN** a consumer machine runs bootstrap setup without cloning the repo source tree beyond the install surface
- **THEN** the canonical MCP commands point at the installed destination copies, not at repo-relative paths
