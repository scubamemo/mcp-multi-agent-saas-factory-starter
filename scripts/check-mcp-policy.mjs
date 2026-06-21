import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
let failed = false;

function fail(message) {
  console.error(`FAIL: ${message}`);
  failed = true;
}
function ok(message) {
  console.log(`OK: ${message}`);
}
function readJson(rel) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) {
    fail(`Missing ${rel}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    fail(`${rel} is invalid JSON: ${error.message}`);
    return null;
  }
}
function asArray(value) {
  return Array.isArray(value) ? value : [];
}
function includesAny(text, terms) {
  return terms.some(term => String(text ?? '').toLowerCase().includes(term.toLowerCase()));
}

const approved = readJson('factory/mcp/approved-servers.json');
const candidates = readJson('factory/mcp/candidates.json');
const denylist = readJson('factory/mcp/denylist.json');

const requiredDocs = [
  'factory/mcp/server-risk-policy.md',
  'factory/mcp/github-official.policy.md',
  'factory/mcp/modelcontextprotocol-reference-policy.md',
  'factory/mcp/mcp-registry-policy.md',
  '.agents/rules/mcp-server-governance.md'
];
for (const rel of requiredDocs) {
  if (!fs.existsSync(path.join(root, rel))) fail(`Missing MCP governance document: ${rel}`);
}

const denyIds = new Set(asArray(denylist?.servers).map(server => server.id));
const approvedServers = asArray(approved?.servers);
const candidateServers = asArray(candidates?.candidates);

if (approved?.policy !== 'allowlist-only') fail('approved-servers.json must use policy=allowlist-only');
if (candidateServers.length === 0) fail('candidates.json must contain at least one reference/sandbox candidate');

const approvedIds = new Set();
for (const server of approvedServers) {
  const prefix = `approved server ${server?.id ?? '<missing-id>'}`;
  for (const key of ['id', 'name', 'source', 'provider', 'category', 'risk', 'status']) {
    if (!server?.[key]) fail(`${prefix} missing ${key}`);
  }
  if (approvedIds.has(server.id)) fail(`Duplicate approved MCP server id: ${server.id}`);
  approvedIds.add(server.id);
  if (denyIds.has(server.id)) fail(`${prefix} is also present in denylist`);

  if (!Array.isArray(server.allowed_agents) || server.allowed_agents.length === 0) fail(`${prefix} must define allowed_agents`);
  if (!Array.isArray(server.default_allowed_actions) || server.default_allowed_actions.length === 0) fail(`${prefix} must define default_allowed_actions`);
  if (!Array.isArray(server.forbidden_actions) || server.forbidden_actions.length === 0) fail(`${prefix} must define forbidden_actions`);

  const risk = String(server.risk ?? '').toLowerCase();
  if (['high', 'critical'].includes(risk)) {
    if (!Array.isArray(server.human_approval_required_actions) || server.human_approval_required_actions.length === 0) {
      fail(`${prefix} is ${risk} risk but has no human_approval_required_actions`);
    }
    if (server.trace_required !== true) fail(`${prefix} is ${risk} risk and must require trace logging`);
  }

  const source = String(server.source ?? '');
  if (includesAny(source, ['modelcontextprotocol/servers'])) {
    if (server.allowed_in_production !== true || server.security_review_required !== true || server.sandbox_evaluated !== true) {
      fail(`${prefix} derives from modelcontextprotocol/servers but lacks explicit production promotion evidence`);
    }
  }

  if (server.id === 'github-official' || source === 'github/github-mcp-server') {
    const forbidden = new Set(asArray(server.forbidden_actions));
    for (const action of ['merge_pull_request', 'force_push', 'modify_repository_secrets', 'change_repository_settings']) {
      if (!forbidden.has(action)) fail(`${prefix} must forbid ${action}`);
    }
    const tokenPolicy = server.token_policy ?? {};
    for (const key of ['minimum_scopes_only', 'prefer_fine_grained_pat', 'no_admin_scope', 'no_secret_write_scope']) {
      if (tokenPolicy[key] !== true) fail(`${prefix} token_policy.${key} must be true`);
    }
    const defaultActions = new Set(asArray(server.default_allowed_actions));
    for (const action of ['read_pull_requests', 'read_pull_request_diff', 'read_check_status']) {
      if (!defaultActions.has(action)) fail(`${prefix} must allow read-only GitHub action ${action}`);
    }
  }
}

for (const candidate of candidateServers) {
  const prefix = `candidate MCP server ${candidate?.id ?? '<missing-id>'}`;
  for (const key of ['id', 'source', 'status', 'risk']) {
    if (!candidate?.[key]) fail(`${prefix} missing ${key}`);
  }
  if (approvedIds.has(candidate.id)) fail(`${prefix} is also approved; use exactly one lifecycle status`);
  if (String(candidate.source ?? '').includes('modelcontextprotocol/servers')) {
    if (candidate.allowed_in_production !== false) fail(`${prefix} from modelcontextprotocol/servers must be allowed_in_production=false by default`);
    if (candidate.sandbox_only !== true) fail(`${prefix} from modelcontextprotocol/servers must be sandbox_only=true`);
    if (candidate.security_review_required !== true) fail(`${prefix} from modelcontextprotocol/servers must require security review`);
  }
}

const governanceRule = fs.existsSync(path.join(root, '.agents/rules/mcp-server-governance.md'))
  ? fs.readFileSync(path.join(root, '.agents/rules/mcp-server-governance.md'), 'utf8')
  : '';
for (const phrase of ['Unknown MCP server = forbidden', 'GitHub Official MCP Server', 'modelcontextprotocol/servers', 'check-mcp-policy.mjs']) {
  if (!governanceRule.includes(phrase)) fail(`mcp-server-governance.md missing phrase: ${phrase}`);
}

if (failed) process.exit(1);
ok('MCP policy allowlist, candidate registry, denylist and governance docs are valid');
