import { createHash, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
const workspace = path.resolve(process.cwd());
const appDir = path.join(workspace, 'MarVirtualWeb');
const originalOutput = path.join(workspace, 'handoffs/007-alta-compania-chat/evidence/DEV-ui/T014-flow-20261207-r6-final');
const output = path.join(originalOutput, 'recovery-20261207-2330');
const options = { flow: true, port: 4218 };
const buildManifest = JSON.parse(await readFile(path.join(originalOutput, 'build-manifest.json'), 'utf8'));
const manifest = JSON.parse(await readFile(path.join(originalOutput, 'preparation.json'), 'utf8'));
const browserRoot = path.resolve(workspace, buildManifest.buildDirectory);
const runId = buildManifest.runId;
const baseline = manifest.preservedSources;
const sources = buildManifest.sourceHashes;
for (const [file, expected] of Object.entries(buildManifest.files)) {
  const candidate = path.resolve(browserRoot, file);
  if (!candidate.startsWith(browserRoot + path.sep)) throw new Error('STATIC_ASSET_OUTSIDE_CANDIDATE');
  const observed = createHash('sha256').update(await readFile(candidate)).digest('hex').toUpperCase();
  if (observed !== expected) throw new Error('STATIC_CANDIDATE_HASH_MISMATCH');
}
const source = await readFile(path.join(appDir, 'scripts/spec007-company-registration.mjs'), 'utf8');
const start = source.indexOf('  const nonce = randomUUID();', source.indexOf('async function serve() {'));
const end = source.indexOf('\nfunction runnerHtml(');
if (start < 0 || end < start) throw new Error('ORIGINAL_STATIC_SERVER_NOT_FOUND');
const serverFunction = 'async function serveExisting() {\n' + source.slice(start, end);
const helpers = source.slice(end);
// El módulo generado conserva literalmente el servidor/runner existente, sin el build previo.
await writeFile(path.join(output, 'static-server-original-fragment.mjs'), serverFunction + helpers + '\nawait serveExisting();\n', 'utf8');
const environment = { workspace, appDir, output, options, buildManifest, manifest, browserRoot, runId, baseline, sources };
const bindings = Object.keys(environment).map(key => `const ${key} = globalThis.__SPEC007_STATIC_RECOVERY__.${key};`).join('\n');
const imports = "import { createHash, randomUUID } from 'node:crypto';\nimport { createServer } from 'node:http';\nimport { readFile, stat, writeFile } from 'node:fs/promises';\nimport path from 'node:path';\n";
globalThis.__SPEC007_STATIC_RECOVERY__ = environment;
const executable = imports + bindings + '\n' + serverFunction + helpers + '\nawait serveExisting();\n';
await import('data:text/javascript;base64,' + Buffer.from(executable).toString('base64'));
