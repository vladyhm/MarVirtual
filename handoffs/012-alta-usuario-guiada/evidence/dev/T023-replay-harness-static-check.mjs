import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const current=fileURLToPath(import.meta.url);
const target=resolve(dirname(current),'T023-replay-once.mjs');
const source=await readFile(target,'utf8');
const count=needle=>source.split(needle).length-1;
const checks={
 normalizerLowercasesBothSides:source.includes("path.toLowerCase()===`${api.toLowerCase()}/${suffix.toLowerCase()}`"),
 requestConfirmListener:source.includes("if(!matchesApiPath(new URL(request.url()).pathname,'confirm')"),
 responseConfirmListener:source.includes("if(!matchesApiPath(new URL(response.url()).pathname,'confirm')"),
 confirmWaiters:count("waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'confirm')")===2,
 statusWaiter:source.includes("const statusResponse=page.waitForResponse(r=>matchesApiPath(new URL(r.url()).pathname,'status')&&"),
 noMixedCaseConfirmFilter:!source.includes("pathname.toLowerCase()===`${api}/confirm`")&&!source.includes("pathname.toLowerCase()!==`${api}/confirm`"),
 noMixedCaseStatusFilter:!source.includes("pathname.toLowerCase()===`${api}/status`")&&!source.includes("pathname.toLowerCase()!==`${api}/status`"),
 cleanupRunsInFinally:source.includes('finally{')&&source.includes('safe.cleanup=await cleanupFixture(fixtureUserId)'),
 noRawFetchReplay:!source.includes('fetch('),
};
const result={schemaVersion:1,caseId:'T023 pre-run static validation only; no login or business requests',checks,state:Object.values(checks).every(Boolean)?'PASS':'FAIL',scriptSha256:createHash('sha256').update(source).digest('hex').toUpperCase()};
const out=resolve(dirname(current),'T023-replay-harness-static-check-result.json');
await writeFile(out,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({...result,evidence:out,receiptSha256:createHash('sha256').update(await readFile(out)).digest('hex').toUpperCase()}));
if(result.state!=='PASS')process.exitCode=1;
