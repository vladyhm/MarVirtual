import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { writeFile } from 'node:fs/promises';

const root=resolve('.scratch/spec015-hineba-runtime-2');
const portProbe=createServer();
await new Promise((resolveListen,reject)=>{portProbe.once('error',reject);portProbe.listen(0,'127.0.0.1',resolveListen);});
const port=portProbe.address().port;
await new Promise(resolveClose=>portProbe.close(resolveClose));
const origin=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,[resolve(root,'node_modules/@angular/cli/bin/ng.js'),'serve','--configuration','development','--host','127.0.0.1','--port',String(port),'--proxy-config','src/proxy.conf.json'],{cwd:root,stdio:['ignore','pipe','pipe'],windowsHide:true});
let logText='';server.stdout.on('data',chunk=>{logText=(logText+chunk.toString()).slice(-5000);});server.stderr.on('data',chunk=>{logText=(logText+chunk.toString()).slice(-5000);});
const result={spec:'SPEC015',task:'T020',state:'READ_ONLY_PROXY_PREFLIGHT',proxyConfig:'isolated HINEBA copy /api/** -> 127.0.0.1:15009',port,formStatus:null,apiMethod:'GET',apiPath:'/api/Auth/login',apiStatus:null,apiContentType:null,apiServer:null,angularProxyLogSeen:false};
try{
  const started=Date.now();
  while(Date.now()-started<45000){
    if(server.exitCode!==null)throw new Error('RUNTIME_EXITED');
    try{const form=await fetch(`${origin}/login`,{signal:AbortSignal.timeout(1500)});if(form.status===200){result.formStatus=200;break;}}catch{}
    await new Promise(r=>setTimeout(r,500));
  }
  if(result.formStatus!==200)throw new Error('FORM_NOT_AVAILABLE');
  const response=await fetch(`${origin}${result.apiPath}`,{method:'GET',signal:AbortSignal.timeout(10000)});
  result.apiStatus=response.status;result.apiContentType=response.headers.get('content-type');result.apiServer=response.headers.get('server');
  await response.body?.cancel();
  result.angularProxyLogSeen=/proxy configuration|proxying|proxy config/iu.test(logText);
  result.angularLogTail=logText.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean).slice(-16);
  result.state='OBSERVED';
}catch(error){result.failureCode=String(error?.message??'').match(/^[A-Z0-9_]{1,64}$/u)?.[0]??'PREFLIGHT_FAILED';result.angularLogTail=logText.split(/\r?\n/u).map(s=>s.trim()).filter(Boolean).slice(-16);}
finally{
  if(server.exitCode===null){server.kill('SIGINT');await Promise.race([new Promise(r=>server.once('exit',r)),new Promise(r=>setTimeout(r,5000))]);}
  result.recordedAt=new Date().toISOString();
  const target=resolve('handoffs/015-ligue-usuario-rol/evidence','T020-hineba-proxy-preflight-2.json');
  await writeFile(target,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
  console.log(JSON.stringify({...result,evidence:target}));
}
