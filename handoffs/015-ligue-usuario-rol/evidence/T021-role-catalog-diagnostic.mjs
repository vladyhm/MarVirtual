import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const base='/api/RAG-MarVirtual/user-role-link/v1';
const observation={spec:'SPEC015',task:'T021',state:'READ_ONLY_DIAGNOSTIC',recordedAt:new Date().toISOString()};
await runLocalQaCase({alias:'A-CHAT',headless:true,allowedEndpoints:[`POST ${base}/roles/search`]},async(page,session)=>{
  if(session.loginStatus!==200||session.authentication!=='AUTHENTICATED')throw new Error('A_CHAT_LOGIN_NOT_VERIFIED');
  await page.waitForURL(/administracion-accesos/u,{timeout:20000});
  observation.loginStatus=session.loginStatus;
  observation.authentication=session.authentication;
  observation.results=await page.locator('app-access-admin-page').evaluate(async(el)=>{
    const api=window.ng?.getComponent(el)?.userRoleLinkApi;
    if(!api)return{available:false};
    const queries=['Operador-RUTTO WEB','Operador','RUTTO WEB'];
    const output={};
    for(const query of queries){
      try{output[query]=(await api.searchRoles(query)).map(item=>({roleId:item.roleId,name:item.name,applicationName:item.applicationName,applicationCode:item.applicationCode,activeScreenCount:item.activeScreenCount}));}
      catch(error){output[query]={error:'REQUEST_FAILED',status:Number.isInteger(error?.status)?error.status:null};}
    }
    return{available:true,output};
  });
});
const target=resolve('handoffs/015-ligue-usuario-rol/evidence','T021-role-catalog-diagnostic.json');
await writeFile(target,`${JSON.stringify(observation,null,2)}\n`,{flag:'wx'});
console.log(JSON.stringify({state:observation.state,loginStatus:observation.loginStatus,results:observation.results,evidence:target}));
