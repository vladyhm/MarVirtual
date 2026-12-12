import { spawn } from 'node:child_process';
import { createHmac, createHash, randomBytes } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

// Independent T073 QA: every chat request is submitted through Angular.
// Evidence stores only synthetic case IDs, hashes, statuses, and assertions.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const base = 'http://localhost:4200';
const api = 'http://127.0.0.1:15009';
const candidateSha = 'AD8386EAA2505A8B1BEC770E61CCB8CF58602A623AE3FE3ABC4D00E1288473DE';
const preflightOnly = process.env.SPEC006_T073_PREFLIGHT_ONLY === '1';
const extrasOnly = process.env.SPEC006_T073_EXTRAS_ONLY === '1';
const targetCases = new Set((process.env.SPEC006_T073_TARGET_CASES ?? '').split(',').filter(Boolean));
const output = process.env.SPEC006_T073_EVIDENCE_PATH ?? path.join(here, 'TESTER-Q023-T073-targeted-render-gaps-fix36-20261206.json');
const secretPath = path.join(root, '.secrets', 'Credenciales.env');
const edgePath = process.env.SPEC006_EDGE_PATH ?? 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const profile = await mkdtemp(path.join(os.tmpdir(), 'spec006-q023-tester-'));
const port = 13700 + Math.floor(Math.random() * 500);
const hmacKey = randomBytes(32);
const evidence = {
  spec: 'SPEC006', block: 'Q023', task: 'T073', startedAtUtc: new Date().toISOString(),
  timezone: 'America/Mexico_City', channel: 'Angular localhost:4200 /api proxy → Mantarraya DEV',
  candidateSha256DeclaredByDevelopment: candidateSha, candidatePackageIndependentlyCompared: false,
  candidatePackageSha256Observed: null,
  candidateManifestPlatformSha256: 'ab43debf9605e40738a64c9253aa2bdd15a061a753c12aadc4b890e261e5bab6',
  swaggerStatus: null, chatRoutePresent: false, angularLoginRouteStatus: null,
  protectedRouteUnauthenticatedStatus: null, isolatedEdgeProfile: true, googleFontsBlocked: true,
  credentialSecretOrTokenPersisted: false, rawPromptsAnswersRowsOrIdsPersisted: false,
    fixtureAction: 'No SQL, Verify, Load, Reset or DML; synthetic Angular chat only',
  candidateVersionLabel: 'fix36',
  candidatePackageSha256: candidateSha,
  candidateRuntimeImageIdFromDevelopment: 'mantarraya-dev:rel-60a9c2fde02f2e9da9def321454015d39f571a6d6d06758c51b814c17a32d332',
  candidateIdentitySource: 'Development handoff T072 READY_FOR_QA fix36 and source/runtime comparison; Tester rehashes the local package and independently preflights Angular/Swagger. Angular does not expose a runtime digest.',
  excludedCases: [],
  cases: [], result: 'BLOCKED',
};
let browser; let socket; let loggedIn = false; let cdpId = 0;
const pending = new Map();
let fixtureExpectedEmails = null;

