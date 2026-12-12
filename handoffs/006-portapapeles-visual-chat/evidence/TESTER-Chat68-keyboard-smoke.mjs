import { spawn } from 'node:child_process';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
const cwd='D:/Proyectos/MarVirtualPlatform/MarVirtualWeb';
async function freePort(){return await new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});}
async function wait(fn,label){for(let i=0;i<90;i++){if(await fn())return;await delay(300);}throw Error(`timeout: ${label}`);}
async function end(proc){if(!proc?.pid)return;await new Promise(r=>{const k=spawn('taskkill.exe',['/PID',String(proc.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});k.once('exit',r);k.once('error',r);});}
const appPort=await freePort(),debugPort=await freePort();
const server=spawn(process.env.ComSpec??'cmd.exe',['/d','/c',`npm run ng -- serve --configuration spec006-harness --host 127.0.0.1 --port ${appPort}`],{cwd,windowsHide:true,stdio:'ignore'});
const profile=await mkdtemp(path.join(os.tmpdir(),'spec006-keyboard-edge-'));let browser,socket;let id=0;const pending=new Map();
async function rpc(method,params={}){const rid=++id;const promise=new Promise((resolve,reject)=>pending.set(rid,{resolve,reject}));socket.send(JSON.stringify({id:rid,method,params}));return promise;}
async function ev(expression){const r=await rpc('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??'evaluate failed');return r.result.value;}
async function press(key,code,vk,text){await rpc('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});if(text)await rpc('Input.dispatchKeyEvent',{type:'char',key:text,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk,text,unmodifiedText:text});await rpc('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});}
try{
 const base=`http://127.0.0.1:${appPort}`; await wait(async()=> (await fetch(base).catch(()=>null))?.ok,'Angular harness');
 browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--remote-allow-origins=*',`--remote-debugging-port=${debugPort}`,`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:'ignore'});
 let tab;await wait(async()=>{const res=await fetch(`http://127.0.0.1:${debugPort}/json/list`).catch(()=>null);if(!res?.ok)return false;tab=(await res.json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl);return Boolean(tab);},'isolated Edge');
 socket=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 socket.addEventListener('message',({data})=>{const m=JSON.parse(data),e=pending.get(m.id);if(!e)return;pending.delete(m.id);m.error?e.reject(Error(m.error.message)):e.resolve(m.result);});
 await rpc('Network.enable');await rpc('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*']});await rpc('Page.enable');await rpc('Page.navigate',{url:`${base}/administracion-accesos`});
 await wait(async()=>await ev(`!!document.querySelector('[aria-label="Consulta para el asistente"]')`),'chat page');
 async function ask(q){const before=await ev(`document.querySelectorAll('.ai-assistant-message').length`);await ev(`(()=>{const i=document.querySelector('[aria-label="Consulta para el asistente"]');const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,${JSON.stringify(q)});i.dispatchEvent(new Event('input',{bubbles:true}));i.form.requestSubmit();return true})()`);await wait(async()=>await ev(`document.querySelectorAll('.ai-assistant-message').length>${before}`),'synthetic answer');}
 async function button(label){return await ev(`(()=>{const e=[...document.querySelectorAll('[data-selectable-entity="APPLICATION"]')].find(x=>x.textContent.trim()===${JSON.stringify(label)});return e?{role:e.getAttribute('role'),tabIndex:e.tabIndex,label:e.textContent.trim()}:null})()`);}
 await ask('Dame las aplicaciones que tenemos'); const count1=await ev(`window.__SPEC006_HARNESS__.getSnapshot().requests.send`); const first=await button('HINEBA');
 if(!first||first.role!=='button'||first.tabIndex!==0)throw Error('HINEBA not keyboard focusable');
 await ev(`[...document.querySelectorAll('[data-selectable-entity="APPLICATION"]')].find(x=>x.textContent.trim()==='HINEBA').focus()`);await press('Enter','Enter',13,'\r');await wait(async()=>await ev(`document.querySelector('[data-clipboard-box="APPLICATION"]').textContent.includes('HINEBA')`),'Enter selection');
 const enter={box:await ev(`document.querySelector('[data-clipboard-box="APPLICATION"]').textContent.trim()`),sendCalls:await ev(`window.__SPEC006_HARNESS__.getSnapshot().requests.send`),focused:await ev(`document.activeElement?.textContent.trim()`)};
 if(enter.sendCalls!==count1)throw Error('Enter caused a send');
 await ask('Dame las aplicaciones que tenemos');const count2=await ev(`window.__SPEC006_HARNESS__.getSnapshot().requests.send`);const second=await button('HINEBAAPP');if(!second||second.tabIndex!==0)throw Error('HINEBAAPP not keyboard focusable');
 await ev(`[...document.querySelectorAll('[data-selectable-entity="APPLICATION"]')].find(x=>x.textContent.trim()==='HINEBAAPP').focus()`);await press(' ','Space',32,' ');await wait(async()=>await ev(`document.querySelector('[data-clipboard-box="APPLICATION"]').textContent.includes('HINEBAAPP')`),'Space selection');
 const space={box:await ev(`document.querySelector('[data-clipboard-box="APPLICATION"]').textContent.trim()`),sendCalls:await ev(`window.__SPEC006_HARNESS__.getSnapshot().requests.send`),focused:await ev(`document.activeElement?.textContent.trim()`)};
 if(space.sendCalls!==count2)throw Error('Space caused a send');
 const out={runAt:new Date().toISOString(),candidate:'spec006-angular-20261202-234318',manifestSha256:'DA67FAADCB517C621A80912B3F7A64E4F027FE70745CCA5652F383985ED9CD1A',browser:'Microsoft Edge headless isolated profile',googleFonts:'blocked',result:'PASS',checks:['selectable result has role=button and tabindex=0','Enter selects without sending','Space replaces same-type box selection without sending'],enter,space};
 const file='D:/Proyectos/MarVirtualPlatform/handoffs/006-portapapeles-visual-chat/evidence/TESTER-Chat68-keyboard-20261203.json';await mkdir(path.dirname(file),{recursive:true});await writeFile(file,JSON.stringify(out,null,2)+'\n','utf8');console.log(JSON.stringify(out,null,2));
}finally{socket?.close();await end(browser);await end(server);let cleanupError;for(let n=0;n<10;n++){try{await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300});cleanupError=null;break}catch(e){cleanupError=e;await delay(300)}}if(cleanupError)console.error(`profile cleanup deferred: ${cleanupError.code}`);}

