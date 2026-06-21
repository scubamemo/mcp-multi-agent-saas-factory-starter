import fs from 'node:fs';
import path from 'node:path';

const [id, source, risk = 'high'] = process.argv.slice(2);

if (!id || !source) {
  console.log(`Usage:\n  node scripts/evaluate-mcp-server.mjs <server-id> <source> [risk]\n\nThis helper prints a candidate entry template. It does not approve the server.`);
  process.exit(0);
}

const root = process.cwd();
const candidate = {
  id,
  name: id,
  source,
  provider: source.split('/')[0] ?? 'unknown',
  category: 'candidate',
  status: 'candidate',
  risk,
  allowed_in_production: false,
  sandbox_only: true,
  security_review_required: true,
  reason: 'Candidate generated for human evaluation. This is not an approval.',
  evaluation_required: [
    'source_inspection',
    'secret_scope_review',
    'allowed_actions_definition',
    'forbidden_actions_definition',
    'sandbox_execution',
    'threat_model',
    'human_approval'
  ]
};

const candidatesPath = path.join(root, 'factory/mcp/candidates.json');
if (fs.existsSync(candidatesPath)) {
  try {
    const registry = JSON.parse(fs.readFileSync(candidatesPath, 'utf8'));
    if (Array.isArray(registry.candidates) && registry.candidates.some(entry => entry.id === id)) {
      console.error(`Candidate ${id} already exists in factory/mcp/candidates.json`);
      process.exit(1);
    }
  } catch {
    // Let check-mcp-policy report invalid JSON. This helper should still print the template.
  }
}

console.log(JSON.stringify(candidate, null, 2));
