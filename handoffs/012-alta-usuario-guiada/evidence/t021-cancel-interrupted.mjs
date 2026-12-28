import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { readIdentity } from '../../../tools/faro-qa-runner/src/secret-reader.mjs';
import { runLocalQaCase } from '../../../tools/faro-qa-runner/src/local-executor.mjs';

const out = resolve('handoffs/012-alta-usuario-guiada/evidence/T021-interrupted-operation-cancel-retry-2.json');
const ids = {
  operationId: 'B24FDC54-8895-4B4B-AD8A-098389108EDE',
  conversationId: 'F3CAE8FB-6F1F-4A73-9D15-8AF2DC438EFC',
  viewId: 'EBD4C115-F1A4-4A04-8E2F-C2796E7129FC',
  revision: 6,
};
const result = { caseId:'TP-012-01-INTERRUPTED-OP-CLEANUP', state:'RUNNING', cancelHttp:null, cancelState:null, logoutHttp:null };
await runLocalQaCase({ alias:'A-CHAT', allowedEndpoints:[
  'POST /api/Auth/login', 'POST /api/Auth/logout',
  'POST /api/RAG-MarVirtual/user-registration/v1/cancel',
] }, async page => {
  const identity = await readIdentity(new URL('../../../.secrets/Credenciales.env', import.meta.url), 'A-CHAT');
  try {
    const cleanup = await page.evaluate(async ({ userName, password, ids }) => {
      let accessToken = '';
      let refreshToken = '';
      let cancelState = null;
      let cancelHttp = null;
      let logoutHttp = null;
      try {
        const login = await fetch('/api/Auth/login', { method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({userName,password,applicationCode:'ELFARO'}), cache:'no-store', redirect:'manual' });
        const session = login.status === 200 ? await login.json() : null;
        accessToken = session?.accessToken ?? session?.token ?? '';
        refreshToken = session?.refreshToken ?? '';
        if (accessToken) {
          const cancel = await fetch('/api/RAG-MarVirtual/user-registration/v1/cancel', { method:'POST',
            headers:{'Content-Type':'application/json',Authorization:`Bearer ${accessToken}`},
            body:JSON.stringify(ids), cache:'no-store', redirect:'manual' });
          cancelHttp = cancel.status;
          if (cancel.status === 200) {
            try { const state = await cancel.json(); cancelState = ['CANCELLED','COMMITTED','EXPIRED','PENDING'].includes(state?.status) ? state.status : 'UNKNOWN'; } catch { /* sanitized */ }
          }
        }
        if (refreshToken) {
          const logout = await fetch('/api/Auth/logout', {method:'POST',headers:{'Content-Type':'application/json'},
            body:JSON.stringify({refreshToken,applicationCode:'ELFARO'}),cache:'no-store',redirect:'manual'});
          logoutHttp = logout.status;
        }
        return {cancelHttp,cancelState,logoutHttp};
      } finally { accessToken=''; refreshToken=''; }
    }, { userName:identity.userName, password:identity.password, ids });
    identity.userName=''; identity.password=''; identity.applicationCode='';
    Object.assign(result, cleanup);
  } finally { identity.userName=''; identity.password=''; identity.applicationCode=''; }
});
result.state = result.cancelHttp === 200 && result.cancelState === 'CANCELLED' && result.logoutHttp === 200 ? 'CLEANED' : 'PARTIAL';
await writeFile(out, `${JSON.stringify(result,null,2)}\n`, {flag:'wx'});
console.log(JSON.stringify({...result,evidencePath:out}));
