import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const root = resolve('handoffs/014-ligue-rol-pantalla/evidence');
const result = { spec:'014', case:'TP-014-10 Developer visual focal', environment:'DEV localhost:4200', alias:'A-CHAT', writes:0, viewports:[], startedAt:new Date().toISOString() };
await mkdir(root,{recursive:true});

await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints:['GET /api/RAG-MarVirtual/catalog/summary'] }, async page => {
  for (const viewport of [{width:1440,height:900,label:'1440x900'},{width:390,height:844,label:'390x844'}]) {
    await page.setViewportSize({width:viewport.width,height:viewport.height});
    await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
    const connector = page.getByRole('button',{name:'Vincular rol con pantalla'});
    await connector.waitFor({state:'visible'});
    await connector.focus();
    await page.keyboard.press('Enter');
    const activeConnector = page.getByRole('button',{name:'Vinculando rol y pantalla'});
    await activeConnector.waitFor({state:'visible'});
    const capture = page.locator('aside[aria-label="Captura de vínculo entre rol y pantalla"]');
    await capture.waitFor({state:'visible'});
    const info = capture.locator('.alert.alert-info[role="alert"]');
    await info.waitFor({state:'visible'});
    const panelBody=capture.locator('.card-body');
    await panelBody.evaluate(element=>element.scrollTop=element.scrollHeight);
    const metrics = await page.evaluate(({buttonSelector,asideSelector,alertSelector})=>{
      const button=document.querySelector(buttonSelector),aside=document.querySelector(asideSelector),alert=document.querySelector(alertSelector);
      if(!button||!aside||!alert) return null;
      const buttonStyle=getComputedStyle(button),alertStyle=getComputedStyle(alert),asideRect=aside.getBoundingClientRect();
      return {
        viewport:{width:innerWidth,height:innerHeight},
        connector:{pressed:button.getAttribute('aria-pressed'),classes:button.className,background:buttonStyle.backgroundColor,color:buttonStyle.color,visible:button.getBoundingClientRect().width>0},
        alert:(()=>{const rect=alert.getBoundingClientRect();return {classes:alert.className,background:alertStyle.backgroundColor,color:alertStyle.color,visible:rect.width>0,withinViewport:rect.top>=0&&rect.bottom<=innerHeight}})(),
        capturePanel:{left:Math.round(asideRect.left),right:Math.round(asideRect.right),width:Math.round(asideRect.width),withinViewport:asideRect.left>=0&&asideRect.right<=innerWidth},
        panelScroll:(()=>{const body=aside.querySelector('.card-body');return {scrollHeight:body.scrollHeight,clientHeight:body.clientHeight,scrollTop:body.scrollTop,bottomReachable:body.scrollHeight-body.clientHeight-body.scrollTop<2}})(),
        horizontalOverflow:document.documentElement.scrollWidth>innerWidth,
      };
    },{buttonSelector:'button[aria-label="Vinculando rol y pantalla"]',asideSelector:'aside[aria-label="Captura de vínculo entre rol y pantalla"]',alertSelector:'aside[aria-label="Captura de vínculo entre rol y pantalla"] .alert.alert-info[role="alert"]'});
    const screenshot = `DEV-T015-extended-${viewport.label}`;
    await activeConnector.screenshot({path:resolve(root,`${screenshot}-connector.png`)});
    await capture.screenshot({path:resolve(root,`${screenshot}-capture.png`)});
    result.viewports.push({label:viewport.label,...metrics,screenshots:[`${screenshot}-connector.png`,`${screenshot}-capture.png`]});
    await page.getByRole('button',{name:'Cancelar'}).click();
  }
});

result.completedAt=new Date().toISOString();
await writeFile(resolve(root,'DEV-T015-visual-extended-result.json'),`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
process.stdout.write(JSON.stringify(result)+'\n');