function getCredentials(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex(line => line.trim() === '# Usuario ADMIN portal FARO (QA)');
  if (start < 0) throw new Error('QA_ENTRY_UNAVAILABLE');
  const values = {};
  for (const line of lines.slice(start + 1)) {
    const t = line.trim(); if (t.startsWith('#')) break;
    const m = t.match(/^([^=\s]+)\s*=(.*)$/); if (m) values[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, '');
  }
  if (!values.userName || !values.password || (values.applicationCode ?? 'ELFARO') !== 'ELFARO') throw new Error('QA_ENTRY_INCOMPLETE');
  return { userName: values.userName, password: values.password, applicationCode: 'ELFARO' };
}
function cdp(method, params = {}) {
  const id = ++cdpId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
}
async function evaluate(expression) {
  const res = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error('ANGULAR_EVALUATION_FAILED');
  return res.result?.value;
}
async function waitFor(check, code, ms = 65000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) { const v = await check().catch(() => false); if (v) return v; await delay(150); }
  throw new Error(`${code}_TIMEOUT`);
}
async function newChat() {
  await cdp('Page.navigate', { url: `${base}/administracion-accesos` });
  await waitFor(() => evaluate(`location.pathname==='/administracion-accesos'&&!!document.querySelector('[aria-label="Consulta para el asistente"]')`), 'CHAT_ROUTE');
  await evaluate(`(() => {
    window.__q023=[]; window.__q023Key=${JSON.stringify(hmacKey.toString('hex'))};
    const original=window.fetch.bind(window);
    window.fetch=async (...args)=>{
      let response;
      try { response=await original(...args); }
      catch { window.__q023.push({status:0,intent:null,kind:null,answer:'',answerHmac:null,refs:[],calls:null,questionMatches:false,hiddenFilterKeys:[],transportError:true}); throw new Error('CHAT_FETCH_FAILED'); }
      const url=typeof args[0]==='string'?args[0]:args[0]?.url??'';
      if(!url.toLowerCase().includes('/api/rag-marvirtual/chat')) return response;
      try {
        const request=typeof args[1]?.body==='string'?JSON.parse(args[1].body):{};
        const data=await response.clone().json();
        const refs=data.presentation?.selectableContent??{};
        const items=[...(refs.items??[]),...(refs.groups??[]).flatMap(g=>g.items??[])].flatMap(x=>Array.isArray(x)?x:[x]).flatMap(x=>x?.entity?[x.entity]:[]);
        const groups=data.presentation?.groups??[];
        const resultItemCount=(data.presentation?.items?.length??0)+groups.reduce((n,g)=>n+(g.items?.length??0),0);
        const groupStructure=groups.map(g=>[String(g.heading??''),(g.items??[]).map(item=>typeof item==='string'?item:(()=>{const entity=item?.entity??item;return [String(entity?.entityType??''),String(entity?.displayLabel??entity?.name??entity?.title??''),String(entity?.insertionText??entity?.code??'')];})())]);
        const groupText=groups.map(g=>String(g.heading??'')+' '+(g.items??[]).map(item=>typeof item==='string'?item:[item?.displayLabel,item?.insertionText,item?.name,item?.title,item?.code].filter(Boolean).join(' ')).join(' ')).join('\\n');
        const groupEvidence=groups.map(g=>({heading:String(g.heading??''),items:(g.items??[]).map(item=>typeof item==='string'?item:[item?.displayLabel,item?.insertionText,item?.name,item?.title,item?.code].filter(Boolean).join(' '))}));
        const canonical=[String(data.intent??''),String(data.presentation?.kind??''),String(data.answer??''),String(resultItemCount),String(groups.length),JSON.stringify(groupStructure),...items.map(x=>JSON.stringify([x.entityType,x.displayLabel,x.insertionText])).sort()].join('\\n');
        const keyBytes=Uint8Array.from(window.__q023Key.match(/.{2}/g).map(x=>parseInt(x,16)));
        const key=await crypto.subtle.importKey('raw',keyBytes,{name:'HMAC',hash:'SHA-256'},false,['sign']);
        const signed=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(canonical));
        const digest=Array.from(new Uint8Array(signed)).map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
        const bodyKeys=Object.keys(request);
        window.__q023.push({status:response.status,intent:data.intent??null,kind:data.presentation?.kind??null,
          answer:String(data.answer??''),answerHmac:digest,refs:items.map(x=>({type:x.entityType,label:String(x.displayLabel??''),insert:String(x.insertionText??'')})),
          calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:request.question===window.__q023Expected,
          groupCount:groups.length,resultItemCount,groupsContainAppA:groupText.includes('SPEC006CHAT68QA_APP_A')||groupText.includes('SPEC006CHAT68QA App A'),
          groupsContainAppB:groupText.includes('SPEC006CHAT68QA_APP_B')||groupText.includes('SPEC006CHAT68QA App B'),groupEvidence,
          hiddenFilterKeys:bodyKeys.filter(k=>/(filter|selected|clipboard|companyid|applicationid|screenid|roleid|userid|deviceid)/i.test(k))});
      } catch { window.__q023.push({status:response.status,intent:null,kind:null,answer:'',answerHmac:null,refs:[],calls:response.headers.get('X-Faro-Agent-Calls'),questionMatches:false,groupCount:0,groupsContainAppA:false,groupsContainAppB:false,hiddenFilterKeys:[]}); }
      return response;
    }; return true;
  })()`);
}
function exactExpectedSet(testId, obs) {
  const refs = Array.isArray(obs.refs) ? obs.refs : [];
  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
  const combined = normalize([obs.answer, ...refs.flatMap(r => [r.label, r.insert])].join(' '));
  const rules = {
    'Q023-01': { type:'APPLICATION', count:2, markers:['SPEC006CHAT68QA App A','SPEC006CHAT68QA App B'] },
    'Q023-02': { type:'COMPANY', count:2, markers:['SPEC006CHAT68QA Company','HINEBA Soluciones H y N'] },
    'Q023-03': { type:'SCREEN', count:1, markers:['SPEC006CHAT68QA Screen','APP_A'] },
    'Q023-04': { type:'APPLICATION', count:1, markers:['SPEC006CHAT68QA_APP_A'] },
    'Q023-05': { type:'ROLE', count:1, markers:['SPEC006CHAT68QA_ADMIN'] },
    'Q023-06': { type:'APPLICATION', count:1, markers:['SPEC006CHAT68QA_APP_A'] },
    'Q023-07': { type:'USER', count:2, emails:[fixtureExpectedEmails?.user01,fixtureExpectedEmails?.user04] },
    'Q023-08': { type:'APPLICATION', count:6, markers:['ELFARO','HINEBA','REVANNCHA','TURNNO','SPEC006CHAT68QA App A','SPEC006CHAT68QA App B'], forbidden:['APP_ORPHAN'] },
    'Q023-09': { type:'ROLE', count:1, markers:['SPEC006CHAT68QA_ADMIN'] },
    'Q023-10': { type:'SCREEN', count:1, markers:['SPEC006CHAT68QA Screen','APP_A'] },
    'Q023-11': { type:'USER', count:1, emails:[fixtureExpectedEmails?.user04] },
    'Q023-12': { type:'ROLE', count:1, markers:['SPEC006CHAT68QA_ADMIN'] },
    'Q023-13': { type:'DEVICE', count:1, markers:['SPEC006QA','TEST'] },
    'Q023-14': { type:'COMPANY', count:2, markers:['SPEC006CHAT68QA Company','HINEBA Soluciones H y N'] },
    'Q023-15': { type:'SCREEN', count:2, groupCount:2, markers:['SPEC006CHAT68QA Screen','APP_A','APP_B'], appA:true,appB:true },
    'Q023-16': { type:'COMPANY', count:2, markers:['SPEC006CHAT68QA Company','HINEBA Soluciones H y N'] },
    'Q023-17': { type:'ROLE', count:2, groupCount:2, markers:['SPEC006CHAT68QA_ADMIN','APP_A','APP_B'], appA:true,appB:true },
    'Q023-18': { type:'SCREEN', count:1, markers:['SPEC006CHAT68QA Screen','APP_A'] },
    'Q023-19': { type:'USER', count:1, emails:[fixtureExpectedEmails?.user04] },
  };
  const rule = rules[testId];
  const clarification = /^Q023-(2[0-9]|30)$/.test(testId);
  if (clarification) return { expectedReferenceCount:0, observedReferenceCount:refs.length, expectedResultItemCount:0, observedResultItemCount:obs.resultItemCount, exactTypeCount:refs.length===0, exactMemberSet:refs.length===0, exactGroupCount:obs.groupCount===0, pass:refs.length===0&&obs.resultItemCount===0&&obs.groupCount===0 };
  if (!rule) return { pass:false, expectedDefinitionAvailable:false };
  const typed = refs.filter(r => r.type === rule.type);
  const exactTypeCount = typed.length === rule.count && refs.length === rule.count;
  let exactMemberSet = false;
  let userRefsEmailOnly = null;
  if (rule.emails) {
    const actual = typed.map(r=>normalize(r.insert)).sort();
    const expected = rule.emails.map(normalize).sort();
    exactMemberSet = actual.length===expected.length && expected.every((v,i)=>!!v&&actual[i]===v);
    userRefsEmailOnly = typed.every(r=>/^\S+@\S+\.\S+$/.test(String(r.label??'')) && String(r.label??'').trim()===String(r.insert??'').trim());
  } else {
    exactMemberSet = rule.markers.every(marker => combined.includes(normalize(marker))) && !(rule.forbidden??[]).some(marker=>combined.includes(normalize(marker)));
  }
  const exactGroups = rule.groupCount === undefined ? true : obs.groupCount===rule.groupCount;
  const groupingApps = (!rule.appA||obs.groupsContainAppA)&&(!rule.appB||obs.groupsContainAppB);
  const pass=exactTypeCount&&exactMemberSet&&exactGroups&&groupingApps&&(userRefsEmailOnly!==false);
  return { expectedReferenceCount:rule.count, observedReferenceCount:refs.length, expectedEntityType:rule.type, expectedTypeReferenceCount:typed.length, exactTypeCount, exactMemberSet, exactGroups, expectedGroupCount:rule.groupCount??null, observedGroupCount:obs.groupCount, groupingApps, userRefsEmailOnly, pass };
}

