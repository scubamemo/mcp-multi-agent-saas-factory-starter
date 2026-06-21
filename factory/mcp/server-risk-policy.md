# MCP Server Risk Policy

## Purpose

This factory treats MCP servers as privileged tools. An MCP server can expand an agent's effective permissions beyond normal file editing, so every server must be governed through an explicit allowlist.

## Default stance

```text
Unknown MCP server = forbidden.
Reference MCP server = sandbox-only.
High-risk MCP server = human approval for write-like actions.
Critical-risk MCP server = human approval plus security review.
```

Agents must never discover a server from a marketplace, registry, package manager, README, issue, PR comment, or generated file and use it directly. Discovery is allowed only as a candidate proposal.

## Risk levels

| Risk | Typical examples | Default policy |
|---|---|---|
| low | Read-only docs/search tools with no secrets | Allowed only if allowlisted |
| medium | Local file read, generated docs, package metadata | Path-scoped allowlist required |
| high | GitHub, filesystem, git, browser automation, external APIs | Read-only by default, HITL for writes |
| critical | Database, cloud provider, secrets, production infrastructure | Human approval and security review required |

## Required metadata for every approved server

Every approved server in `factory/mcp/approved-servers.json` must define:

```text
id
name
source
provider
category
risk
status
allowed_agents
default_allowed_actions
human_approval_required_actions for high/critical risk
forbidden_actions
token_policy when secrets or identity tokens are involved
trace_required
```

## Forbidden by default

- Production database writes.
- Repository secret modification.
- Branch protection modification.
- Force push.
- Pull request merge.
- Arbitrary shell execution.
- Unbounded filesystem access.
- Home directory access.
- Reading `.env`, credential stores or secret files.

## Trace requirement

Every non-trivial MCP use must be logged through `scripts/trace-logger.mjs` with:

```text
agent
work_order_id
server_id
action
reason
evidence
approval reference if required
```

The trace must be an audit summary, not hidden chain-of-thought.
