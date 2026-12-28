import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readIdentity } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
const root=resolve(fileURLToPath(new URL('../../../',import.meta.url)));
for(const alias of ['A-SIN-CHAT','A-MFRIOS']){
 let result='SELECTOR_RESOLVED';
 try{const identity=await readIdentity(resolve(root,'.secrets/Credenciales.env'),alias);identity.userName='';identity.password='';identity.applicationCode='';}
 catch(error){result=/^SECRET_IDENTITY_(?:NOT_FOUND|NOT_UNIQUE)$/.test(error?.message)?error.message:'READER_FAILED';}
 process.stdout.write(`${alias}=${result}\n`);
}
