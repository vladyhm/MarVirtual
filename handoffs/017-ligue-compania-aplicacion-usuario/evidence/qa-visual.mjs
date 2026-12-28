import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const result=await runLocalQaCase({alias:'A-CHAT',headless:true},async page=>{
  const results=[];
  for(const size of [{width:1280,height:800},{width:390,height:844}]){
    await page.setViewportSize(size);
    await page.goto('http://localhost:4200/administracion-accesos');
    const button=page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'});
    const reference=page.getByRole('button',{name:'Vincular compañía con aplicación',exact:true});
    await button.waitFor();
    await page.mouse.move(0,0);await page.waitForTimeout(600);
    const inspect=el=>el.evaluate(x=>{const s=getComputedStyle(x);return {color:s.color,background:s.backgroundColor,border:s.borderColor,radius:s.borderRadius,classes:x.className};});
    const before=await inspect(button), existing=await inspect(reference);
    if(before.color!==existing.color||before.border!==existing.border||before.radius!==existing.radius)throw new Error('CONNECTOR_STYLE');
    await button.click();
    await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
    if(await button.getAttribute('aria-pressed')!=='true')throw new Error('ACTIVE_STATE');
    const alert=page.locator('aside .company-guided-capture .alert-info');
    const alertStyle=await inspect(alert);
    if(!alertStyle.classes.includes('alert-info'))throw new Error('ALERT_STYLE');
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    await page.locator('button[aria-label="Vincular compañía, aplicación y usuario"][aria-pressed="false"]').waitFor();
    if(await button.getAttribute('aria-pressed')!=='false')throw new Error('CANCEL_STATE');
    results.push({viewport:size.width,before,existing,alertStyle,cancelled:true});
  }
  return {spec:'SPEC017',results,limitation:'Se verifican estilos iniciales, activación y cancelación; los demás tipos de alerta requieren casos específicos.'};
});
await writeFile(dir+'/qa-visual.json',JSON.stringify(result,null,2));
console.log('VISUAL_CHECK_COMPLETED');
