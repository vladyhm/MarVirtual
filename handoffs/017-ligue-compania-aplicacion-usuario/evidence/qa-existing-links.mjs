import {writeFile} from 'node:fs/promises';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const base='/api/RAG-MarVirtual/';
const paths=['company-application-link/v1/companies/search','company-application-link/v1/applications/search','company-application-link/v1/status',
 'role-screen-link/v1/roles/search','role-screen-link/v1/screens/search','role-screen-link/v1/status',
 'user-role-link/v1/users/search','user-role-link/v1/roles/search','user-role-link/v1/status'];
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:paths.map(p=>'POST '+base+p)},async page=>{
  let saves=0;page.on('request',r=>{if(new URL(r.url()).pathname.endsWith('/save'))saves++;});
  const observations=[];
  for(const [connector,label,path] of [
    ['Vincular compañía con aplicación','compañía',paths[0]],
    ['Vincular rol con pantalla','rol',paths[3]],
    ['Vincular usuario con rol','usuario',paths[6]]
  ]){
    await page.goto('http://localhost:4200/administracion-accesos');
    await page.getByRole('button',{name:connector,exact:true}).click();
    await page.getByRole('textbox',{name:/¿|Buscar/}).last().waitFor();
    const pending=page.waitForResponse(r=>new URL(r.url()).pathname===base+path&&r.request().method()==='POST');
    await page.locator('input[name="question"]').fill('a');
    await page.locator('input[name="question"]').press('Enter');
    const response=await pending;if(response.status()!==200)throw new Error('SEARCH_'+label);
    const options=page.locator('aside button.btn-outline-primary.d-block');
    await options.first().waitFor();
    await options.first().click();
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'hidden'});
    observations.push({connector,search:200,selected:true,cancelled:true});
  }
  if(saves)throw new Error('UNEXPECTED_SAVE');
  return {spec:'SPEC017',observations,saveRequests:saves};
});
await writeFile('handoffs/017-ligue-compania-aplicacion-usuario/evidence/qa-existing-links.json',JSON.stringify(result,null,2));
console.log('EXISTING_LINKS_PASS');
