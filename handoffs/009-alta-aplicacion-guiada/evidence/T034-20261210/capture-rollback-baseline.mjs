import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readDatabaseCredential } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const execFileAsync = promisify(execFile);
const base = resolve('handoffs/009-alta-aplicacion-guiada/evidence/T034-20261210');
const credentialPath = resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env');
const modules = [
  ['MARVIRTUAL.Chat_GuidedConversationLifecycle', 'MARVIRTUAL', 'Chat_GuidedConversationLifecycle'],
  ['MARVIRTUAL.Chat_ApplicationRegistration', 'MARVIRTUAL', 'Chat_ApplicationRegistration'],
  ['MARVIRTUAL.Chat_CompanyRegistration', 'MARVIRTUAL', 'Chat_CompanyRegistration'],
];
const allowedStages = new Set(['SECRET_READ', 'SQLCMD', 'OUTPUT_FRAME', 'META_VALIDATION', 'PIECE_VALIDATION', 'LOCAL_COMPARE']);

function failure(stage, error = {}) {
  const streams = `${String(error.stdout ?? '')}\n${String(error.stderr ?? '')}`;
  const sqlMessages = [...new Set([...streams.matchAll(/\bMsg\s+(\d{5})\b/g)].map(match => match[1]))];
  const errorCode = typeof error.code === 'string' && /^[A-Z0-9_]{1,48}$/.test(error.code) ? error.code : null;
  const errno = Number.isInteger(error.errno) ? error.errno : (typeof error.errno === 'string' && /^[A-Z0-9_-]{1,48}$/.test(error.errno) ? error.errno : null);
  const syscall = typeof error.syscall === 'string' && /^[A-Za-z0-9_.-]{1,48}$/.test(error.syscall) ? error.syscall : null;
  return Object.assign(new Error('T034_READ_FAILED'), {
    stage: allowedStages.has(stage) ? stage : 'LOCAL_COMPARE',
    exitCode: Number.isInteger(error.code) ? error.code : null,
    errorCode,
    errno,
    syscall,
    sqlMessages,
  });
}

function shaUtf16(value) {
  return createHash('sha256').update(Buffer.from(value, 'utf16le')).digest('hex').toUpperCase();
}

function extractModule(sql, qualifiedName) {
  const escaped = qualifiedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = sql.match(new RegExp(`CREATE\\s+OR\\s+ALTER\\s+PROCEDURE\\s+${escaped}[\\s\\S]*?\\nGO(?:\\r?\\n|$)`, 'i'));
  return match ? match[0].replace(/GO(?:\r?\n|$)$/, '') : null;
}

function diffSummary(expected, actual) {
  const a = expected.split('\n');
  const b = actual.split('\n');
  const width = b.length + 1;
  const table = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * width + j] = a[i] === b[j]
        ? 1 + table[(i + 1) * width + j + 1]
        : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  const hunks = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; continue; }
    const startA = i;
    const startB = j;
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) {
      if (j < b.length && (i >= a.length || table[i * width + j + 1] >= table[(i + 1) * width + j])) j++;
      else if (i < a.length) i++;
      else break;
    }
    hunks.push({ expectedStart: startA + 1, expectedEnd: i, actualStart: startB + 1, actualEnd: j, removed: i - startA, added: j - startB });
  }
  return hunks;
}

async function readDefinitions() {
  let credential;
  let childEnv;
  try {
    try {
      credential = await readDatabaseCredential(credentialPath, 'DB-DEV');
      childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
      credential.password = '';
    } catch (error) {
      throw failure('SECRET_READ', error);
    }
    let stdout;
    try {
      ({ stdout } = await execFileAsync('sqlcmd', [
        '-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev',
        '-b', '-h', '-1', '-y', '0', '-w', '4096', '-W', '-i', resolve(base, 'T034-active-procedures-readonly.sql'),
      ], { env: childEnv, windowsHide: true, encoding: 'utf8', timeout: 30000, maxBuffer: 2 * 1024 * 1024 }));
    } catch (error) {
      throw failure('SQLCMD', error);
    }
    delete childEnv.SQLCMDPASSWORD;
    childEnv = undefined;
    const expectedNames = new Map(modules.map(([qualified], index) => [String(index + 1).padStart(2, '0'), qualified]));
    const meta = new Map();
    const pieces = new Map();
    for (const line of stdout.split(/\r?\n/).map(value => value.trim()).filter(Boolean)) {
      const metaMatch = line.match(/^META\|(\d{2})\|([^|]+)\|([^|]+)\|([^|]+)\|([A-F0-9]{64})\|(\d+)$/);
      if (metaMatch) {
        if (!expectedNames.has(metaMatch[1]) || meta.has(metaMatch[1])) throw failure('META_VALIDATION');
        meta.set(metaMatch[1], { name: metaMatch[2], database: metaMatch[3], user: metaMatch[4], hash: metaMatch[5], chars: Number(metaMatch[6]) });
        continue;
      }
      const pieceMatch = line.match(/^PIECE\|(\d{2})\|(\d{6})\|([A-Za-z0-9+/]+=*)$/);
      if (pieceMatch) {
        if (!expectedNames.has(pieceMatch[1])) throw failure('PIECE_VALIDATION');
        if (!pieces.has(pieceMatch[1])) pieces.set(pieceMatch[1], []);
        pieces.get(pieceMatch[1]).push({ chunk: Number(pieceMatch[2]), base64: pieceMatch[3] });
        continue;
      }
      throw failure('OUTPUT_FRAME');
    }
    if (meta.size !== 3 || pieces.size !== 3) throw failure('META_VALIDATION');
    const definitions = new Map();
    for (const [id, qualified] of expectedNames) {
      const record = meta.get(id);
      const chunks = pieces.get(id).sort((a, b) => a.chunk - b.chunk);
      if (!record || record.name !== qualified || record.database !== 'MarVirtualDb_Dev' || record.user !== 'marvirtual_dev') throw failure('META_VALIDATION');
      if (chunks.some((piece, index) => piece.chunk !== index + 1 || piece.base64.length === 0)) throw failure('PIECE_VALIDATION');
      const raw = Buffer.concat(chunks.map(piece => Buffer.from(piece.base64, 'base64')));
      if (raw.length !== record.chars * 2 || createHash('sha256').update(raw).digest('hex').toUpperCase() !== record.hash) throw failure('PIECE_VALIDATION');
      definitions.set(qualified, raw.toString('utf16le'));
    }
    return definitions;
  } catch (error) {
    if (error?.stage && allowedStages.has(error.stage)) throw error;
    throw failure('LOCAL_COMPARE', error);
  } finally {
    if (childEnv) delete childEnv.SQLCMDPASSWORD;
    if (credential) credential.password = '';
  }
}

