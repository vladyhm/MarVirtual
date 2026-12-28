import {readFile,writeFile} from 'node:fs/promises';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const a=JSON.parse(await readFile(dir+'/qa-ambiguous-a.json','utf8'));
const b=JSON.parse(await readFile(dir+'/qa-ambiguous-b.json','utf8'));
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
  for(const [id,path,label] of [[a.companyId,paths[0],'compañía'],[a.applicationId,paths[1],'aplicación']]){
    const item=(await search(id,path,label)).find(x=>x.id.toLowerCase()===id.toLowerCase());
    if(!item)throw new Error('OPTION');
    await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
  }
  const rows=await search('QA SPEC017',paths[2],'usuario');
  for(const f of [a,b])if(!rows.some(x=>x.id.toLowerCase()===f.userId.toLowerCase()))throw new Error('AMBIGUITY_NOT_FOUND');
  const status=page.waitForResponse(r=>new URL(r.url()).pathname===base+'status');
  await page.locator('aside button.btn-outline-primary').filter({hasText:b.marker}).click();
  if((await (await status).json()).state!=='MISSING')throw new Error('STATUS');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  return {spec:'SPEC017',matches:rows.length,ownMatches:2,explicitSelection:true,saved:false};
});
await writeFile(dir+'/qa-ambiguity.json',JSON.stringify(result,null,2));console.log('AMBIGUITY_PASS');
