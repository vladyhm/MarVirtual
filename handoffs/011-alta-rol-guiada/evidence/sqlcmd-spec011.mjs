import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const [mode, inputPath] = process.argv.slice(2);
const here = resolve(fileURLToPath(new URL('.', import.meta.url)));
const root = resolve(here, '../../..');
if (!['preflight', 'script'].includes(mode) || (mode === 'script' && !inputPath)) {
  process.stderr.write('USAGE: sqlcmd-spec011.mjs preflight | script <sql-file>\n');
  process.exit(64);
}

const secret = await readDatabaseCredential(resolve(root, '.secrets/Credenciales.env'), 'DB-DEV');
const env = { ...process.env, SQLCMDPASSWORD: secret.password };
secret.password = '';
const args = ['-S', '127.0.0.1,11433', '-U', 'marvirtual_dev', '-d', 'MarVirtualDb_Dev', '-b', '-r', '1'];
if (mode === 'preflight') args.push('-Q', 'SET NOCOUNT ON; SELECT DB_NAME() AS DatabaseName, USER_NAME() AS DatabaseUser;');
else args.push('-i', resolve(root, inputPath));
const result = spawnSync('sqlcmd', args, { env, encoding: 'utf8', windowsHide: true, maxBuffer: 1024 * 1024 });
delete env.SQLCMDPASSWORD;
if (result.error) {
  process.stderr.write(`SQLCMD_STAGE=SPAWN ERROR=${result.error.code ?? 'UNKNOWN'}\n`);
  process.exit(70);
}
if (result.status === 0) {
  process.stdout.write(mode === 'preflight' ? 'SQLCMD_EXIT=0\n' + result.stdout : 'SQLCMD_EXIT=0\n');
  process.exit(0);
}
const sqlMessages = [...(result.stderr ?? ''), ...(result.stdout ?? '')].join('\n').match(/Msg\s+\d{5}/g) ?? [];
process.stderr.write(`SQLCMD_EXIT=${result.status ?? 'NONE'} SQL_MSGS=${[...new Set(sqlMessages)].join(',') || 'NONE'}\n`);
process.exit(result.status ?? 1);
