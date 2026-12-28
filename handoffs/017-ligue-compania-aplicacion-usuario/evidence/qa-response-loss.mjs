import { readFile,writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/qa-loss-fixture.json','utf8'));
if(f.spec!=='SPEC017'||!/^[A-F0-9]{32}$/.test(f.marker))throw new Error('FIXTURE_INVALID');
const base='/api/RAG-MarVirtual/user-company-application-link/v1/';
const paths=['companies/search','applications/search','users/search','status','save'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+p)},async page=>{
  let writes=0, committed=false;
  await page.route('**'+base+'save',async route=>{
    writes++;
    const response=await route.fetch();
    const body=await response.json();
    committed=response.status()===201&&body.state==='CREATED';
    await route.abort('failed');
  });
  await page.goto('http://localhost:4200/administracion-accesos');
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  for(const [id,path,label] of [[f.companyId,paths[0],'compañía'],[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
    const pending=page.waitForResponse(r=>new URL(r.url()).pathname===base+path&&r.request().method()==='POST');
    await page.locator('input[name="question"]').fill(id);
    await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
    const r=await pending;if(r.status()!==200)throw new Error('SEARCH');
    const item=(await r.json()).items.find(x=>x.id.toLowerCase()===id.toLowerCase());
    if(!item)throw new Error('OPTION');
    const status=path===paths[2]?page.waitForResponse(r=>new URL(r.url()).pathname===base+'status'):null;
    await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
    if(status&&(await (await status).json()).state!=='MISSING')throw new Error('BASELINE');
  }
  await page.getByRole('button',{name:'Guardar',exact:true}).click();
  await page.getByRole('button',{name:'Consultar estado',exact:true}).waitFor();
  const status=page.waitForResponse(r=>new URL(r.url()).pathname===base+'status');
  await page.getByRole('button',{name:'Consultar estado',exact:true}).click();
  const body=await (await status).json();
  await page.getByText('El vínculo ya existe.',{exact:true}).waitFor();
  if(!committed||writes!==1||body.state!=='ACTIVE'||await page.getByRole('button',{name:'Guardar',exact:true}).count())throw new Error('RECOVERY_FAILED');
  return {spec:'SPEC017',committed,response:'ABORTED',status:body.state,saveRequests:writes};
});
await writeFile(dir+'/qa-response-loss.json',JSON.stringify(result,null,2));
console.log('RESPONSE_LOSS_RECOVERED');
