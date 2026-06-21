# Factory

Lean reusable factory guidance. Prefer these consolidated files over many micro-gates.

## MCP governance

Official MCP governance lives in `factory/mcp/`.

```text
approved-servers.json = production allowlist
candidates.json = sandbox/evaluation list
denylist.json = forbidden server/actions category registry
```

Validate with:

```bash
node scripts/check-mcp-policy.mjs
```
