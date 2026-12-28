import { readFile, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { readDatabaseCredential } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixturePath = resolve(process.argv[2] ?? '');
const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
if (fixture.state !== 'READY' || fixture.caseId !== 'TP-013-01' || fixture.companyIsActive !== 1 || fixture.applicationIsActive !== 1) throw new Error('ACTIVE_FIXTURE_REQUIRED');
const reportPath = resolve(here, `T018-eligibility-race-${fixture.companyCode}-${process.env.SPEC013_ATTEMPT ?? 'attempt01'}.json`);
const result = { caseId:'TP-013-04', producer:'Tester', scenario:'APPLICATION_BECOMES_INACTIVE_AFTER_REVIEW', state:'NOT_RUN', companyCode:fixture.companyCode, applicationCode:fixture.applicationCode, reviewState:null, saveHttp:null, saveErrorCode:null, dangerAlert:null, postcheck:null };
const allowedEndpoints = [
  'GET /api/RAG-MarVirtual/catalog/summary', 'POST /api/RAG-MarVirtual/conversations/list', 'POST /api/RAG-MarVirtual/conversations/open',
  'POST /api/RAG-MarVirtual/context/clear', 'POST /api/RAG-MarVirtual/company-application-link/v1/companies/search',
  'POST /api/RAG-MarVirtual/company-application-link/v1/applications/search', 'POST /api/RAG-MarVirtual/company-application-link/v1/status',
  'POST /api/RAG-MarVirtual/company-application-link/v1/save',
];
const sql = async (query, prefix) => {
  const { password } = await readDatabaseCredential(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'DB-DEV');
  const env = { ...process.env, SQLCMDPASSWORD:password };
  let run;
  try { run = spawnSync('sqlcmd.exe', ['-S','127.0.0.1,11433','-U','marvirtual_dev','-d','MarVirtualDb_Dev','-b','-W','-h','-1','-s','|','-Q',query], { env, encoding:'utf8', windowsHide:true, timeout:30000, maxBuffer:1024*1024 }); }
  finally { env.SQLCMDPASSWORD=''; delete env.SQLCMDPASSWORD; }
  const output = `${run.stdout ?? ''}\n${run.stderr ?? ''}`;
  const line = output.split(/\r?\n/u).map(x => x.trim()).find(x => x.startsWith(prefix));
  if (run.error || run.status !== 0 || !line) throw new Error(`SQL_STEP_FAILED_${prefix}`);
  return line;
};
const esc = value => String(value).replaceAll("'", "''");
let stage = 'SESSION';
try {
  const session = await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints }, async page => {
    await page.goto('http://localhost:4200/administracion-accesos', { waitUntil:'domcontentloaded' });
    await page.getByRole('heading', { name:'Asistente para acceso a los sistemas' }).waitFor();
    await page.getByRole('button', { name:'Vincular compañía con aplicación' }).click();
    await page.getByRole('heading', { name:'Capturando vínculo' }).waitFor();
    const select = async (type, name, code) => {
      const prompt = type === 'COMPANY' ? '¿Seleccione la compañía? Escribe para buscar y elige una coincidencia.' : '¿Seleccione la aplicación? Escribe para buscar y elige una coincidencia.';
      await page.getByPlaceholder(prompt).waitFor();
      await page.locator('input[name="question"]').fill(type === 'COMPANY' ? fixture.companyName : fixture.applicationName);
      await page.getByRole('button', { name:'Enviar consulta' }).click();
      await page.getByRole('button', { name:`${name} (${code})`, exact:true }).click();
    };
    stage = 'SELECT_AND_REVIEW';
    await select('COMPANY', fixture.companyName, fixture.companyCode);
    const statusWait = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/company-application-link/v1/status'));
    await select('APPLICATION', fixture.applicationName, fixture.applicationCode);
    const status = await statusWait;
    const statusBody = await status.json();
    result.reviewState = statusBody.state;
    await page.getByRole('region', { name:'Resumen del vínculo' }).waitFor();
    if (result.reviewState !== 'MISSING') throw new Error('EXPECTED_MISSING_BEFORE_REVIEW');
    stage = 'DEACTIVATE_SYNTHETIC_APPLICATION';
    const updateQuery = `SET NOCOUNT ON; SET XACT_ABORT ON; UPDATE security.Applications SET IsActive=0 WHERE Id='${fixture.applicationId}' AND Code=N'${esc(fixture.applicationCode)}' AND Name=N'${esc(fixture.applicationName)}' AND IsActive=1 AND NOT EXISTS(SELECT 1 FROM security.CompanyApplications WHERE ApplicationId='${fixture.applicationId}' AND GeneralCompanyId='${fixture.companyId}'); SELECT 'DEACTIVATED|' + CONVERT(varchar(10),@@ROWCOUNT);`;
    const updateLine = await sql(updateQuery, 'DEACTIVATED|');
    if (updateLine !== 'DEACTIVATED|1') throw new Error('SYNTHETIC_APPLICATION_NOT_DEACTIVATED');
    stage = 'SAVE_REVALIDATION';
    const saveResponse = page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/company-application-link/v1/save'));
    await page.getByRole('button', { name:'Guardar', exact:true }).click();
    const response = await saveResponse;
    result.saveHttp = response.status();
    try { result.saveErrorCode = (await response.json())?.code ?? null; } catch {}
    await page.getByText('La selección ya no corresponde a una compañía y aplicación activas. Revisa las selecciones antes de guardar.', { exact:true }).waitFor({ timeout:15000 });
    result.dangerAlert = await page.getByRole('alert').first().evaluate((element) => {
      const style = getComputedStyle(element);
      return { className:element.className, backgroundColor:style.backgroundColor, color:style.color, text:element.innerText };
    });
    if (!result.dangerAlert.className.includes('alert-danger')) throw new Error('DANGER_ALERT_STYLE_MISMATCH');
    if (result.saveHttp !== 404 || result.saveErrorCode !== 'ENTITY_NOT_ELIGIBLE') throw new Error('SAVE_DID_NOT_REJECT_INELIGIBLE_ENTITY');
    result.state = 'PASS_QA_FOCAL';
    return { routePath:new URL(page.url()).pathname };
  });
  result.authentication = session.authentication;
  result.authorization = session.authorization;
  result.sessionCleanup = session.cleanup;
} catch (error) {
  result.state = 'FAIL_QA';
  result.failureStage = stage;
  result.failureCode = String(error?.message ?? 'QA_FAILED').replace(/[^A-Z0-9_:-]/gi, '_').slice(0,100);
} finally {
  try {
    const postcheckQuery = `SET NOCOUNT ON; SELECT 'POSTCHECK|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.GeneralCompanies WHERE Id='${fixture.companyId}' AND Code=N'${esc(fixture.companyCode)}' AND IsActive=1)) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.Applications WHERE Id='${fixture.applicationId}' AND Code=N'${esc(fixture.applicationCode)}' AND IsActive=0)) + '|' + CONVERT(varchar(10),(SELECT COUNT(1) FROM security.CompanyApplications WHERE GeneralCompanyId='${fixture.companyId}' AND ApplicationId='${fixture.applicationId}'));`;
    const line = await sql(postcheckQuery, 'POSTCHECK|');
    const [, companyRows, inactiveApplicationRows, pairRows] = line.split('|');
    result.postcheck = { readOnly:true, companyRows, inactiveApplicationRows, pairRows };
    if (companyRows !== '1' || inactiveApplicationRows !== '1' || pairRows !== '0') result.state = 'FAIL_QA';
  } catch { result.state = 'FAIL_QA'; result.postcheck = { readOnly:true, state:'FAILED' }; }
}
result.completedAt = new Date().toISOString();
await writeFile(reportPath, `${JSON.stringify(result, null, 2)}\n`, { flag:'wx' });
console.log(JSON.stringify({ state:result.state, caseId:result.caseId, reviewState:result.reviewState, saveHttp:result.saveHttp, saveErrorCode:result.saveErrorCode, postcheck:result.postcheck, failureStage:result.failureStage ?? null, reportPath }));
if (result.state !== 'PASS_QA_FOCAL') process.exitCode = 1;
