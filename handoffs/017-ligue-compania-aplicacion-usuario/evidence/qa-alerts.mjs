import {readFile,writeFile} from 'node:fs/promises';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/qa-alerts-fixture.json','utf8'));
const base='/api/RAG-MarVirtual/user-company-application-link/v1/';
const paths=['companies/search','applications/search','users/search','status','save'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+p)},async page=>{
  const checks=[];
  const inspect=async(type)=>{
    const el=page.locator('aside .company-guided-capture .alert-'+type);await el.waitFor();
    const style=await el.evaluate(e=>{const s=getComputedStyle(e);return {color:s.color,background:s.backgroundColor,font:s.fontFamily};});
    checks.push({type,...style});
  };
  const response=path=>page.waitForResponse(r=>new URL(r.url()).pathname===base+path&&r.request().method()==='POST');
  const open=async()=>{
    await page.goto('http://localhost:4200/administracion-accesos');
    await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
    await inspect('info');
    for(const [id,path,label] of [[f.companyId,paths[0],'compañía'],[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
      const pending=response(path);
      await page.locator('input[name="question"]').fill(id);
      await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
      const r=await pending;const item=(await r.json()).items.find(x=>x.id.toLowerCase()===id.toLowerCase());
      if(r.status()!==200||!item)throw new Error('SEARCH');
      const status=path===paths[2]?response('status'):null;
      await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
      if(status)await status;
    }
  };
  await open();
  const saved=response('save');await page.getByRole('button',{name:'Guardar',exact:true}).click();
  if((await saved).status()!==201)throw new Error('SAVE');
  await inspect('success');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  await open();await inspect('warning');
  if(await page.getByRole('button',{name:'Guardar',exact:true}).count())throw new Error('DUPLICATE');
  await page.getByRole('button',{name:'Cancelar',exact:true}).click();
  return {spec:'SPEC017',checks};
});
await writeFile(dir+'/qa-alerts.json',JSON.stringify(result,null,2));console.log('ALERTS_PASS');
