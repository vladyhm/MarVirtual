import { runLocalQaCase } from './local-executor.mjs';
const question = 'dime a que aplicacion y a que compañía esta vinculado el usuario operador2@rutto.com';
let stage = 'login';
try {
  await runLocalQaCase({ alias: 'A-CHAT', allowedEndpoints: ['POST /api/RAG-MarVirtual/chat'] }, async page => {
    stage = 'input';
    const input = page.getByPlaceholder(/Escribe tu consulta sobre accesos|Escribe tu consulta…/u);
    await input.waitFor({state:'visible',timeout:20000});
    const responsePromise = page.waitForResponse(r => new URL(r.url()).pathname.toLowerCase() === '/api/rag-marvirtual/chat' && r.request().method() === 'POST', {timeout:45000});
    stage = 'submit';
    await input.fill(question);
    await input.press('Enter');
    stage = 'response';
    const response = await responsePromise;
    stage = 'parse';
    const body = await response.json();
    const content = String(body.answer ?? body.content ?? '');
    const presentation = body.presentation;
    const safeGroups = (presentation?.groups ?? []).map(g => ({title: g.title, items: g.items}));
    console.log(JSON.stringify({http:response.status(), intent:body.intent, answer:content, groups:safeGroups, presentationType:presentation?.kind ?? presentation?.type ?? null}));
    if (response.status() !== 200 || !content.includes('Vínculos de compañía y aplicación por usuario') || !safeGroups.length) process.exitCode = 1;
  });
} catch (error) { console.error('SPEC018_LIVE_FAILED', stage, error?.code ?? error?.message?.split('\n')[0]?.slice(0,80)); process.exitCode = 1; }
