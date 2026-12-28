import {readFile,writeFile} from 'node:fs/promises';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/qa-selection-fixture.json','utf8'));
const base='/api/RAG-MarVirtual/user-company-application-link/v1/';
const paths=['companies/search','applications/search','users/search','status'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+p)},async page=>{
  await page.goto('http://localhost:4200/administracion-accesos');
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  const search=async(query,path,label)=>{
    const pending=page.waitForResponse(r=>new URL(r.url()).pathname===base+path&&r.request().method()==='POST');
    await page.locator('input[name="question"]').fill(query);
    await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
    const r=await pending;if(r.status()!==200)throw new Error('SEARCH');
    return (await r.json()).items;
  };
  const missing=await search('SPEC017_NO_EXISTE_9F8E',paths[0],'compañía');
  if(missing.length)throw new Error('MISSING');
  const options=await search(f.companyId,paths[0],'compañía');
  if(!options.some(x=>x.id.toLowerCase()===f.companyId.toLowerCase()))throw new Error('COMPANY');
  await page.locator('aside button.btn-outline-primary').filter({hasText:options.find(x=>x.id.toLowerCase()===f.companyId.toLowerCase()).name}).click();
  for(const [id,path,label] of [[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
    const rows=await search(id,path,label), item=rows.find(x=>x.id.toLowerCase()===id.toLowerCase());
    if(!item)throw new Error('OPTION');
    const status=path===paths[2]?page.waitForResponse(r=>new URL(r.url()).pathname===base+'status'):null;
    await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
    if(status)await status;
  }
  await page.getByRole('button',{name:'Guardar',exact:true}).waitFor();
  await page.locator('aside').getByRole('button',{name:'Editar',exact:true}).first().click();
  await page.getByRole('button',{name:'Buscar compañía',exact:true}).waitFor();
  const panel=page.locator('aside .company-guided-capture');
  const text=await panel.innerText();
  if((text.match(/Pendiente/g)||[]).length<3)throw new Error('DEPENDENTS_NOT_CLEARED');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  return {spec:'SPEC017',missing:'EMPTY',selected:'VALID',editCompany:'DEPENDENTS_CLEARED',saved:false};
});
await writeFile(dir+'/qa-selection.json',JSON.stringify(result,null,2));console.log('SELECTION_PASS');
