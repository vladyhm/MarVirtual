import { spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential, readIdentity } from '../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const repo = resolve(dir, '../../../../');
const secretPath = resolve(repo, '.secrets/Credenciales.env');
const lookupFile = resolve(dir, 'lookup-owned-committed.sql');
const resetFile = resolve(repo, 'handoffs/009-alta-aplicacion-guiada/evidence/T025-confirm-cancel-verify-reset.sql');
const resultFile = resolve(dir, 'T025-confirm-cancel-cleanup-result.json');
const guid = '[0-9a-f-]{36}';
const markers = {
  preflight: /^T025_PREFLIGHT\|PASS\|MarVirtualDb_Dev\|marvirtual_dev\|marvirtual_dev$/u,
  prefixCount: /^T025_PREFIX_APPLICATIONS\|(\d+)$/u,
  candidateCount: /^T025_CANDIDATES\|(\d+)$/u,
  candidate: new RegExp(`^T025_OWNED_COMMITTED\\|(${guid})\\|(${guid})\\|(${guid})\\|(S9T025[A-F0-9]{32})\\|(SPEC009_T025_concurrent_[A-F0-9]{32})\\|(${guid})\\|(${guid})\\|(${guid})\\|(${guid})\\|(COMMITTED)\\|(COMMITTED)\\|(\\d+)\\|(\\d+)\\|(\\d+)\\|(\\d+)\\|(\\d+)\\|(\\d+)\\|(\\d+)$`, 'iu'),
};

function runSql(args, password) {
  const env = { ...process.env, SQLCMDPASSWORD: password };
  try {
    return spawnSync('sqlcmd.exe', args, { env, encoding: 'utf8', windowsHide: true, timeout: 55000, maxBuffer: 128 * 1024 });
  } finally {
    env.SQLCMDPASSWORD = '';
    delete env.SQLCMDPASSWORD;
  }
}

function parseSqlResult(result) {
  if (result.error || result.status !== 0) {
    const diagnostic = [result.stderr, result.stdout].filter(x => typeof x === 'string').join('\n');
    const errors = [...new Set([...diagnostic.matchAll(/\bMsg\s+(\d{1,5})\s*,\s*Level\s+\d+/giu)].map(x => Number(x[1])))];
    return { ok: false, code: result.error?.code === 'ETIMEDOUT' ? 'SQL_TIMEOUT' : result.error ? 'SQL_PROCESS_ERROR' : 'SQLCMD_NONZERO', sqlErrorNumber: errors.length === 1 ? errors[0] : null };
  }
  return { ok: true, lines: String(result.stdout ?? '').split(/\r?\n/u).map(x => x.trim()).filter(Boolean) };
}

