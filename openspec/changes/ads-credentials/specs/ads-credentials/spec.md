# ads-credentials Specification

## Purpose
Per-workspace Ads credential resolution from a flat TOML file,
folded into the existing central resolver with unchanged legacy
layers beneath it.

## ADDED Requirements

### Requirement: TOML workspace resolution for Ads networks
The server SHALL resolve network credential fields from
`~/.config/ads/credentials.toml` (override
`ADS_CREDENTIALS_FILE`) using flat keys
`<alias>_<network>_<field>` plus an optional `default` alias:
explicit `workspace` alias fields win over `MEDIA_BUYER_*` env
fields, which win over the TOML `default` alias fields. Per-call
`credentials` fields SHALL still win over every layer, and the
legacy JSON config file SHALL remain the lowest layer.

#### Scenario: Explicit workspace beats env
- **WHEN** a tool is called with `workspace: "vertivo"` and network `meta`, and both TOML and env define an access token
- **THEN** the vertivo TOML token is used

#### Scenario: Per-call still wins over workspace
- **WHEN** a tool is called with both `workspace` and a per-call `credentials.access_token`
- **THEN** the per-call value is used for that field

#### Scenario: TOML default fallback
- **WHEN** no workspace is passed, env is unset, and the TOML sets `default`
- **THEN** the default alias fields for the network are used

#### Scenario: Unknown workspace lists names without values
- **WHEN** a tool is called with an alias that defines no fields for the requested network
- **THEN** the call fails naming available aliases for that network and no token value appears in the error

### Requirement: Workspace field on network operations
Every network operation schema SHALL carry the optional
`workspace` field beside `credentials`, and the router SHALL thread
it into credential resolution for that call.

#### Scenario: Google pair resolves together
- **WHEN** a Google operation runs with `workspace: "client-a"` and the TOML holds both access and developer tokens for that alias
- **THEN** both fields resolve from the same alias in one call

#### Scenario: Each workspace is an independent bundle per network
- **WHEN** the TOML defines two aliases (one startup or vertical each) with disjoint or overlapping subsets of meta, tiktok, linkedin, google, youtube, and spotify credentials
- **THEN** each call resolves only the named alias fields for the requested network, with no cross-workspace leakage

#### Scenario: Known alias without that network fails per network
- **WHEN** a tool is called with `workspace: "personal"` for google and that alias defines only meta credentials
- **THEN** the error states the workspace has no credentials for google and lists the aliases that do, without values
