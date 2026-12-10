/**
 * Gate 1 — contract coverage.
 *
 * Deterministic: no AI involved. Lists the suite with Playwright, collects the
 * contract-id tags, and checks that every transition, boundary and worked
 * example in knowledge/contracts has at least one test.
 *
 * The report is rendered by this script, not written by an agent, so it has the
 * same shape every time and only shows the sections that apply.
 *
 * Exit code 1 blocks the pipeline (locally and in CI) when a row is missing.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { loadAllContracts, rowIds } from '../src/domain/contracts';

interface Spec { title: string; tags: string[]; file: string }
interface Suite { specs?: Spec[]; suites?: Suite[] }

function listTaggedTests(): Map<string, Set<string>> {
  let json: string;
  try {
    json = execFileSync('npx', ['playwright', 'test', '--list', '--reporter=json'], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch (err) {
    json = (err as { stdout?: string }).stdout ?? '';
  }
  const report = JSON.parse(json) as { suites: Suite[]; errors?: { message: string }[] };
  if (report.errors?.length) {
    console.error('Gate 1 could not list the suite:\n' + report.errors.map((e) => `- ${e.message}`).join('\n'));
    process.exit(2);
  }
  const byTag = new Map<string, Set<string>>();
  const walk = (suite: Suite): void => {
    for (const spec of suite.specs ?? []) {
      for (const raw of spec.tags) {
        const tag = raw.replace(/^@/, '');
        if (!byTag.has(tag)) byTag.set(tag, new Set());
        byTag.get(tag)!.add(`${spec.file} › ${spec.title}`);
      }
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  report.suites.forEach(walk);
  return byTag;
}

const contracts = loadAllContracts().sort((a, b) => a.id.localeCompare(b.id));
const tagged = listTaggedTests();

const rows = contracts.flatMap((c) => rowIds(c).map((r) => ({ ...r, contract: c.id })));
const missing = rows.filter((r) => !tagged.has(r.id));
const knownIds = new Set(rows.map((r) => r.id));
const contractPrefixes = new Set(contracts.map((c) => `${c.id}-`));
const orphans = [...tagged.keys()]
  .filter((t) => [...contractPrefixes].some((p) => t.startsWith(p)) && !knownIds.has(t))
  .sort();

const pass = missing.length === 0 && orphans.length === 0;

const lines: string[] = [];
lines.push('## Gate 1 · Contract coverage');
lines.push('');
lines.push(
  '**Scope:** every transition, boundary and worked example in `knowledge/contracts` must have at least one test tagged with its id, so generated tests cannot skip a rule.',
);
lines.push('');
lines.push(`**Result:** ${pass ? '✅ PASS' : '❌ BLOCKED'} · ${rows.length - missing.length}/${rows.length} rows covered`);
lines.push('');
lines.push('| Contract | Transitions | Boundaries | Examples | Covered |');
lines.push('|---|---|---|---|---|');
for (const c of contracts) {
  const own = rows.filter((r) => r.contract === c.id);
  const count = (kind: string) => own.filter((r) => r.kind === kind).length;
  const covered = own.filter((r) => tagged.has(r.id)).length;
  lines.push(`| ${c.id} · ${c.title} | ${count('transition')} | ${count('boundary')} | ${count('example')} | ${covered}/${own.length} |`);
}

if (missing.length > 0) {
  lines.push('');
  lines.push('### Missing tests');
  for (const r of missing) lines.push(`- \`${r.id}\` (${r.kind}) ${r.label}`);
}

if (orphans.length > 0) {
  lines.push('');
  lines.push('### Tags with no contract row');
  for (const t of orphans) lines.push(`- \`@${t}\`: ${[...tagged.get(t)!][0]}`);
}

const report = lines.join('\n') + '\n';

mkdirSync('reports', { recursive: true });
writeFileSync('reports/gate-1.md', report);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
process.stdout.write(report);
process.exit(pass ? 0 : 1);