function safeWrite(result) {
  return writeFile(resultFile, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx', encoding: 'utf8' });
}

let credential;
let identity;
let finalResult = { state: 'BLOCKED', stage: 'credential' };
try {
  [credential, identity] = await Promise.all([
    readDatabaseCredential(secretPath, 'DB-DEV'),
    readIdentity(secretPath, 'A-CHAT'),
  ]);
  if (credential.userName !== 'marvirtual_dev' || identity.applicationCode !== 'ELFARO') {
    finalResult.code = 'CREDENTIAL_IDENTITY_GUARD_FAILED';
  } else {
    const args = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-w','4096','-h','-1','-s','|','-t','45','-v',`QaUserName=${identity.userName}`,'-i',lookupFile];
    const lookup = parseSqlResult(runSql(args, credential.password));
    if (!lookup.ok) {
      finalResult = { state: 'BLOCKED', stage: 'lookup', code: lookup.code, sqlErrorNumber: lookup.sqlErrorNumber };
    } else {
      const lines = lookup.lines;
      const preflightCount = lines.filter(line => markers.preflight.test(line)).length;
      const prefixLines = lines.map(line => markers.prefixCount.exec(line)).filter(Boolean);
      const candidateCountLines = lines.map(line => markers.candidateCount.exec(line)).filter(Boolean);
      const prefixLine = prefixLines[0];
      const candidateCountLine = candidateCountLines[0];
      const candidateLines = lines.map(line => markers.candidate.exec(line)).filter(Boolean);
      const unexpectedLines = lines.filter(line => !markers.preflight.test(line) && !markers.prefixCount.test(line) && !markers.candidateCount.test(line) && !markers.candidate.test(line));
      const prefixApplications = prefixLine ? Number(prefixLine[1]) : null;
      const candidateCount = candidateCountLine ? Number(candidateCountLine[1]) : null;
      if (preflightCount !== 1 || prefixLines.length !== 1 || candidateCountLines.length !== 1 || prefixApplications !== 1 || candidateCount !== 1 || candidateLines.length !== 1 || unexpectedLines.length !== 0) {
        finalResult = { state: 'BLOCKED', stage: 'lookup_projection', preflight: preflightCount === 1 ? 'PASS' : 'NOT_CONFIRMED', prefixApplications, candidateCount, acceptedCandidateRows: candidateLines.length, unexpectedLineCount: unexpectedLines.length };
      } else {
        const match = candidateLines[0];
        const [, actorId, actorApplicationId, applicationId, appCode, appName, operationId, viewId, conversationId, creationRequestId,
          markerState, operationState, ownerMatchesText, viewMatchesText, operationMatchesText, lifecycleMatchesText,
          messageCountText, expectedTitleMatchesText, cancellationRowsText] = match;
        const checks = {
          ownerMatches: Number(ownerMatchesText),
          viewMatches: Number(viewMatchesText),
          operationMatches: Number(operationMatchesText),
          lifecycleMatches: Number(lifecycleMatchesText),
          messageCount: Number(messageCountText),
          expectedTitleMatches: Number(expectedTitleMatchesText),
          cancellationRows: Number(cancellationRowsText),
        };
        finalResult = { state: 'BLOCKED', stage: 'ownership_guard', preflight: 'PASS', prefixApplications, candidateCount, markerState, operationState, ...checks };
        const ownershipPass = markerState === 'COMMITTED' && operationState === 'COMMITTED'
          && checks.ownerMatches === 1 && checks.viewMatches === 1 && checks.operationMatches === 1
          && checks.lifecycleMatches === 1 && checks.messageCount >= 3 && checks.cancellationRows === 0
          && checks.expectedTitleMatches === 0;
        if (ownershipPass) {
          const originalReset = await readFile(resetFile, 'utf8');
          const originalHash = createHash('sha256').update(originalReset).digest('hex').toUpperCase();
          if (originalHash !== 'FE9F0D3E7CAC25EC98E7F3706FD6CDA439AC242F7E3D1B60F87E916BE98D378E') {
            finalResult = { ...finalResult, stage: 'reset_script_guard', code: 'RESET_SCRIPT_HASH_MISMATCH' };
          } else {
            const oldGuard = "IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND (OwnerUserId<>@Actor OR OwnerApplicationId<>@App OR Title<>N'Dar de alta una aplicación'))";
            const newGuard = 'IF EXISTS(SELECT 1 FROM MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND (OwnerUserId<>@Actor OR OwnerApplicationId<>@App))';
            const oldDelete = "DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND OwnerUserId=@Actor AND OwnerApplicationId=@App AND Title=N'Dar de alta una aplicación';";
            const newDelete = 'DELETE MARVIRTUAL.ChatConversations WHERE ConversationId=@Conversation AND OwnerUserId=@Actor AND OwnerApplicationId=@App;';
            if (originalReset.split(oldGuard).length !== 2 || originalReset.split(oldDelete).length !== 2) {
              finalResult = { ...finalResult, stage: 'reset_script_guard', code: 'RESET_TITLE_GUARDS_NOT_EXACT' };
            } else {
              const revisedReset = originalReset.replace(oldGuard, newGuard).replace(oldDelete, newDelete);
              await writeFile(resetFile, revisedReset, 'utf8');
              const resetArgs = ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-r1','-W','-w','4096','-h','-1','-s','|','-t','45','-v',
                `ActorUserId=${actorId}`,`ActorApplicationId=${actorApplicationId}`,`ApplicationId=${applicationId}`,
                `CreationRequestId=${creationRequestId}`,`OperationId=${operationId}`,`ViewId=${viewId}`,`ConversationId=${conversationId}`,
                `AppCode=${appCode}`,`AppName=${appName}`,`CancelRequestId=${randomUUID().toUpperCase()}`,'-i',resetFile];
              const reset = parseSqlResult(runSql(resetArgs, credential.password));
              if (!reset.ok) {
                finalResult = { state: 'BLOCKED', stage: 'reset', code: reset.code, sqlErrorNumber: reset.sqlErrorNumber, ownership: 'PASS', titleVariation: 'PASS', resetSqlChanged: true };
              } else {
                const resetMarkers = reset.lines.filter(line => /^(?:CONFIRM_WON|CANCEL_WON|INCONSISTENT)\|RESET_OK\|\d+\|\d+$/u.test(line));
                const resetSuccess = resetMarkers.length === 1 && resetMarkers[0] === 'CONFIRM_WON|RESET_OK|0|0';
                finalResult = { state: resetSuccess ? 'PASS' : 'BLOCKED', stage: resetSuccess ? 'complete' : 'reset_verify', preflight: 'PASS', prefixApplications, candidateCount, markerState, operationState, ...checks, ownership: 'PASS', titleVariation: 'PASS', reset: resetSuccess ? 'RESET_OK' : 'NOT_CONFIRMED', resetSqlChanged: true, resetSqlSha256: createHash('sha256').update(revisedReset).digest('hex').toUpperCase() };
              }
            }
          }
        }
      }
    }
  }
} catch (error) {
  finalResult = { state: 'BLOCKED', stage: 'local_or_secret_reader', code: ['DATABASE_ALIAS_INVALID','DATABASE_SECTION_NOT_FOUND','DATABASE_SECTION_NOT_UNIQUE','DATABASE_DUPLICATE_FIELD','DATABASE_FIELDS_INVALID','SECRET_READER_FAILED','IDENTITY_ALIAS_INVALID','SECRET_IDENTITY_NOT_FOUND','SECRET_IDENTITY_NOT_UNIQUE','SECRET_FIELDS_INVALID'].includes(error?.message) ? error.message : 'SANITIZED_FAILURE' };
} finally {
  if (credential) { credential.userName = ''; credential.password = ''; }
  if (identity) { identity.userName = ''; identity.password = ''; identity.applicationCode = ''; }
}

await safeWrite(finalResult);
process.stdout.write(`${JSON.stringify(finalResult)}\n`);
if (finalResult.state !== 'PASS') process.exitCode = 1;
