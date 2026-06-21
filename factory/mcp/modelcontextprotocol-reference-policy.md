# ModelContextProtocol Reference Server Policy

## Classification

`modelcontextprotocol/servers` is treated as a reference implementation source and evaluation catalog, not a production allowlist.

## Production use

Forbidden by default.

A server derived from `modelcontextprotocol/servers` may be promoted only after:

```text
1. Source inspection
2. Risk classification
3. Allowed action definition
4. Forbidden action definition
5. Secret scope review
6. Sandbox execution
7. Threat model review
8. Human approval
9. Addition to factory/mcp/approved-servers.json
10. scripts/check-mcp-policy.mjs passing
```

## High-risk reference categories

These reference server categories are high-risk by default:

```text
filesystem
git
database
browser automation
cloud provider
secrets manager
shell/command runner
```

## No direct execution rule

Agents must not run arbitrary `npx`, `uvx`, `pip`, Docker, or package-manager-installed MCP servers from the reference repository unless that server is listed in `factory/mcp/approved-servers.json` or `factory/mcp/candidates.json` as sandbox-only.

## Candidate evaluation

Candidate entries belong in `factory/mcp/candidates.json`. A candidate is not approved. It may be discussed, tested in sandbox, or evaluated by a human, but autonomous agents must not use it for production work.
