import { writeFile } from 'node:fs/promises';
const base='http://localhost:4200/api/RAG-MarVirtual/user-company-application-link/v1/';
const id='00000000-0000-4000-8000-000000000001';
const statuses={};
for(const path of ['companies/search','applications/search','users/search','status','save']){
  const body=path.endsWith('search')?{query:'qa017',generalCompanyId:id,applicationId:id}:
    {generalCompanyId:id,applicationId:id,userId:id};
  const response=await fetch(base+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),redirect:'manual'});
  statuses[path]=response.status;
}
await writeFile('handoffs/017-ligue-compania-aplicacion-usuario/evidence/qa-unauthenticated.json',JSON.stringify({spec:'SPEC017',session:'NONE',statuses},null,2));
if(!Object.values(statuses).every(s=>s===401))throw new Error('UNEXPECTED_STATUS '+JSON.stringify(statuses));
console.log('UNAUTHENTICATED_401_ALL');