try {
  const definitions = await readDefinitions();
  const snapshot = JSON.parse((await readFile(resolve(base, 'T034-baseline-DEV-readonly-azul.json'), 'utf8')).replace(/^\uFEFF/, ''));
  const rollbackText = await readFile(resolve(base, 'T034-rollback-verified.sql'), 'utf8');
  const draftText = await readFile(resolve(base, '004_T034_CancellationOperationId.review.sql'), 'utf8');
  process.stdout.write('T034_DEFINITION_READ=PASS MODULES=3 OUTPUT=BODIES_OMITTED\n');
  for (const [qualified] of modules) {
    const actual = definitions.get(qualified);
    const expected = snapshot.modules.find(module => module.name === qualified)?.definition;
    const rollback = extractModule(rollbackText, qualified);
    const draft = extractModule(draftText, qualified);
    if (typeof expected !== 'string' || !rollback || !draft) throw failure('LOCAL_COMPARE');
    const actualBody = actual.slice(actual.indexOf('\n') + 1);
    const expectedBody = expected.slice(expected.indexOf('\n') + 1);
    const rollbackBody = rollback.slice(rollback.indexOf('\n') + 1);
    const draftBody = draft.slice(draft.indexOf('\n') + 1);
    const hunks = diffSummary(expectedBody, actualBody);
    process.stdout.write(`${qualified}\n`);
    process.stdout.write(` FULL_ACTIVE=${shaUtf16(actual)} FULL_SNAPSHOT=${shaUtf16(expected)} FULL_ROLLBACK=${shaUtf16(rollback)} FULL_DRAFT=${shaUtf16(draft)}\n`);
    process.stdout.write(` BODY_ACTIVE=${shaUtf16(actualBody)} BODY_SNAPSHOT=${shaUtf16(expectedBody)} BODY_ROLLBACK=${shaUtf16(rollbackBody)} BODY_DRAFT=${shaUtf16(draftBody)}\n`);
    process.stdout.write(` BODY_MATCH_SNAPSHOT=${actualBody === expectedBody ? 'YES' : 'NO'} BODY_MATCH_ROLLBACK=${actualBody === rollbackBody ? 'YES' : 'NO'} BODY_MATCH_DRAFT=${actualBody === draftBody ? 'YES' : 'NO'} DIFF_HUNKS=${hunks.length}`);
    for (const hunk of hunks.slice(0, 8)) process.stdout.write(` [snapshot:${hunk.expectedStart}-${hunk.expectedEnd} active:${hunk.actualStart}-${hunk.actualEnd} -${hunk.removed}/+${hunk.added}]`);
    process.stdout.write('\n');
  }
} catch (error) {
  const stage = allowedStages.has(error?.stage) ? error.stage : 'LOCAL_COMPARE';
  const exitCode = Number.isInteger(error?.exitCode) ? error.exitCode : 'NA';
  const errorCode = typeof error?.errorCode === 'string' ? error.errorCode : 'NONE';
  const errno = error?.errno ?? 'NONE';
  const syscall = typeof error?.syscall === 'string' ? error.syscall : 'NONE';
  const sqlMessages = Array.isArray(error?.sqlMessages) ? error.sqlMessages.join(',') : '';
  process.stdout.write(`T034_DEFINITION_READ=FAIL STAGE=${stage} EXIT=${exitCode} CODE=${errorCode} ERRNO=${errno} SYSCALL=${syscall} SQL_MSGS=${sqlMessages || 'NONE'}\n`);
  process.exitCode = 1;
}
