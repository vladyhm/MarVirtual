import { readDatabaseCredential } from './secret-reader.mjs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const credential = await readDatabaseCredential(resolve('secrets/Credenciales.env'), 'DB-DEV');
const env = { ...process.env };
try {
  env.FARO_SQL_EPHEMERAL = credential.password;
  const result = spawnSync('pwsh.exe', ['-NoProfile','-NonInteractive','-File', 'tools/faro-qa-runner/src/spec018-sql.ps1', ...(process.argv[2] ? ['-SqlFile',process.argv[2]] : [])], { env, encoding: 'utf8' });
  if (result.status !== 0) {
    const diagnostic = `${result.error?.code ?? ''} ${result.stderr ?? ''} ${result.stdout ?? ''}`;
    const category = /ENOENT/i.test(diagnostic) ? 'CLIENT_NOT_FOUND' : /login failed|18456/i.test(diagnostic) ? 'LOGIN_FAILED' : /timeout|network|server was not found|connection/i.test(diagnostic) ? 'CONNECTION_FAILED' : /WRONG_CONTEXT|NO_SCHEMA_ALTER/i.test(diagnostic) ? 'CONTEXT_OR_PERMISSION' : 'SQL_ERROR';
    const safeType = diagnostic.match(/SQL_CLIENT_FAILURE\|[A-Za-z0-9_.]+\|[A-Za-z0-9_.,]+/)?.[0];
    console.error('SQL_PREFLIGHT_FAILED', category, 'exit', result.status, safeType ?? ''); process.exitCode = 1;
  }
  else process.stdout.write(result.stdout);
} finally { credential.password = ''; env.SQLCMDPASSWORD = ''; delete env.SQLCMDPASSWORD; }
