# MCP Registry Policy

## Purpose

This repository maintains a private MCP governance registry under `factory/mcp/`.

```text
approved-servers.json = production allowlist
candidates.json = sandbox/evaluation list
denylist.json = always forbidden
```

Public MCP registries, marketplaces and discovery sites may be used for research, but they are never direct sources of execution authority.

## Registry promotion flow

```text
Discover -> Candidate -> Evaluate -> Human approve -> Approved allowlist -> Script validation -> Tool use
```

## Agent rule

Agents may propose a new MCP server but cannot use it until it is approved.

## Required checks

Before any MCP-enabled workflow proceeds:

```bash
node scripts/check-mcp-policy.mjs
```

`factory-check.mjs` also runs this policy check as a blocking gate.

## Private sub-registry principle

The factory's private registry is intentionally stricter than public registries. Public availability does not imply project approval.
