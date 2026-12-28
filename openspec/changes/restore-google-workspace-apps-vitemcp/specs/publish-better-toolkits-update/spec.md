# publish-better-toolkits-update Specification

## REMOVED Requirements

### Requirement: Genera tarballs de los 5 MCP servers

**Reason**: El set canónico viteMCP pasó de 5 a 7 servers (se agregaron
`linear-multi-workspace`/`slack-multi-workspace` en #200 y se restaura
`google-workspace-apps` en este cambio); el conteo del título quedó obsoleto.
**Migration**: Reemplazado por el requirement ADDED siguiente en este delta.

## ADDED Requirements

### Requirement: Genera tarballs de los 7 MCP servers

El comando `/publish-better-toolkits-update` SHALL generar un tarball por cada MCP
server local del set canónico viteMCP (`notion-multi-workspace`, `linear-multi-workspace`,
`slack-multi-workspace`, `posthog-multi-workspace`, `google-workspace-apps`,
`social-media-ads-mcp`, `stitch-multi-workspace`) desde su fuente en `shared/mcp/` y
`shared/mcp/google-workspace-apps/`, y colocarlo en `apps/web/public/mcp/<name>.tar.gz`.

#### Scenario: Los 7 assets se generan

- **WHEN** se ejecuta `/publish-better-toolkits-update`
- **THEN** los 7 archivos `apps/web/public/mcp/<name>.tar.gz` existen y contienen el
  `package.json` + código del server correspondiente.

#### Scenario: El asset es reproducible

- **WHEN** se ejecuta el comando dos veces sobre el mismo commit
- **THEN** el contenido de cada tarball es determinístico para ese commit.
