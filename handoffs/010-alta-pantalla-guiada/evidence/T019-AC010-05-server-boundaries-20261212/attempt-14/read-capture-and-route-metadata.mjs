import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readDatabaseCredential } from '../../../../../tools/faro-qa-runner/src/secret-reader.mjs';

const dir = resolve('handoffs/010-alta-pantalla-guiada/evidence/T019-AC010-05-server-boundaries-20261212/attempt-14');
const outputPath = resolve(dir, 'readout.json');
const draftPath = resolve('handoffs/010-alta-pantalla-guiada/evidence/T006-design-20261211/0003-screen-registration-procedures-draft.sql');
const execFileAsync = promisify(execFile);
const scriptSha256 = createHash('sha256').update(await readFile(fileURLToPath(import.meta.url))).digest('hex');
let credential;
let childEnv;

const query = `SET NOCOUNT ON;
DECLARE @Definition nvarchar(max)=OBJECT_DEFINITION(OBJECT_ID(N'MARVIRTUAL.ScreenRegistration_Capture'));
SELECT CONCAT(N'DEFHEX|',CONVERT(varchar(max),CONVERT(varbinary(max),@Definition),2));
SELECT CONCAT(N'META|',s.name,N'|',t.name,N'|',c.name,N'|',ty.name,N'|',c.max_length,N'|',c.is_nullable)
FROM sys.columns AS c
JOIN sys.tables AS t ON t.object_id=c.object_id
JOIN sys.schemas AS s ON s.schema_id=t.schema_id
JOIN sys.types AS ty ON ty.user_type_id=c.user_type_id
WHERE c.name=N'Route' AND ((s.name=N'MARVIRTUAL' AND t.name=N'ScreenRegistrationOperations') OR (s.name=N'security' AND t.name=N'Screens'))
ORDER BY s.name,t.name;`;

try {
  credential = await readDatabaseCredential(resolve('D:/Proyectos/MarVirtualPlatform/.secrets/Credenciales.env'), 'DB-DEV');
  childEnv = { ...process.env, SQLCMDPASSWORD: credential.password };
  credential.password = '';
  const { stdout } = await execFileAsync('sqlcmd', [
    '-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev',
    '-b','-h','-1','-w','65535','-W','-s','|','-y','0','-Q',query,
  ], { env: childEnv, windowsHide:true, encoding:'utf8', timeout:45000, maxBuffer:4*1024*1024 });
  const lines = stdout.split(/\r?\n/u).map(line=>line.trim()).filter(Boolean);
  const defLine = lines.find(line=>line.startsWith('DEFHEX|'));
  const bodyHex = defLine?.slice('DEFHEX|'.length) ?? '';
  if (!/^(?:[0-9a-f]{2})+$/iu.test(bodyHex)) throw new Error('DEFINITION_UNAVAILABLE_OR_TRUNCATED');
  const bodyBytes = Buffer.from(bodyHex,'hex');
  const body = bodyBytes.toString('utf16le');
  const linesBody = body.replace(/^\uFEFF/u,'').split(/\r?\n/u);
  const routeIndex = linesBody.findIndex(line=>/ELSE\s+IF\s+@Field\s*=\s*'ROUTE'/iu.test(line));
  if (routeIndex < 0) throw new Error('ROUTE_VALIDATION_CLAUSE_NOT_FOUND');
  const routeClauseLines = linesBody.slice(routeIndex, routeIndex+4).map(line=>line.trim()).filter(Boolean);
  const normalize = value=>value.replace(/\s+/gu,' ').trim().toUpperCase();
  const draft = await readFile(draftPath,'utf8');
  const draftLines = draft.split(/\r?\n/u);
  const draftRouteIndex = draftLines.findIndex(line=>/ELSE\s+IF\s+@Field\s*=\s*'ROUTE'/iu.test(line));
  const draftRouteClause = draftRouteIndex < 0 ? [] : draftLines.slice(draftRouteIndex,draftRouteIndex+4).map(line=>line.trim()).filter(Boolean);
  const metadata = lines.filter(line=>line.startsWith('META|')).map(line=>{
    const [,schema,table,column,type,maxLength,isNullable]=line.split('|');
    return {schema,table,column,type,maxLength:Number(maxLength),isNullable:isNullable==='1'};
  });
  if (metadata.length !== 2) throw new Error('ROUTE_COLUMN_METADATA_INCOMPLETE');
  const readout = {
    observedAt:new Date().toISOString(), preflight:'PASS', database:'MarVirtualDb_Dev', databaseUser:'marvirtual_dev',
    scope:{procedure:'MARVIRTUAL.ScreenRegistration_Capture',columns:['MARVIRTUAL.ScreenRegistrationOperations.Route','security.Screens.Route'],rowsRead:0,otherProceduresRead:0},
    procedure:{bodyUtf16LeBytes:bodyBytes.length,bodyUtf16LeSha256:createHash('sha256').update(bodyBytes).digest('hex'),bodyCodeUnits:body.length,routeClauseLineIndex:routeIndex+1,routeValidationClause:routeClauseLines},
    routeColumnMetadata:metadata,
    t006Draft:{path:'handoffs/010-alta-pantalla-guiada/evidence/T006-design-20261211/0003-screen-registration-procedures-draft.sql',routeValidationClause:draftRouteClause,normalizedClauseMatch:routeClauseLines.map(normalize).join(' ')===draftRouteClause.map(normalize).join(' ')},
    helperSha256:scriptSha256,
  };
  await mkdir(dir,{recursive:true});
  await writeFile(outputPath,`${JSON.stringify(readout,null,2)}\n`);
  process.stdout.write(`${JSON.stringify({preflight:readout.preflight,procedure:readout.procedure,routeColumnMetadata:metadata,t006Draft:readout.t006Draft,helperSha256:scriptSha256})}\n`);
} catch (error) {
  process.stderr.write(`READOUT_FAIL category=${/^[A-Z0-9_]{1,64}$/u.test(String(error?.message??''))?error.message:'UNCLASSIFIED'}\n`);
  process.exitCode=1;
} finally {
  if(childEnv)delete childEnv.SQLCMDPASSWORD;
  childEnv=undefined;
  if(credential)credential.password='';
}
