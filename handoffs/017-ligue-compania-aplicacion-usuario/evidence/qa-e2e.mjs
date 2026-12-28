import { readFile, writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f=JSON.parse(await readFile(dir+'/qa-fixture.json','utf8'));
if(f.spec!=='SPEC017'||!/^[A-F0-9]{32}$/.test(f.marker))throw new Error('FIXTURE_INVALID');
const base='/api/RAG-MarVirtual/user-company-application-link/v1';
const paths=['companies/search','applications/search','users/search','status','save'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+'/'+p)},async(page,s)=>{
  const cases=[];
  const response=p=>page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===base+'/'+p,{timeout:15000});
  for (const viewport of [{width:1280,height:800},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    await page.goto('http://localhost:4200/administracion-accesos');
    await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
    for(const [id,path,label] of [[f.companyId,paths[0],'compañía'],[f.applicationId,paths[1],'aplicación'],[f.userId,paths[2],'usuario']]){
      const pending=response(path);
      await page.locator('input[name="question"]').fill(id);
      await page.getByRole('button',{name:'Buscar '+label,exact:true}).click();
      const r=await pending; if(r.status()!==200)throw new Error('SEARCH_'+r.status());
      const item=(await r.json()).items.find(x=>x.id.toLowerCase()===id.toLowerCase());
      if(!item)throw new Error('NOT_FOUND');
      const status=path===paths[2]?response('status'):null;
      await page.locator('aside button.btn-outline-primary').filter({hasText:item.name}).click();
      if(status){const v=await status;const body=await v.json();if(v.status()!==200)throw new Error('STATUS');
        if(viewport.width===1280&&body.state!=='MISSING')throw new Error('BASELINE');
        if(viewport.width===390&&body.state!=='ACTIVE')throw new Error('REPLAY');
      }
    }
    const save=page.getByRole('button',{name:'Guardar',exact:true});
    if(viewport.width===1280){
      const pending=response('save'); await save.click();const r=await pending;
      if(r.status()!==201||(await r.json()).state!=='CREATED')throw new Error('SAVE');
      cases.push({viewport:viewport.width,state:'CREATED',http:201});
    }else{
      if(await save.count())throw new Error('DUPLICATE_BUTTON');
      await page.getByRole('button',{name:'Cancelar',exact:true}).click();
      cases.push({viewport:viewport.width,state:'ACTIVE',cancelled:true});
    }
  }
  return {spec:'SPEC017',authentication:s.authentication,loginStatus:s.loginStatus,cases};
});
await writeFile(dir+'/qa-e2e.json',JSON.stringify(result,null,2),{flag:'wx'});console.log(JSON.stringify(result));
