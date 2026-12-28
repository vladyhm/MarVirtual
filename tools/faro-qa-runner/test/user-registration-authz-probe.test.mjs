import test from 'node:test';
import assert from 'node:assert/strict';
import { openDevQaSession, probeUserRegistrationAuthorization } from '../src/login-dev.mjs';

const base='/api/RAG-MarVirtual/user-registration/v1';
const open=`http://localhost:4200${base}/open`;
const cancel=`http://localhost:4200${base}/cancel`;
const scope=[`POST ${base}/open`,`POST ${base}/cancel`];

test('SPEC012 actor probe is opt-in, negative-alias-only and exact-scope',async()=>{
  await assert.rejects(openDevQaSession({alias:'A-CHAT',allowedEndpoints:scope,userRegistrationAuthorizationProbe:true}),/USER_REGISTRATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({alias:'A-SIN-CHAT',allowedEndpoints:[scope[0]],userRegistrationAuthorizationProbe:true}),/USER_REGISTRATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({alias:'A-SIN-CHAT',allowedEndpoints:[...scope,`POST ${base}/confirm`],userRegistrationAuthorizationProbe:true}),/USER_REGISTRATION_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({alias:'A-SIN-CHAT',allowedEndpoints:scope,userRegistrationAuthorizationProbe:'yes'}),/USER_REGISTRATION_PROBE_OPTION_INVALID/);
});

test('SPEC012 unauthorized actor probe sends one Open and returns only safe 403 metadata',async()=>{
  const calls=[];
  const result=await probeUserRegistrationAuthorization({alias:'A-SIN-CHAT',accessToken:'BEARER-CANARY',fetchImpl:async(url,options)=>{
    calls.push({url:String(url),options,body:JSON.parse(options.body)});
    return{status:403,json:async()=>({code:'FORBIDDEN',message:'PRIVATE-CANARY'}),body:{cancel:async()=>{}}};
  }});
  assert.deepEqual(calls.map(x=>x.url),[open]);
  assert.equal(calls[0].options.headers.Authorization,'Bearer BEARER-CANARY');
  assert.deepEqual(Object.keys(calls[0].body),['creationRequestId']);
  assert.equal(result.status,403);assert.equal(result.code,'FORBIDDEN');assert.equal(result.cancelState,'NOT_APPLICABLE');
  for(const hidden of ['BEARER-CANARY','PRIVATE-CANARY',calls[0].body.creationRequestId])assert.equal(JSON.stringify(result).includes(hidden),false);
});

test('SPEC012 unexpected Open is cancelled once with exact correlation and revision',async()=>{
  const ids={operationId:'01234567-89ab-4cde-8fab-0123456789ab',conversationId:'11234567-89ab-4cde-8fab-0123456789ab',viewId:'21234567-89ab-4cde-8fab-0123456789ab',revision:4};
  const calls=[];
  const result=await probeUserRegistrationAuthorization({alias:'A-MFRIOS',accessToken:'BEARER-CANARY',fetchImpl:async(url,options)=>{
    calls.push({url:String(url),options,body:JSON.parse(options.body)});
    return String(url)===open?{status:200,json:async()=>({...ids,email:'PRIVATE-CANARY'}),body:{cancel:async()=>{}}}:{status:200,json:async()=>({...ids,status:'CANCELLED'}),body:{cancel:async()=>{}}};
  }});
  assert.deepEqual(calls.map(x=>x.url),[open,cancel]);
  assert.deepEqual(calls[1].body,ids);
  assert.equal(result.status,200);assert.equal(result.cancelStatus,200);assert.equal(result.cancelState,'CANCELLED');assert.equal(result.cancelSameOperation,true);
  for(const hidden of [...Object.values(ids).map(String),'BEARER-CANARY','PRIVATE-CANARY'])assert.equal(JSON.stringify(result).includes(hidden),false);
});
