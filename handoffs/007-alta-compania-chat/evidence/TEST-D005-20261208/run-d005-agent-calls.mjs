import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openDevQaSession } from '../../../../tools/faro-qa-runner/src/login-dev.mjs';
import { createHash } from 'node:crypto';
const outDir=resolve('handoffs/007-alta-compania-chat/evidence/TEST-D005-20261208');
const previous=JSON.parse(await readFile(resolve(outDir,'implicit.json'),'utf8'));
const expectedAssets=previous.candidateAngularAssets;
const expectedDigest='16552B57B5B29910552C5443E95A9D744018370DA0B4A60B9420180B45EF3AD9';
const queries=[['implicit','busca los roles de HINEBA'],['canonical','lista los roles de la aplicación HINEBA']];
const records=[];
for(const [id,question] of queries){
 const session=await openDevQaSession({alias:'A-CHAT',allowedEndpoints:['POST /api/RAG-MarVirtual/chat']});
 const {page,result}=session;
 const rec={id,loginStatus:result.loginStatus??null,queryStatus:null,requestCount:0,intent:null,agentCalls:null,angularDigest:expectedDigest,assetSetMatchesPrevious:false};
 try{
  const assets=result.observedRuntime?.assets??[];
  rec.assetSetMatchesPrevious=JSON.stringify(assets)===JSON.stringify(expectedAssets);
  if(!rec.assetSetMatchesPrevious){
   const bytes=Buffer.from(assets.map(a=>`${a.path}\t${a.sha256}`).join('\n'),'utf8');
   rec.angularDigest=`sha256-lines:${createHash('sha256').update(bytes).digest('hex').toUpperCase()}`;
  }
  if(result.authentication!=='AUTHENTICATED') throw new Error('AUTH_NOT_CONFIRMED');
  await page.waitForURL(url=>url.pathname==='/administracion-accesos',{timeout:10000});
  const input=page.getByRole('textbox',{name:'Consulta para el asistente'});
  await input.fill(question);
  const send=page.getByRole('button',{name:'Enviar consulta'});
  const responsePromise=page.waitForResponse(resp=>{const u=new URL(resp.url());return resp.request().method()==='POST'&&u.origin==='http://localhost:4200'&&u.pathname.toLowerCase()==='/api/rag-marvirtual/chat';},{timeout:90000});
  await send.click();
  const resp=await responsePromise;
  rec.requestCount=1; rec.queryStatus=resp.status();
  const headers=await resp.allHeaders();
  rec.agentCalls=Object.hasOwn(headers,'x-faro-agent-calls')?headers['x-faro-agent-calls']:'ABSENT';
  await page.locator('.ai-assistant-message').last().waitFor({state:'visible',timeout:90000});
  rec.intent=await page.evaluate(()=>{const el=document.querySelector('app-access-admin-page');const c=window.ng?.getComponent?.(el);const ms=c?.messages?.();const last=Array.isArray(ms)?ms.findLast(m=>m?.role==='assistant'):null;return typeof last?.intent==='string'?last.intent:null;});
 }catch{rec.stage='PROBE_BLOCKED';}
 finally{await session.close();rec.cleanup={contextClearStatus:result.cleanup.contextClearStatus??null,logoutStatus:result.cleanup.logoutStatus??null,browserClosed:result.cleanup.browserClosed};}
 const safe={id:rec.id,loginStatus:rec.loginStatus,queryStatus:rec.queryStatus,requestCount:rec.requestCount,intent:rec.intent,agentCalls:rec.agentCalls,angularDigest:rec.angularDigest,assetSetMatchesPrevious:rec.assetSetMatchesPrevious,stage:rec.stage??'COMPLETE',cleanup:rec.cleanup};
 await writeFile(resolve(outDir,`${id}-agent-calls.json`),JSON.stringify(safe,null,2)+'\n',{flag:'wx'});
 records.push(safe);
}
process.stdout.write(JSON.stringify(records,null,2)+'\n');
