import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
import { writeFile } from 'node:fs/promises';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const result=await runLocalQaCase({alias:'A-CHAT',headless:true},async page=>{
  await page.goto('http://localhost:4200/administracion-accesos');
  const button=page.getByRole('button',{name:'Vincular compañía, aplicación y usuario'});
  const reference=page.getByRole('button',{name:'Vincular compañía con aplicación',exact:true});
  const inspect=async el=>el.evaluate(x=>{const s=getComputedStyle(x);return {classes:x.className,color:s.color,background:s.backgroundColor,border:s.borderColor,font:s.fontFamily,size:s.fontSize,focusVisible:x.matches(':focus-visible')};});
  const measurements={};
  for(const size of [{width:1280,height:800},{width:390,height:844}]){
    await page.setViewportSize(size);
    const before=await inspect(button), existing=await inspect(reference);
    await button.click(); await page.getByRole('heading',{name:'Capturando vínculo'}).waitFor();
    const active=await inspect(button);
    const panel=page.locator('aside .company-guided-capture');
    const notice=panel.locator('.alert-info');
    const alert=await inspect(notice);
    await page.getByRole('button',{name:'Cancelar',exact:true}).click();
    measurements[size.width]={before,existing,active,alert,cancelled:true};
  }
  return {spec:'SPEC017',measurements,result:'FOCAL_ONLY'};
});
await writeFile(dir+'/visual-check.json',JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify(result));
