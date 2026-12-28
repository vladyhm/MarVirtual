import { readFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const f=JSON.parse(await readFile('handoffs/017-ligue-compania-aplicacion-usuario/evidence/fixture.json','utf8'));
const base='/api/RAG-MarVirtual/user-company-application-link/v1';
const paths=['companies/search','applications/search','users/search','status','save'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+'/'+p)},async page=>{
  const seen=[]; page.on('response',r=>{const path=new URL(r.url()).pathname;if(path.includes('user-company-application-link'))seen.push({path,status:r.status()});});
  await page.goto('http://localhost:4200/administracion-accesos');
  await page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'}).click();
  await page.locator('input[name="question"]').fill(f.companyId);
  await page.getByRole('button',{name:'Buscar compañía',exact:true}).click();
  await page.waitForTimeout(1500);
  return {seen,alerts:await page.locator('.alert').allTextContents(),buttonCount:await page.getByRole('button',{name:'Buscar compañía',exact:true}).count()};
});
console.log(JSON.stringify(result));