async function send(prompt, test, pairNo) {
  const index = await evaluate('window.__q023.length');
  const beforeMessages = await evaluate(`document.querySelectorAll('.ai-assistant-message').length`);
  const promptSha = createHash('sha256').update(prompt).digest('hex').toUpperCase();
  await evaluate(`(() => { window.__q023Expected=${JSON.stringify(prompt)}; const i=document.querySelector('[aria-label="Consulta para el asistente"]'); if(!i)throw Error('CHAT_INPUT_MISSING'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,${JSON.stringify(prompt)}); i.dispatchEvent(new Event('input',{bubbles:true})); i.form.requestSubmit(); return true; })()`);
  await waitFor(() => evaluate(`window.__q023.length>${index}`), `${test.id}_F${pairNo}_API`);
  const obs = await evaluate(`window.__q023[${index}]`);
  await waitFor(() => evaluate(`document.querySelectorAll('.ai-assistant-message').length>${beforeMessages}`), `${test.id}_VISIBLE`);
  const visibleText = await evaluate(`(()=>{const a=[...document.querySelectorAll('.ai-assistant-message')];return a.at(-1)?.innerText??''})()`);
  const dedicatedAnswerText = await evaluate(`(()=>{const a=[...document.querySelectorAll('.ai-assistant-message')];const p=a.at(-1)?.querySelector('p');return p?.textContent?.trim()??''})()`);
  const normalizeForCheck = value => String(value ?? '').replace(/\s+/g,' ').trim().toLowerCase();
  const answerMatchesDedicatedParagraph = ['Q023-07','Q023-11','Q023-19'].includes(test.id)
    ? normalizeForCheck(obs.answer) === normalizeForCheck(dedicatedAnswerText) : null;
  const answerHmac = createHmac('sha256', hmacKey).update(String(obs.answer ?? '')).digest('hex').toUpperCase();
  const renderedLines = visibleText.split(/\r?\n/).map(x=>normalizeForCheck(x)).filter(Boolean);
  const expectedChildPrefix = test.id==='Q023-15' ? 'spec006chat68qa screen' : 'spec006chat68qa_admin';
  const perAppGroup = (obs.groupEvidence ?? []).map(group => {
    const heading=normalizeForCheck(group.heading);
    const itemTexts=(group.items??[]).map(normalizeForCheck);
    const combined=[heading,...itemTexts].join(' ');
    const app=combined.includes('spec006chat68qa_app_a')||combined.includes('spec006chat68qa app a')?'A':combined.includes('spec006chat68qa_app_b')||combined.includes('spec006chat68qa app b')?'B':null;
    const expectedChildren=itemTexts.filter(x=>x.includes(expectedChildPrefix));
    const labelPredicate=app==='A'?line=>line.includes('spec006chat68qa_app_a')||line.includes('spec006chat68qa app a'):app==='B'?line=>line.includes('spec006chat68qa_app_b')||line.includes('spec006chat68qa app b'):()=>false;
    const groupLabelLine=renderedLines.findIndex(labelPredicate);
    const otherLabelLines=renderedLines.map((line,index)=>({line,index})).filter(x=>x.index>groupLabelLine&&labelPredicate(x.line)===false&&(/spec006chat68qa_app_[ab]|spec006chat68qa app [ab]/.test(x.line))).map(x=>x.index);
    const end=otherLabelLines.length?Math.min(...otherLabelLines):renderedLines.length;
    const section=groupLabelLine>=0?renderedLines.slice(groupLabelLine,end).join(' '):'';
    return {app,appLabelVisible:groupLabelLine>=0,hasExpectedChild:expectedChildren.length>0,expectedChildVisibleInSection:expectedChildren.some(child=>section.includes(child)||section.includes(expectedChildPrefix))};
  });
  const groupsDomPairPass=['Q023-15','Q023-17'].includes(test.id)
    ? perAppGroup.length===2&&['A','B'].every(app=>perAppGroup.some(g=>g.app===app&&g.appLabelVisible&&g.hasExpectedChild&&g.expectedChildVisibleInSection)) : null;
  const resultHmac = obs.answerHmac;
  const exactSet = exactExpectedSet(test.id, obs);
  const markerVisible = test.marker ? obs.refs.some(r => r.label.includes(test.marker) || r.insert.includes(test.marker)) || obs.answer.includes(test.marker) ||
    (['Q023-15','Q023-17'].includes(test.id)
      ? (obs.groupEvidence??[]).some(g=>String(g.heading??'').match(/APP[_ ]A|APP[_ ]B/i)&&(g.items??[]).some(v=>String(v??'').toLowerCase().includes(test.id==='Q023-15'?'spec006chat68qa screen':'spec006chat68qa_admin')))
      : (obs.groupEvidence??[]).some(g=>[g.heading,...(g.items??[])].some(v=>String(v??'').includes(test.marker)))) : null;
  const copyVisible = test.copy ? obs.answer.includes(test.copy) && visibleText.includes(test.copy) : null;
  const forbiddenTextAbsent = test.notContains ? !obs.answer.toLowerCase().includes(test.notContains.toLowerCase()) : null;
  const appGrouping = exactSet.expectedGroupCount === undefined ? null : obs.groupCount === exactSet.expectedGroupCount &&
    (!test.requireAppA || obs.groupsContainAppA) && (!test.requireAppB || obs.groupsContainAppB);
  const actualTypes = [...new Set(obs.refs.map(r => r.type))].sort();
  const syntheticTextChecks = {
    mentionsApplication: obs.answer.toLowerCase().includes('aplicación'),
    includesAppACode: obs.answer.includes('SPEC006CHAT68QA_APP_A'),
    includesAppBCode: obs.answer.includes('SPEC006CHAT68QA_APP_B'),
    includesRoleCode: obs.answer.includes('SPEC006CHAT68QA_ADMIN'),
  };
  const shapeOk = test.kind === 'clarification' ? /clarif/i.test(obs.kind ?? '') || obs.intent === 'clarify' : true;
  const expectedTypePresent = test.type ? obs.refs.some(r => r.type === test.type) : null;
  const [expectedOperation,expectedDirection,expectedFilterClasses]=contracts[test.id];
  const filterValues=filterMarkerValues();
  const filterMarkerFlags=Object.fromEntries(expectedFilterClasses.map(key=>[key,!!filterValues[key]&&prompt.includes(filterValues[key])]));
  const allExplicitFiltersPresent=Object.values(filterMarkerFlags).every(Boolean);
  const operationCorrect=obs.intent===expectedOperation;
  const directionValidatedByExpectedProjection=exactSet.pass&&(test.intent==='clarify'?shapeOk&&copyVisible===true:operationCorrect&&expectedTypePresent===true);
  const filtersPreserved=obs.questionMatches&&allExplicitFiltersPresent&&exactSet.pass;
  const cardinalityExact=exactSet.pass&&(exactSet.expectedGroupCount===undefined||exactSet.expectedGroupCount===null||exactSet.expectedGroupCount===exactSet.observedGroupCount);
  const targetedSpecialPass = ['Q023-15','Q023-17'].includes(test.id)
    ? obs.groupCount===2 && obs.resultItemCount===2 && obs.refs.length===2 && obs.refs.every(r=>r.type===test.type) && groupsDomPairPass===true
    : ['Q023-07','Q023-11','Q023-19'].includes(test.id)
      ? exactSet.pass && exactSet.userRefsEmailOnly===true && answerMatchesDedicatedParagraph===true
      : false;
  const filterPolicyPass = obs.questionMatches && allExplicitFiltersPresent && obs.hiddenFilterKeys.length===0;
  const directionPolicyPass = ['Q023-15','Q023-17'].includes(test.id) ? operationCorrect && groupsDomPairPass===true : directionValidatedByExpectedProjection;
  const commonPass = obs.status===200 && obs.intent===test.intent && obs.calls==='0' && obs.questionMatches && obs.hiddenFilterKeys.length===0 &&
    expectedTypePresent===true && shapeOk && markerVisible===true && (copyVisible!==false) && (forbiddenTextAbsent!==false) &&
    operationCorrect && filterPolicyPass && directionPolicyPass && visibleText.length>0;
  const pass = commonPass && (['Q023-15','Q023-17','Q023-07','Q023-11','Q023-19'].includes(test.id) ? targetedSpecialPass : exactSet.pass && cardinalityExact);
  return { caseId: test.id, formulation: pairNo, result: pass ? 'PASS' : 'FAIL', httpStatus: obs.status,
    expectedOperation,expectedDirection,expectedFilterClasses,filterMarkerFlags,allExplicitFiltersPresent,operationCorrect,directionValidatedByExpectedProjection,filtersPreserved,cardinalityExact,
    intent: obs.intent, expectedIntent: test.intent, presentationKind: obs.kind, expectedMarkerVisible: markerVisible,
    expectedExplanationVisibleInApiAndAngular: copyVisible, expectedTypePresent, forbiddenTextAbsent, syntheticTextChecks, appGrouping,
    expectedGroupCount:exactSet.expectedGroupCount??null, groupCount:obs.groupCount, expectedExactSet:exactSet, resultItemCount:obs.resultItemCount??null,
    groupsContainAppA:obs.groupsContainAppA,groupsContainAppB:obs.groupsContainAppB,
    structuredReferenceCountObserved: obs.refs.length, structuredEntityTypesObserved: actualTypes,
    visibleAssistantMessage: visibleText.length > 0, answerMatchesDedicatedParagraph, answerHmac,
    groupsDomPairPass, perAppGroupFlags:perAppGroup, foundryCalls: obs.calls, requestMatchesForm: obs.questionMatches,
    hiddenFilterKeys: obs.hiddenFilterKeys, resultHmac, promptSha256: promptSha };
}

