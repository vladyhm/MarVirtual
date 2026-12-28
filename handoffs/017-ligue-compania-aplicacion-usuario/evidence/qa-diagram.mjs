import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const dir='handoffs/017-ligue-compania-aplicacion-usuario/evidence';
const result=await runLocalQaCase({alias:'A-CHAT',headless:true},async page=>{
  const checks=[];
  for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    await page.goto('http://localhost:4200/administracion-accesos');
    const diagram=page.locator('.diagram-content');
    await diagram.waitFor();
    const geometry=await diagram.evaluate(root=>{
      const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width};};
      const line=rect(root.querySelector('.relation-bracket'));
      const stems=[...root.querySelectorAll('.company-user-stems span')].filter(e=>parseFloat(getComputedStyle(e).borderLeftWidth)>0).map(rect);
      const cards=[...root.querySelectorAll('.entity-card')].map(rect);
      const button=rect(root.querySelector('.company-user-connector'));
      return {line,stems,cards,button};
    });
    const {line,stems,cards,button}=geometry;
    const near=(a,b)=>Math.abs(a-b)<=2;
    if(stems.length!==3||!near(line.left,stems[0].left+1)||!near(line.right,stems[2].left+1)||
      !stems.every((s,i)=>near(s.left+1,(cards[[0,1,4][i]].left+cards[[0,1,4][i]].right)/2)&&near(s.bottom,cards[0].top))||
      !near((button.left+button.right)/2,(cards[1].left+cards[1].right)/2))
      throw new Error('DIAGRAM_ALIGNMENT '+JSON.stringify(geometry));
    checks.push({viewport:viewport.width,alignment:'PASS',stems:3});
  }
  return {spec:'SPEC017',checks};
});
await writeFile(dir+'/qa-diagram.json',JSON.stringify(result,null,2));
console.log('DIAGRAM_ALIGNMENT_PASS');
