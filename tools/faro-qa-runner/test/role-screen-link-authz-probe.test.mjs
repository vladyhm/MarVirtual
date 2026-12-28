import test from 'node:test';
import assert from 'node:assert/strict';
import { openDevQaSession, probeRoleScreenLinkAuthorization } from '../src/login-dev.mjs';

const base = '/api/RAG-MarVirtual/role-screen-link/v1';
const paths = ['roles/search','screens/search','status','save'].map(name => `POST /api/RAG-MarVirtual/role-screen-link/v1/${name}`);

test('SPEC014 negative authorization probe requires negative alias and exact route scope', async () => {
  await assert.rejects(openDevQaSession({ alias:'A-CHAT', allowedEndpoints:paths, roleScreenLinkAuthorizationProbe:true }), /ROLE_SCREEN_LINK_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias:'A-SIN-CHAT', allowedEndpoints:paths.slice(0,3), roleScreenLinkAuthorizationProbe:true }), /ROLE_SCREEN_LINK_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias:'A-MFRIOS', allowedEndpoints:[...paths,'POST /api/RAG-MarVirtual/role-screen-link/v1/extra'], roleScreenLinkAuthorizationProbe:true }), /ROLE_SCREEN_LINK_PROBE_SCOPE_INVALID/);
  await assert.rejects(openDevQaSession({ alias:'A-SIN-CHAT', allowedEndpoints:paths, roleScreenLinkAuthorizationProbe:'yes' }), /ROLE_SCREEN_LINK_PROBE_OPTION_INVALID/);
});

test('SPEC014 probes all four routes with bearer and non-mutating impossible IDs, returning statuses only', async () => {
  const calls = [];
  let clock = 10;
  const result = await probeRoleScreenLinkAuthorization({ alias:'A-SIN-CHAT', accessToken:'BEARER-CANARY', now:()=>clock+=5,
    fetchImpl:async (url, options) => {
      calls.push({ url:String(url), options, body:JSON.parse(options.body) });
      return { status:403, body:{ cancel:async()=>{} } };
    },
  });
  assert.deepEqual(calls.map(call=>call.url), paths.map(value=>`http://localhost:4200${value.slice(5)}`));
  assert.ok(calls.every(call=>call.options.method==='POST'&&call.options.headers.Authorization==='Bearer BEARER-CANARY'));
  assert.deepEqual(calls.slice(0,2).map(call=>Object.keys(call.body)), [['query'],['query']]);
  assert.deepEqual(calls[2].body, { roleId:2147483647, screenId:2147483647 });
  assert.deepEqual(calls[3].body, { roleId:2147483647, screenId:2147483647 });
  assert.deepEqual(Object.fromEntries(Object.entries(result).filter(([key])=>['roles','screens','status','save'].includes(key)).map(([key,value])=>[key,value.status])), { roles:403, screens:403, status:403, save:403 });
  assert.equal(result.authorization,'ALL_ROUTES_DENIED');
  assert.equal(result.pass,true);
  assert.equal(JSON.stringify(result).includes('BEARER-CANARY'),false);
  assert.equal(JSON.stringify(result).includes('2147483647'),false);
  assert.equal(JSON.stringify(result).includes(base),false);
});

test('SPEC014 negative probe is not PASS when a route allows access or request fails', async () => {
  let call = 0;
  const result = await probeRoleScreenLinkAuthorization({ alias:'A-MFRIOS', accessToken:'CANARY', fetchImpl:async () => ({ status:++call===4?400:403, body:{ cancel:async()=>{} } }) });
  assert.equal(result.authorization,'NOT_FULLY_DENIED');
  assert.equal(result.pass,false);
  assert.equal(JSON.stringify(result).includes('CANARY'),false);
});