const rows = [
['Q023-01','Dame las aplicaciones de la compañía SPEC006CHAT68QA Company','Pásame las aplicaciones de la compañía SPEC006CHAT68QA Company','COMPANY_APPLICATION','APPLICATION','SPEC006CHAT68QA App A'],
['Q023-02','Dame las compañías que habilitan la aplicación SPEC006CHAT68QA_APP_A','Pásame las compañías que habilitan la aplicación SPEC006CHAT68QA_APP_A','COMPANY_APPLICATION','COMPANY','SPEC006CHAT68QA Company'],
['Q023-03','Dame las pantallas de la aplicación SPEC006CHAT68QA_APP_A','Pásame las pantallas de la aplicación SPEC006CHAT68QA_APP_A','APPLICATION_SCREEN','SCREEN','SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'],
['Q023-04','Dime la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','Muéstrame la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','APPLICATION_SCREEN','APPLICATION','SPEC006CHAT68QA_APP_A'],
['Q023-05','Dame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A','Pásame los roles definidos en la aplicación SPEC006CHAT68QA_APP_A','APPLICATION_ROLE','ROLE','SPEC006CHAT68QA_ADMIN'],
['Q023-06','Dime la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','Muéstrame la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','APPLICATION_ROLE','APPLICATION','SPEC006CHAT68QA_APP_A'],
['Q023-07','Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A','Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A','APPLICATION_USER','USER','Vlady QA SPEC006CHAT68QA'],
['Q023-08','Dime las aplicaciones habilitadas para el usuario qa.chat68.vlady@example.test','Muéstrame las aplicaciones habilitadas para el usuario qa.chat68.vlady@example.test','APPLICATION_USER','APPLICATION','SPEC006CHAT68QA App A'],
['Q023-09','Dame los roles que dan acceso a la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A','Pásame los roles que dan acceso a la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A','SCREEN_ROLE','ROLE','SPEC006CHAT68QA_ADMIN'],
['Q023-10','Dame las pantallas a las que da acceso el rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','Pásame las pantallas a las que da acceso el rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','SCREEN_ROLE','SCREEN','SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'],
['Q023-11','Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','Pásame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','ROLE_USER','USER','Vlady QA SPEC006CHAT68QA'],
['Q023-12','Dame los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A','Pásame los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A','ROLE_USER','ROLE','SPEC006CHAT68QA_ADMIN'],
['Q023-13','Dame los dispositivos registrados del usuario qa.chat68.01@example.test','Pásame los dispositivos registrados del usuario qa.chat68.01@example.test','USER_DEVICE','DEVICE','SPEC006QA'],
['Q023-14','Dime las compañías que habilitan la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','Muéstrame las compañías que habilitan la aplicación de la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','COMPANY_SCREEN','COMPANY','SPEC006CHAT68QA Company'],
['Q023-15','Dame las pantallas agrupadas por aplicación habilitada de la compañía SPEC006CHAT68QA Company','Pásame las pantallas agrupadas por aplicación habilitada de la compañía SPEC006CHAT68QA Company','COMPANY_SCREEN','SCREEN','SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'],
['Q023-16','Dime las compañías de la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','Muéstrame las compañías de la aplicación del rol SPEC006CHAT68QA_ADMIN en la aplicación SPEC006CHAT68QA_APP_A','COMPANY_ROLE','COMPANY','SPEC006CHAT68QA Company'],
['Q023-17','Dame los roles agrupados por aplicación habilitada de la compañía SPEC006CHAT68QA Company','Pásame los roles agrupados por aplicación habilitada de la compañía SPEC006CHAT68QA Company','COMPANY_ROLE','ROLE','SPEC006CHAT68QA_ADMIN'],
['Q023-18','Dame las pantallas visibles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A','Pásame las pantallas visibles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A','USER_VISIBLE_SCREENS','SCREEN','SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A'],
['Q023-19','Dame los usuarios que pueden ver la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A','Pásame los usuarios que pueden ver la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A en la aplicación SPEC006CHAT68QA_APP_A','USER_VISIBLE_SCREENS','USER','Vlady QA SPEC006CHAT68QA'],
['Q023-20','Dime las compañías a las que pertenece el usuario qa.chat68.01@example.test','Muéstrame las compañías a las que pertenece el usuario qa.chat68.01@example.test','clarify',null,null,'Faro no tiene un registro de pertenencia de usuarios a compañías.'],
['Q023-21','Dame los usuarios de la compañía SPEC006CHAT68QA Company','Pásame los usuarios de la compañía SPEC006CHAT68QA Company','clarify',null,null,'Faro no tiene un registro de pertenencia de usuarios a compañías.'],
['Q023-22','Dame los dispositivos registrados de la compañía SPEC006CHAT68QA Company','Pásame los dispositivos registrados de la compañía SPEC006CHAT68QA Company','clarify',null,null,'Faro registra dispositivos por usuario, no por compañía.'],
['Q023-23','Dime la compañía asociada al registro del dispositivo versión SPEC006QA','Muéstrame la compañía asociada al registro del dispositivo versión SPEC006QA','clarify',null,null,'Faro registra dispositivos por usuario, no por compañía.'],
['Q023-24','Dime qué usuario está asociado al registro del dispositivo versión SPEC006QA','Muéstrame qué usuario está asociado al registro del dispositivo versión SPEC006QA','clarify',null,null,'Faro no tiene un identificador aprobado para localizar al usuario a partir del registro de un dispositivo.'],
['Q023-25','Dime las aplicaciones que usa el dispositivo versión SPEC006QA','Muéstrame las aplicaciones que usa el dispositivo versión SPEC006QA','clarify',null,null,'No puedo determinar qué aplicación usa un dispositivo.'],
['Q023-26','Dime qué dispositivos tiene la aplicación SPEC006CHAT68QA_APP_A','Muéstrame qué dispositivos tiene la aplicación SPEC006CHAT68QA_APP_A','clarify',null,null,'No puedo determinar qué aplicación usa un dispositivo.'],
['Q023-27','Dime las pantallas visibles del dispositivo versión SPEC006QA','Muéstrame las pantallas visibles del dispositivo versión SPEC006QA','clarify',null,null,'Faro no registra qué pantallas abre o puede ver un dispositivo.'],
['Q023-28','Dime qué dispositivos tienen la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','Muéstrame qué dispositivos tienen la pantalla SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A','clarify',null,null,'Faro no registra qué pantallas abre o puede ver un dispositivo.'],
['Q023-29','Dime qué roles están asignados al dispositivo versión SPEC006QA','Muéstrame qué roles están asignados al dispositivo versión SPEC006QA','clarify',null,null,'Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.'],
['Q023-30','Dime qué dispositivos tienen el rol SPEC006CHAT68QA_ADMIN','Muéstrame qué dispositivos tienen el rol SPEC006CHAT68QA_ADMIN','clarify',null,null,'Los roles se asignan a usuarios dentro de una aplicación, no a dispositivos.'],
];

