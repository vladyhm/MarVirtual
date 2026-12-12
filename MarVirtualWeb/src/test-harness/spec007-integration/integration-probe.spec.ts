import { describe, expect, it } from 'vitest';
import { IntegrationProbe, isFreshOwnCommit, observedRoute, publicRequestedFilters } from './integration-probe';

const action = { conversationId: '00000000-0000-4000-8000-000000000001', viewId: '00000000-0000-4000-8000-000000000002',
  operationId: '00000000-0000-4000-8000-000000000003', revision: 2 };
const committed = { ...action, version: 1, state: 'COMMITTED', replayed: false, canConfirm: false, canReject: false };

describe('SPEC007 proveedor DEV — proyección saneada', () => {
  it('admite solo POST de rutas RAG exactas del propio origen; excluye Auth, query y orígenes ajenos', () => {
    const origin = 'http://localhost:4200';
    expect(observedRoute('POST', '/api/RAG-MarVirtual/chat', origin)).toBe('chat');
    for (const [method, url] of [['GET', '/api/RAG-MarVirtual/chat'], ['POST', '/api/Auth/login'],
      ['POST', 'https://other.test/api/RAG-MarVirtual/chat'], ['POST', '/api/RAG-MarVirtual/chat?token=CANARY'],
      ['POST', '/api/RAG-MarVirtual/chat/extra']]) expect(observedRoute(method, url, origin)).toBeNull();
  });

  it('proyecta pares públicos compañías/pantallas y F006 sin transformar su request', () => {
    for (const question of ['dime las pantallas de HINEBA', 'Muéstrame las pantallas de HINEBA',
      'dime las pantallas de TURNNO', 'traime las pantallas de TURNNO']) {
      expect(publicRequestedFilters({ question }).filters?.applicationCode).toBe(question.endsWith('HINEBA') ? 'HINEBA' : 'TURNNO');
    }
    for (const question of ['Busca la compañía S007_0123456789ABCDEF0123456789ABCDEF_NEW',
      'Encuentra la empresa S007_0123456789abcdef0123456789abcdef_NEW']) {
      expect(publicRequestedFilters({ question }).filters).toEqual({ companyCode: 'S007_0123456789ABCDEF0123456789ABCDEF_NEW' });
    }
    for (const question of ['Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A',
      'Pásame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A']) {
      expect(publicRequestedFilters({ question }).filters).toEqual({ applicationCode: 'SPEC006CHAT68QA_APP_A' });
    }
    expect(publicRequestedFilters({ question: 'busca la compañía REAL_CANARY' }).matched).toBe(false);
    expect(publicRequestedFilters({ question: 'busca la compañía SPEC007_QA_NEW' }).matched).toBe(false);
    expect(publicRequestedFilters({ question: 'busca los ususarios' }).matched).toBe(false);
  });

  it('incluye literales del PO y canónicas, con códigos sintéticos exactos delimitados y filtros solo solicitados', () => {
    for (const question of ['busca las compañias', 'Muéstrame las compañías', 'busca las pantallas', 'Muéstrame las pantallas']) {
      expect(publicRequestedFilters({ question })).toEqual({ matched: true, filters: {} });
    }
    for (const question of ['busca los roles de HINEBA', 'Muéstrame los roles de HINEBA']) {
      expect(publicRequestedFilters({ question }).filters).toEqual({ applicationCode: 'HINEBA' });
    }
    const probe = new IntegrationProbe();
    const roles = probe.begin('chat', { question: 'busca los roles de HINEBA' }, false);
    probe.received(roles, 200, { intent: 'APPLICATION_ROLE', answer: 'PRIVATE_CANARY' }, '0', false);
    expect(probe.observations()[0].intent).toBe('APPLICATION_ROLE');
    expect(probe.serialized()).not.toContain('PRIVATE_CANARY');
    const exact = 'S007_0123456789ABCDEF0123456789ABCDEF_HIST';
    expect(publicRequestedFilters({ question: `  Busca la compañía ${exact}  ` }).filters).toEqual({ companyCode: exact });
    for (const code of [`${exact}_MORE`, exact.slice(1), 'S007_1234_NEW', 'S007_0123456789ABCDEF0123456789ABCDEG_NEW',
      'S007_0123456789ABCDEF0123456789ABCDEF_REAL', `REAL_${exact}`, `${exact} correo@example.test`]) {
      expect(publicRequestedFilters({ question: `Busca la compañía ${code}` })).toEqual({ matched: false, filters: null });
    }
  });

  it('no conserva texto arbitrario, filas, correo, tokens, errores raw o intención no permitida', () => {
    const probe = new IntegrationProbe();
    const sequence = probe.begin('chat', { question: 'correo SECRET_REQUEST_CANARY@example.test', token: 'TOKEN_CANARY' }, false);
    probe.received(sequence, 200, { intent: 'SECRET_INTENT_CANARY', answer: 'ANSWER_CANARY',
      users: [{ email: 'ROW_CANARY@example.test' }], token: 'BODY_TOKEN_CANARY' }, 'HEADER_CANARY', false);
    expect(probe.observations()[0].agentCalls).toBeNull();
    expect(probe.observations()[0].intent).toBeNull();
    expect(probe.observations()[0].effectiveFilters).toBe('NO_DISPONIBLE');
    expect(probe.serialized()).not.toMatch(/CANARY|example\.test/u);
  });

  it('el contador proviene exclusivamente del header de esa respuesta y nunca infiere cero', () => {
    const probe = new IntegrationProbe();
    for (const [header, expected] of [['0', 0], ['1', 1], [null, null], ['-1', null], ['9999', null]] as const) {
      const id = probe.begin('chat', {}, false); probe.received(id, 200, { agentCalls: 0 }, header, false);
      expect(probe.observations().at(-1)?.agentCalls).toBe(expected);
    }
  });

  it('el typo solo referencia un contexto solicitado sintético de la misma conversación y se limpia al cambiarlo', () => {
    const probe = new IntegrationProbe();
    const start = probe.begin('chat', { question: 'Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A' }, false);
    probe.received(start, 200, { conversationId: action.conversationId, intent: 'APPLICATION_USER', users: ['CANARY'] }, '0', false);
    const follow = probe.begin('chat', { conversationId: action.conversationId, question: 'busca los ususarios' }, false);
    expect(probe.observations().at(-1)?.requestedFilters).toEqual({ applicationCode: 'SPEC006CHAT68QA_APP_A' });
    expect(probe.observations().at(-1)?.requestedFilterOrigin).toBe('prior_synthetic_request');
    probe.received(follow, 200, { conversationId: action.conversationId, intent: 'APPLICATION_USER' }, '0', false);
    probe.begin('chat', { conversationId: action.viewId, question: 'busca los ususarios' }, false);
    expect(probe.observations().at(-1)?.publicQuestionMatched).toBe(false);
    const clear = probe.begin('clearContext', {}, false); probe.received(clear, 204, null, null, false);
    probe.begin('chat', { conversationId: action.conversationId, question: 'busca los ususarios' }, false);
    expect(probe.observations().at(-1)?.publicQuestionMatched).toBe(false);
    expect(probe.serialized()).not.toContain(action.conversationId);
    expect(probe.serialized()).not.toContain('CANARY');
  });

  it('retiene como máximo 64 observaciones escalares', () => {
    const probe = new IntegrationProbe();
    for (let i = 0; i < 80; i++) probe.begin('view', {}, false);
    expect(probe.observations()).toHaveLength(64);
    expect(probe.observations()[0].sequence).toBe(17);
  });

  it('reiniciar la ruta descarta armado/contexto/traza y respuestas tardías no restauran capacidades del instrumento', () => {
    const probe = new IntegrationProbe();
    const id = probe.begin('chat', { question: 'Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A' }, false);
    probe.arm(); const ticket = probe.claim('confirm'); probe.reset();
    probe.received(id, 200, { conversationId: action.conversationId, intent: 'APPLICATION_USER' }, '0', false);
    expect(probe.observations()).toEqual([]); expect(probe.canDrop(ticket)).toBe(false);
    expect(probe.faultState()).toBe('DISARMED');
    probe.begin('chat', { conversationId: action.conversationId, question: 'busca los ususarios' }, false);
    expect(probe.observations()[0].publicQuestionMatched).toBe(false);
    probe.reset();
    const late = probe.begin('chat', { question: 'Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A' }, false);
    probe.begin('clearContext', {}, false);
    probe.received(late, 200, { conversationId: action.conversationId, intent: 'APPLICATION_USER' }, '0', false);
    probe.begin('chat', { conversationId: action.conversationId, question: 'busca los ususarios' }, false);
    expect(probe.observations().at(-1)?.publicQuestionMatched).toBe(false);
  });

  it('limpiar la traza durante clearContext no conserva el contexto sintético anterior', () => {
    const probe = new IntegrationProbe();
    const start = probe.begin('chat', { question: 'Dame los usuarios habilitados en la aplicación SPEC006CHAT68QA_APP_A' }, false);
    probe.received(start, 200, { conversationId: action.conversationId, intent: 'APPLICATION_USER' }, '0', false);
    const clear = probe.begin('clearContext', {}, false); probe.clearTrace();
    probe.received(clear, 204, null, null, false);
    probe.begin('chat', { conversationId: action.conversationId, question: 'busca los ususarios' }, false);
    expect(probe.observations()[0].publicQuestionMatched).toBe(false);
  });
});

