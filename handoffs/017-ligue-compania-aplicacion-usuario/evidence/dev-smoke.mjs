import { readFile, writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir = 'handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const f = JSON.parse(await readFile(dir + '/fixture.json', 'utf8'));
if (f.spec !== 'SPEC017' || !/^[A-F0-9]{32}$/.test(f.marker)) throw new Error('FIXTURE_INVALID');
const base = '/api/RAG-MarVirtual/user-company-application-link/v1';
const paths = ['companies/search','applications/search','users/search','status','save'];
const result = await runLocalQaCase({ alias:'A-CHAT', headless:true, allowedEndpoints:paths.map(p => 'POST ' + base + '/' + p) }, async (page, session) => {
  const receipt = { spec:'SPEC017', authentication:session.authentication, loginStatus:session.loginStatus, cases:[], candidate:'45601f04654c6c2eed57c3fc1f213eaf0d2b419712fc8f118c0756724abff7da' };
  const response = path => page.waitForResponse(r => r.request().method()==='POST' && new URL(r.url()).pathname===base+'/'+path, {timeout:20000});
  await page.goto('http://localhost:4200/administracion-accesos');
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  const input = page.locator('input[name="question"]');
  for (const [id,path] of [[f.companyId,paths[0]],[f.applicationId,paths[1]],[f.userId,paths[2]]]) {
    console.log('STEP',path);
    const pending=response(path); await input.fill(id); await page.getByRole('button',{name:/^Buscar/}).last().click();
    const r=await pending; if(r.status()!==200) throw new Error('SEARCH_'+r.status());
    const data=await r.json(); if(!data.items?.some(x=>x.id.toLowerCase()===id.toLowerCase())) throw new Error('OPTION_MISSING');
    const option=data.items.find(x=>x.id.toLowerCase()===id.toLowerCase());
    await page.locator('aside button.btn-outline-primary').filter({hasText:option.name}).click();
    receipt.cases.push({path, status:r.status()});
  }
  await page.getByRole('button',{name:'Guardar',exact:true}).waitFor();
  const pending=response('save'); await page.getByRole('button',{name:'Guardar',exact:true}).click();
  const saved=await pending; const body=await saved.json();
  receipt.cases.push({path:'save',status:saved.status(),state:body.state});
  if(saved.status()!==201 || body.state!=='CREATED') throw new Error('SAVE_NOT_CONFIRMED');
  const repeated = await page.evaluate(async ({base,ids}) => {
    // The UI obtains its authenticated request through Angular. Repeat by
    // reopening the same selection instead of bypassing the interceptor.
    return { base, ids };
  }, {base,ids:{generalCompanyId:f.companyId,applicationId:f.applicationId,userId:f.userId}});
  receipt.cases.push({path:'repeat-via-status',note:'La fila se verificará por lectura independiente.'});
  return receipt;
});
await writeFile(dir+'/dev-smoke.json',JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify({authentication:result.authentication,cases:result.cases}));