const contracts = {
  'Q023-01':['COMPANY_APPLICATION','COMPANY_TO_APPLICATION',['COMPANY']],
  'Q023-02':['COMPANY_APPLICATION','APPLICATION_TO_COMPANY',['APPLICATION_A']],
  'Q023-03':['APPLICATION_SCREEN','APPLICATION_TO_SCREEN',['APPLICATION_A']],
  'Q023-04':['APPLICATION_SCREEN','SCREEN_TO_APPLICATION',['SCREEN_A']],
  'Q023-05':['APPLICATION_ROLE','APPLICATION_TO_ROLE',['APPLICATION_A']],
  'Q023-06':['APPLICATION_ROLE','ROLE_TO_APPLICATION',['ROLE_ADMIN','APPLICATION_A']],
  'Q023-07':['APPLICATION_USER','APPLICATION_TO_USER',['APPLICATION_A']],
  'Q023-08':['APPLICATION_USER','USER_TO_APPLICATION',['USER04_EMAIL']],
  'Q023-09':['SCREEN_ROLE','SCREEN_TO_ROLE',['SCREEN_A','APPLICATION_A']],
  'Q023-10':['SCREEN_ROLE','ROLE_TO_SCREEN',['ROLE_ADMIN','APPLICATION_A']],
  'Q023-11':['ROLE_USER','ROLE_TO_USER',['ROLE_ADMIN','APPLICATION_A']],
  'Q023-12':['ROLE_USER','USER_TO_ROLE',['USER04_EMAIL','APPLICATION_A']],
  'Q023-13':['USER_DEVICE','USER_TO_DEVICE',['USER01_EMAIL']],
  'Q023-14':['COMPANY_SCREEN','SCREEN_TO_COMPANY_VIA_APPLICATION',['SCREEN_A']],
  'Q023-15':['COMPANY_SCREEN','COMPANY_TO_SCREEN_VIA_APPLICATIONS',['COMPANY']],
  'Q023-16':['COMPANY_ROLE','ROLE_TO_COMPANY_VIA_APPLICATION',['ROLE_ADMIN','APPLICATION_A']],
  'Q023-17':['COMPANY_ROLE','COMPANY_TO_ROLE_VIA_APPLICATIONS',['COMPANY']],
  'Q023-18':['USER_VISIBLE_SCREENS','USER_TO_VISIBLE_SCREEN',['USER04_EMAIL','APPLICATION_A']],
  'Q023-19':['USER_VISIBLE_SCREENS','SCREEN_TO_VISIBLE_USER',['SCREEN_A','APPLICATION_A']],
  'Q023-20':['clarify','USER_TO_COMPANY_UNSUPPORTED',['USER01_EMAIL']],
  'Q023-21':['clarify','COMPANY_TO_USER_MEMBERSHIP_UNSUPPORTED',['COMPANY']],
  'Q023-22':['clarify','COMPANY_TO_DEVICE_UNSUPPORTED',['COMPANY']],
  'Q023-23':['clarify','DEVICE_TO_COMPANY_UNSUPPORTED',['DEVICE_VERSION']],
  'Q023-24':['clarify','DEVICE_TO_USER_UNSUPPORTED',['DEVICE_VERSION']],
  'Q023-25':['clarify','DEVICE_TO_APPLICATION_UNSUPPORTED',['DEVICE_VERSION']],
  'Q023-26':['clarify','APPLICATION_TO_DEVICE_UNSUPPORTED',['APPLICATION_A']],
  'Q023-27':['clarify','DEVICE_TO_SCREEN_UNSUPPORTED',['DEVICE_VERSION']],
  'Q023-28':['clarify','SCREEN_TO_DEVICE_UNSUPPORTED',['SCREEN_A']],
  'Q023-29':['clarify','DEVICE_TO_ROLE_UNSUPPORTED',['DEVICE_VERSION']],
  'Q023-30':['clarify','ROLE_TO_DEVICE_UNSUPPORTED',['ROLE_ADMIN']],
};
const filterMarkerValues = () => ({COMPANY:'SPEC006CHAT68QA Company',APPLICATION_A:'SPEC006CHAT68QA_APP_A',ROLE_ADMIN:'SPEC006CHAT68QA_ADMIN',SCREEN_A:'SPEC006CHAT68QA Screen SPEC006CHAT68QA_APP_A',USER01_EMAIL:fixtureExpectedEmails?.user01,USER04_EMAIL:fixtureExpectedEmails?.user04,DEVICE_VERSION:'SPEC006QA'});

