import { readFile,writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/qa-regression-fixture.json','utf8'));
const base='/api/RAG-MarVirtual/user-company-application-link/v1/';
const paths=['companies/search','applications/search','users/search','status'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+p)},async page=>{
  let saves=0;page.on('request',r=>{if(new URL(r.url()).pathname===base+'save')saves++;});
  await page.goto('http://localhost:4200/administracion-accesos');
  for(const name of ['Vincular compañía con aplicación','Vincular rol con pantalla','Vincular usuario con rol']){
    await page.getByRole('button',{name,exact:true}).click();
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'hidden'});
  }
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  for(const [id,path,label] of [[f.companyId,paths[0],'compañía'],[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
    const pending=page.waitForResponse(r=>new URL(r.url()).pathname===base+path&&r.request().method()==='POST');
    await page.locator('input[name="question"]').fill(id);
    await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
    const response=await pending;if(response.status()!==200)throw new Error('SEARCH');
    const item=(await response.json()).items.find(x=>x.id.toLowerCase()===id.toLowerCase());
    if(!item)throw new Error('OPTION');
    const status=path===paths[2]?page.waitForResponse(r=>new URL(r.url()).pathname===base+'status'):null;
    await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
    if(status && (await (await status).json()).state!=='MISSING')throw new Error('BASELINE');
  }
  await page.getByRole('button',{name:'Guardar',exact:true}).waitFor();
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'hidden'});
  if(saves!==0)throw new Error('UNEXPECTED_SAVE');
  return {spec:'SPEC017',existingConnectors:3,cancelledReview:true,saveRequests:saves};
});
await writeFile(dir+'/qa-regression.json',JSON.stringify(result,null,2));
console.log('REGRESSION_CHECK_COMPLETED');
