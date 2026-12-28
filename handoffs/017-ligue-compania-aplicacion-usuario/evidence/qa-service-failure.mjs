import {writeFile} from 'node:fs/promises';
import {runLocalQaCase} from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const base='/api/RAG-MarVirtual/user-company-application-link/v1/';
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:['POST '+base+'companies/search']},async page=>{
  const observations=[];
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    await page.goto('http://localhost:4200/administracion-accesos');
    const button=page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'});
    await button.focus();
    const focus=await button.evaluate(e=>e===document.activeElement);
    if(!focus)throw new Error('FOCUS');
    await button.press('Enter');
    const info=page.locator('aside .company-guided-capture .alert-info');
    await info.waitFor();
    await page.route('**'+base+'companies/search',route=>route.abort('failed'));
    await page.locator('input[name="question"]').fill('SPEC017');
    await page.getByRole('button',{name:'Buscar compañía',exact:true}).click();
    const danger=page.locator('aside .company-guided-capture .alert-danger');
    await danger.waitFor();
    const style=await danger.evaluate(e=>{const s=getComputedStyle(e);return {color:s.color,background:s.backgroundColor};});
    await page.unroute('**'+base+'companies/search');
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor({state:'hidden'});
    observations.push({viewport:viewport.width,keyboard:true,info:true,serviceFailure:'DANGER',style,cancelled:true});
  }
  return {spec:'SPEC017',observations};
});
await writeFile('handoffs/017-ligue-compania-aplicacion-usuario/evidence/qa-service-failure.json',JSON.stringify(result,null,2));
console.log('SERVICE_FAILURE_PASS');