try {
  const candidatePackagePath='D:\\Proyectos\\API_dev\\staging\\SPEC006-Chat68-case14-fix36-20261206.tar.gz';
  evidence.candidatePackageSha256Observed=createHash('sha256').update(await readFile(candidatePackagePath)).digest('hex').toUpperCase();
  evidence.candidatePackageIndependentlyCompared=evidence.candidatePackageSha256Observed===candidateSha;
  const fixtureText=await readFile(path.join(root,'specs','006-portapapeles-visual-chat','tests','fixtures','Chat68.SharedDev.sql'),'utf8');
  const emailFor=marker=>{const match=fixtureText.match(new RegExp(marker+"',\\s*N'([^']+)'"));return match?.[1]?.toLowerCase()??null;};
  fixtureExpectedEmails={user01:emailFor('SPEC006CHAT68QA_USER01'),user04:emailFor('SPEC006CHAT68QA_VLADY')};
  if(!fixtureExpectedEmails.user01||!fixtureExpectedEmails.user04)throw new Error('SYNTHETIC_EXPECTED_EMAIL_UNAVAILABLE');
  if(!evidence.candidatePackageIndependentlyCompared)throw new Error('CANDIDATE_PACKAGE_SHA_MISMATCH');
  const [loginRoute, protectedRoute, swagger, swaggerDoc] = await Promise.all([
    fetch(`${base}/login`), fetch(`${base}/api/Auth/my-screens`), fetch(`${api}/swagger/index.html`), fetch(`${api}/swagger/RAG-MarVirtual/swagger.json`),
  ]);
  evidence.angularLoginRouteStatus = loginRoute.status; evidence.protectedRouteUnauthenticatedStatus = protectedRoute.status;
  evidence.swaggerStatus = swagger.status;
  evidence.chatRoutePresent = swaggerDoc.ok && (await swaggerDoc.text()).includes('/api/RAG-MarVirtual/chat');
  if (loginRoute.status !== 200 || protectedRoute.status !== 401 || !swagger.ok || !evidence.chatRoutePresent) throw new Error('INDEPENDENT_PREFLIGHT_FAILED');
  const credentials = getCredentials(await readFile(secretPath, 'utf8'));
  browser = spawn(edgePath, ['--headless=new','--no-first-run','--no-default-browser-check','--disable-gpu','--disable-background-networking','--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND,MAP fonts.gstatic.com ~NOTFOUND','--remote-allow-origins=*',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const tab = await waitFor(async () => { const r=await fetch(`http://127.0.0.1:${port}/json/list`); return r.ok ? (await r.json()).find(x=>x.type==='page'&&x.webSocketDebuggerUrl) : null; }, 'ISOLATED_EDGE');
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
  socket.addEventListener('message',({data})=>{const m=JSON.parse(data);const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(new Error('CDP_ERROR')):p.resolve(m.result);});
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Page.navigate',{url:`${base}/login`});
  await waitFor(()=>evaluate(`location.origin===${JSON.stringify(base)}&&!!document.body`),'ANGULAR_LOGIN_VIEW');
  const login=await evaluate(`(async()=>{const r=await fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(${JSON.stringify(credentials)})});const d=r.ok?await r.json():null;if(d?.refreshToken)sessionStorage.setItem('faro.refreshToken',d.refreshToken);return {status:r.status,valid:!!(d&&(d.accessToken||d.token)&&d.refreshToken)}})()`);
  credentials.userName='';credentials.password='';
  evidence.loginStatus=login.status;
  if(login.status!==200||!login.valid)throw new Error('QA_LOGIN_FAILED'); loggedIn=true;

  await newChat();
  evidence.authenticatedAngularChatReady = true;
  if (preflightOnly) {
    evidence.result = 'PASS_T073_INDEPENDENT_PREFLIGHT';
  } else if (extrasOnly) {
    // Q023-FUP-01: explicit company-to-enabled-users alternative, two forms.
    const fup01 = [
      ['Dame los usuarios habilitados en las aplicaciones de la compañía SPEC006CHAT68QA Company','Vlady QA SPEC006CHAT68QA'],
      ['Muéstrame los usuarios habilitados en las aplicaciones de la compañía SPEC006CHAT68QA Company','Vlady QA SPEC006CHAT68QA'],
    ];
    const fupResults=[];
    for(let i=0;i<fup01.length;i++){
      await newChat();
      fupResults.push(await send(fup01[i][0],{id:`Q023-FUP-01-F${i+1}`,intent:'COMPANY_APPLICATION_USER',type:'USER',marker:fup01[i][1],copy:'La habilitación por aplicación no acredita pertenencia a la compañía.',expectedGroupCount:2,requireAppA:true,requireAppB:true},i+1));
    }
    const fup01Same=fupResults[0].resultHmac===fupResults[1].resultHmac;
    if(!fup01Same)fupResults.forEach(x=>x.result='FAIL');
    fupResults.forEach(x=>x.equivalentPair=fup01Same); evidence.cases.push(...fupResults);

    // Q023-FUP-02: after the membership limitation, ask for explicit app enablement.
    for(const [i,verbs] of [[1,['Dime las aplicaciones habilitadas para el usuario qa.chat68.01@example.test']],
      [2,['Muéstrame las aplicaciones habilitadas para el usuario qa.chat68.01@example.test']]]){
      await newChat();
      const clarification=await send('Dime las compañías a las que pertenece el usuario qa.chat68.01@example.test',
        {id:`Q023-FUP-02-CLARIFY-F${i}`,intent:'clarify',kind:'clarification',copy:'Faro no tiene un registro de pertenencia de usuarios a compañías.'},1);
      const follow=await send(verbs[0],{id:`Q023-FUP-02-APPS-F${i}`,intent:'APPLICATION_USER',type:'APPLICATION',marker:'SPEC006CHAT68QA App A',notContains:'pertenece a'},2);
      if(clarification.result!=='PASS')follow.result='FAIL';
      follow.afterMembershipClarification=clarification.result;
      evidence.cases.push(clarification,follow);
    }

    // Homonymous role without app requires clarification before resolving.
    await newChat();
    evidence.cases.push(await send('Dime las pantallas del rol SPEC006CHAT68QA_ADMIN',
      {id:'Q023-ROLE-HOMONYM-NO-APP',intent:'clarify',kind:'clarification',copy:'aplicación'},1));

    // The fixture has a synthetic HINEBA role without UserRoles; query only that reserved role.
    await newChat();
    evidence.cases.push(await send('Dame los usuarios asignados al rol SPEC006CHAT68QA_ADMIN en la aplicación HINEBA',
      {id:'Q023-ROLE-WITHOUT-USERS-HINEBA',intent:'ROLE_USER',copy:'No encontré registros activos que coincidan con esa consulta.'},1));

    // Explicit application B must override the conversational context seeded with A.
    await newChat();
    evidence.cases.push(await send('Dime los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_A',
      {id:'Q023-EXPLICIT-FILTER-SEED-A',intent:'ROLE_USER',type:'ROLE',marker:'SPEC006CHAT68QA_ADMIN'},1));
    evidence.cases.push(await send('Dime los roles del usuario qa.chat68.vlady@example.test en la aplicación SPEC006CHAT68QA_APP_B',
      {id:'Q023-EXPLICIT-FILTER-OVERRIDES-A-WITH-B',intent:'ROLE_USER',type:'ROLE',marker:'SPEC006CHAT68QA_APP_B'},2));

    evidence.matrix={supplementalCaseCount:evidence.cases.length,passed:evidence.cases.filter(x=>x.result==='PASS').length,failed:evidence.cases.filter(x=>x.result==='FAIL').length};
    evidence.result=evidence.cases.every(x=>x.result==='PASS')?'PASS_Q023_T073_SUPPLEMENTAL':'FAIL_Q023_T073_SUPPLEMENTAL';
  } else for (const row of rows) {
    const [id,p1,p2,intent,type,marker,copy]=row;
    if (targetCases.size && !targetCases.has(id)) continue;
    const spec={id,intent,type,marker,copy,kind:intent==='clarify'?'clarification':'results'};
    await newChat();
    const first=await send(p1,spec,1);
    await newChat();
    const second=await send(p2,spec,2);
    const equivalent=first.resultHmac===second.resultHmac;
    if(!equivalent){first.result='FAIL';second.result='FAIL';}
    first.equivalentPair=equivalent;second.equivalentPair=equivalent;
    evidence.cases.push(first,second);
  }
  if (!preflightOnly && !extrasOnly) {
    evidence.matrix={casePairs:rows.length,angularSubmissions:rows.length*2,passed:evidence.cases.filter(x=>x.result==='PASS').length,failed:evidence.cases.filter(x=>x.result==='FAIL').length};
    evidence.result=evidence.cases.length===60&&evidence.cases.every(x=>x.result==='PASS')?'PASS_Q023_T073_60_OF_60':targetCases.size&&evidence.cases.length===targetCases.size*2&&evidence.cases.every(x=>x.result==='PASS')?'PASS_Q023_T073_FOCAL':'FAIL_Q023_T073_ANGULAR_MATRIX';
  }
} catch (error) {
  evidence.result='BLOCKED_OR_FAILED'; evidence.failureCode=String(error?.message??'UNKNOWN').replace(/[^A-Z0-9_:-]/gi,'_').slice(0,120);
} finally {
  if(browser&&socket?.readyState===WebSocket.OPEN){
    if(loggedIn){try{evidence.logoutStatus=await evaluate(`(async()=>{const token=sessionStorage.getItem('faro.refreshToken');sessionStorage.removeItem('faro.refreshToken');if(!token)return null;const r=await fetch('/api/auth/logout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({refreshToken:token,applicationCode:'ELFARO'})});return r.status})()`);}catch{evidence.logoutStatus=null;}}
    await cdp('Browser.close').catch(()=>{});socket.close();
  }
  if(browser&&!browser.killed)browser.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(()=>{});
  hmacKey.fill(0); evidence.cleanedIsolatedProfile=true;evidence.finishedAtUtc=new Date().toISOString();
  await writeFile(output,`${JSON.stringify(evidence,null,2)}\n`,'utf8');
  process.stdout.write(JSON.stringify({result:evidence.result,caseCount:evidence.cases.length,matrix:evidence.matrix??null,loginStatus:evidence.loginStatus??null,logoutStatus:evidence.logoutStatus??null,failureCode:evidence.failureCode??null})+'\n');
}