describe('SPEC007 proveedor DEV — reserva one-shot', () => {
  it('inicia desarmado, reserva un solo confirm y permite cancelar la reserva visible', () => {
    const probe = new IntegrationProbe();
    expect(probe.claim('confirm')).toBeNull(); probe.arm(); expect(probe.claim('status')).toBeNull();
    const ticket = probe.claim('confirm'); expect(ticket).not.toBeNull();
    expect(probe.claim('confirm')).toBeNull(); probe.disarm(); expect(probe.canDrop(ticket)).toBe(false);
    probe.arm(); const next = probe.claim('confirm'); expect(probe.canDrop(next)).toBe(true);
    probe.finish(next, true); expect(probe.faultState()).toBe('DROPPED'); expect(probe.claim('confirm')).toBeNull();
  });

  it('solo acredita COMMITTED nuevo de identidad/revisión propia y no replay/capacidades/campos extra', () => {
    expect(isFreshOwnCommit(action, committed)).toBe(true);
    for (const delta of [{ state: 'READY' }, { replayed: true }, { canConfirm: true }, { revision: 3 },
      { conversationId: action.viewId }, { viewId: action.operationId }, { operationId: action.conversationId }, { version: 2 }]) {
      expect(isFreshOwnCommit(action, { ...committed, ...delta })).toBe(false);
    }
    expect(isFreshOwnCommit({ ...action, actor: 'CANARY' }, committed)).toBe(false);
  });
});
