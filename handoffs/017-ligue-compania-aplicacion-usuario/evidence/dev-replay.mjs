import { readFile, writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/fixture.json','utf8'));
if(f.spec!=='SPEC017' || !/^[A-F0-9]{32}$/.test(f.marker)) throw new Error('FIXTURE_INVALID');
const base='/api/RAG-MarVirtual/user-company-application-link/v1';
const paths=['companies/search','applications/search','users/search','status','save'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+'/'+p)},async page=>{
  await page.goto('http://localhost:4200/administracion-accesos');
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  for(const [id,path,label] of [[f.companyId,paths[0],'compañía'],[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
    const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===base+'/'+path);
    await page.locator('input[name="question"]').fill(id);
    await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
    const r=await response; if(r.status()!==200)throw new Error('SEARCH_FAILED');
    const item=(await r.json()).items.find(x=>x.id.toLowerCase()===id.toLowerCase());
    if(!item)throw new Error('ITEM_MISSING');
    const status=path===paths[2]?page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===base+'/status'):null;
    await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
    if(status){const s=await status; const body=await s.json();if(s.status()!==200||body.state!=='ACTIVE')throw new Error('STATUS_NOT_ACTIVE');}
  }
  if(await page.getByRole('button',{name:'Guardar',exact:true}).count())throw new Error('DUPLICATE_SAVE_VISIBLE');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  return {spec:'SPEC017',case:'existing-and-cancel',state:'PASS',duplicateSaveVisible:false};
});
await writeFile(dir+'/dev-replay.json',JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify(result));
