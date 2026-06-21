# GitHub Official MCP Policy

## Purpose

Use the GitHub Official MCP Server as the primary GitHub integration for repository, issue, pull request, diff, workflow and check-status context.

## Default mode

Read-only.

Agents may read GitHub context only when the active work order explicitly needs it. GitHub MCP must not become a shortcut for full-repo scanning.

## Allowed agents

| Agent | Default access |
|---|---|
| PM | Read issues, PR metadata and milestone context |
| Architect | Read PR diff, architecture docs and issue context |
| QA | Read check status, test failure context and PR diff |
| Code Reviewer | Read PR diff, status checks and review context |
| DevOps Release | Read workflow, check and deployment status |
| Data Engineer | Read migration/schema PR diff only |

Backend and Frontend Developers should not use GitHub MCP by default. If necessary, they may read only their own active PR diff when the work order explicitly allows it.

## Human approval required

The following actions require human approval and a trace entry:

```text
create_issue
comment_on_pull_request
create_branch
update_pull_request_metadata
trigger_workflow
create_release
```

## Forbidden actions

```text
merge_pull_request
force_push
delete_branch
modify_repository_secrets
modify_branch_protection
change_repository_settings
bypass_required_checks
```

## Token policy

- Prefer fine-grained PATs or first-party IDE-managed auth.
- Use minimum scopes only.
- No admin scope.
- No secrets write scope.
- No repository settings write scope.
- Rotate tokens when roles or machine ownership changes.

## Branch and release policy

GitHub MCP must never bypass local gates:

```bash
node scripts/factory-check.mjs
node scripts/check-mcp-policy.mjs
node scripts/check-dependencies.mjs
node scripts/security-scanner.mjs
```

No merge/release may happen until QA and Code Reviewer states pass the repository's workflow gates.
