import { mkdir, writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const root='handoffs/014-ligue-rol-pantalla/evidence';
await mkdir(root,{recursive:true});
const result=await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:['GET /api/RAG-MarVirtual/catalog/summary','POST /api/RAG-MarVirtual/role-screen-link/v1/roles/search','POST /api/RAG-MarVirtual/role-screen-link/v1/screens/search','POST /api/RAG-MarVirtual/role-screen-link/v1/status']},async page=>{
 const modes=[];
 await page.goto('http://localhost:4200/administracion-accesos',{waitUntil:'domcontentloaded'});
 for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
  await page.setViewportSize({width,height});
  await page.mouse.move(0,0);
  const connector=page.getByRole('button',{name:'Vincular rol con pantalla'});
  await connector.waitFor({state:'visible',timeout:15000});
  const initial=await connector.evaluate(el=>({backgroundColor:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color,borderColor:getComputedStyle(el).borderColor,fontFamily:getComputedStyle(el).fontFamily,fontSize:getComputedStyle(el).fontSize,classes:el.className}));
  await connector.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button',{name:'Vinculando rol y pantalla'}).waitFor({state:'visible',timeout:15000});
  await page.waitForTimeout(300);
  const active=page.getByRole('button',{name:'Vinculando rol y pantalla'});
  const activeStyle=await active.evaluate(el=>({backgroundColor:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color,borderColor:getComputedStyle(el).borderColor,fontFamily:getComputedStyle(el).fontFamily,fontSize:getComputedStyle(el).fontSize,classes:el.className}));
  const dimensions=await page.evaluate(()=>({innerWidth:window.innerWidth,documentWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,overflowX:document.documentElement.scrollWidth>window.innerWidth}));
  await page.screenshot({path:`${root}/TEST-T022-visual-${name}-r3.png`,fullPage:false});
  await page.getByRole('button',{name:'Cancelar'}).click();
  await connector.waitFor({state:'visible',timeout:10000});
  modes.push({viewport:name,width,height,initial,active:activeStyle,dimensions,cancelRestored:true});
 }
 return {case:'TP-014-10 independent visual/accessibility',modes};
});
const record={spec:'014',testerIndependent:true,environment:'Angular DEV localhost:4200',...result,expectedActive:{backgroundColor:'rgb(226, 185, 59)',color:'rgb(10, 27, 57)'},completedAt:new Date().toISOString()};
await writeFile(`${root}/TEST-T022-visual-result-r3.json`,JSON.stringify(record,null,2)+'\n',{flag:'wx'});
process.stdout.write(JSON.stringify(record)+'\n');
