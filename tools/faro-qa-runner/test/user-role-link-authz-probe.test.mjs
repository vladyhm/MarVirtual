import test from 'node:test';
import assert from 'node:assert/strict';
import { openDevQaSession, probeUserRoleLinkAuthorization } from '../src/login-dev.mjs';

const paths=['users/search','roles/search','status','save'].map(name=>`POST /api/RAG-MarVirtual/user-role-link/v1/${name}`);

test('SPEC015 negative authorization probe requires a negative identity and exact four-route scope',async()=>{
 await assert.rejects(openDevQaSession({alias:'A-CHAT',allowedEndpoints:paths,userRoleLinkAuthorizationProbe:true}),/USER_ROLE_LINK_PROBE_SCOPE_INVALID/);
 await assert.rejects(openDevQaSession({alias:'A-SIN-CHAT',allowedEndpoints:paths.slice(0,3),userRoleLinkAuthorizationProbe:true}),/USER_ROLE_LINK_PROBE_SCOPE_INVALID/);
 await assert.rejects(openDevQaSession({alias:'A-MFRIOS',allowedEndpoints:[...paths,'POST /api/RAG-MarVirtual/user-role-link/v1/extra'],userRoleLinkAuthorizationProbe:true}),/USER_ROLE_LINK_PROBE_SCOPE_INVALID/);
 await assert.rejects(openDevQaSession({alias:'A-SIN-CHAT',allowedEndpoints:paths,userRoleLinkAuthorizationProbe:'yes'}),/USER_ROLE_LINK_PROBE_OPTION_INVALID/);
});

test('SPEC015 authorization probe keeps bearer in memory and returns only status/duration',async()=>{
 const calls=[];let clock=10;
 const result=await probeUserRoleLinkAuthorization({alias:'A-SIN-CHAT',accessToken:'BEARER-CANARY',now:()=>clock+=5,fetchImpl:async(url,options)=>{calls.push({url:String(url),options,body:JSON.parse(options.body)});return{status:403,body:{cancel:async()=>{}}};}});
 assert.deepEqual(calls.map(x=>x.url),paths.map(x=>`http://localhost:4200${x.slice(5)}`));
 assert.ok(calls.every(x=>x.options.method==='POST'&&x.options.headers.Authorization==='Bearer BEARER-CANARY'));
 assert.deepEqual(calls.slice(0,2).map(x=>Object.keys(x.body)),[['query'],['query']]);
 assert.deepEqual(calls[2].body,{userId:calls[3].body.userId,roleId:2147483647});
 assert.match(calls[2].body.userId,/^[0-9a-f-]{36}$/iu);
 assert.deepEqual(calls[3].body,{userId:calls[2].body.userId,roleId:2147483647});
 assert.equal(result.authorization,'ALL_ROUTES_DENIED');assert.equal(result.pass,true);
 assert.equal(JSON.stringify(result).includes('BEARER-CANARY'),false);assert.equal(JSON.stringify(result).includes('2147483647'),false);assert.equal(JSON.stringify(result).includes('SPEC015_AUTHZ_'),false);
});

test('SPEC015 authorization probe does not PASS if any route allows or fails',async()=>{
 let n=0;const result=await probeUserRoleLinkAuthorization({alias:'A-MFRIOS',accessToken:'CANARY',fetchImpl:async()=>({status:++n===4?404:403,body:{cancel:async()=>{}}})});
 assert.equal(result.authorization,'NOT_FULLY_DENIED');assert.equal(result.pass,false);assert.equal(JSON.stringify(result).includes('CANARY'),false);
});
