import { writeFile } from 'node:fs/promises';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';
const base='/api/RAG-MarVirtual/user-company-application-link/v1';
const paths=['companies/search','applications/search','users/search','status','save'];
const results=await runLocalQaCase({alias:'A-SIN-CHAT',headless:true,userCompanyLinkAuthorizationProbe:true,allowedEndpoints:paths.map(p=>'POST '+base+'/'+p)},async(_page,session)=>{
  const statuses=session.userCompanyLinkAuthorizationProbeResult;
  return {spec:'SPEC017',authentication:session.authentication,loginStatus:session.loginStatus,statuses,
    result:statuses&&Object.values(statuses).every(x=>x===403)?'PASS':'PARTIAL',
    limitation:'Prueba de autorización por API con Bearer de la sesión QA propia; no prueba el recorrido visual.'};
});
await writeFile('handoffs/017-ligue-compania-aplicacion-usuario/evidence/qa-permissions.json',JSON.stringify(results,null,2),{flag:'wx'});
console.log(JSON.stringify(results));
