import { resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

const root=resolve('.scratch/spec015-hineba-runtime-2');
const origin='http://127.0.0.1:4325';
const server=spawn(process.execPath,[resolve(root,'node_modules/@angular/cli/bin/ng.js'),'serve','--host','127.0.0.1','--port','4325','--proxy-config','src/proxy.conf.json'],{cwd:root,stdio:'ignore',windowsHide:true});
let result={spec:'SPEC015',task:'T020',state:'READ_ONLY_PROXY_PREFLIGHT',proxyConfig:'isolated HINEBA copy uses /api/** -> 127.0.0.1:15009',method:'GET',path:'/api/Auth/login',status:null,contentType:null,server:null,formStatus:null};
try{
  const started=Date.now();
  while(Date.now()-started<45000){
    if(server.exitCode!==null)throw new Error('RUNTIME_EXITED');
    try{const form=await fetch(`${origin}/login`,{signal:AbortSignal.timeout(1500)});if(form.status===200){result.formStatus=200;break;}}catch{}
    await new Promise(r=>setTimeout(r,500));
  }
  if(result.formStatus!==200)throw new Error('FORM_NOT_AVAILABLE');
  const response=await fetch(`${origin}/api/Auth/login`,{method:'GET',signal:AbortSignal.timeout(10000)});
  result.status=response.status;result.contentType=response.headers.get('content-type');result.server=response.headers.get('server');
  await response.body?.cancel();
  result.state='OBSERVED';
}catch(error){result.failureCode=String(error?.message??'').match(/^[A-Z0-9_]{1,64}$/u)?.[0]??'PREFLIGHT_FAILED';}
finally{
  if(server.exitCode===null){server.kill('SIGINT');await Promise.race([new Promise(r=>server.once('exit',r)),new Promise(r=>setTimeout(r,5000))]);}
  result.recordedAt=new Date().toISOString();
  const target=resolve('handoffs/015-ligue-usuario-rol/evidence','T020-hineba-proxy-preflight.json');
  await writeFile(target,`${JSON.stringify(result,null,2)}\n`,{flag:'wx'});
  console.log(JSON.stringify({...result,evidence:target}));
}
