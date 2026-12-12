import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(here, 'TESTER-Q021-pattern-matrix-20261204.json');

const entities = [
  { type: 'COMPANY', canonical: 'compañías', forms: [{ article: 'las compañías', bare: 'compañías' }, { article: 'las empresas', bare: 'empresas' }] },
  { type: 'APPLICATION', canonical: 'aplicaciones', forms: [{ article: 'las aplicaciones', bare: 'aplicaciones' }, { article: 'las apps', bare: 'apps' }] },
  { type: 'SCREEN', canonical: 'pantallas', forms: [{ article: 'las pantallas', bare: 'pantallas' }, { article: 'las vistas', bare: 'vistas' }] },
  { type: 'ROLE', canonical: 'roles', forms: [{ article: 'los roles', bare: 'roles' }] },
  { type: 'USER', canonical: 'usuarios', forms: [{ article: 'los usuarios', bare: 'usuarios' }, { article: 'las cuentas', bare: 'cuentas' }] },
  { type: 'DEVICE', canonical: 'dispositivos', forms: [{ article: 'los dispositivos', bare: 'dispositivos' }, { article: 'los dispositivos registrados', bare: 'dispositivos registrados' }] },
];

const groups = [
  { id: 'Q021-P01', phraseIds: ['tráeme', 'traime'], build: (form, verb) => `${verb} ${form.article}` },
  { id: 'Q021-P02', phraseIds: ['dame', 'dime'], build: (form, verb) => `${verb} ${form.article}` },
  { id: 'Q021-P03', phraseIds: ['pásame'], build: (form, verb) => `${verb} ${form.article}` },
  { id: 'Q021-P04', phraseIds: ['muéstrame', 'enséñame'], build: (form, verb) => `${verb} ${form.article}` },
  { id: 'Q021-P05', phraseIds: ['lístame', 'enumérame'], build: (form, verb) => `${verb} ${form.article}` },
  { id: 'Q021-P06', phraseIds: ['quiero-ver'], build: (form) => `Quiero ver ${form.article}` },
  { id: 'Q021-P07', phraseIds: ['qué-tenemos'], build: (form) => `¿Qué ${form.bare} tenemos?` },
  { id: 'Q021-P08', phraseIds: ['cuáles-son'], build: (form) => `¿Cuáles son ${form.article}?` },
  { id: 'Q021-P09', phraseIds: ['con-qué-contamos'], build: (form) => `¿Con qué ${form.bare} contamos?` },
  { id: 'Q021-P10', phraseIds: ['lista-de'], build: (form) => `Lista de ${form.bare}` },
  { id: 'Q021-P11', phraseIds: ['catálogo-de'], build: (form) => `Catálogo de ${form.bare}` },
  { id: 'Q021-P12', phraseIds: ['disponibles'], build: (form) => `${form.bare} disponibles` },
  { id: 'Q021-P13', phraseIds: ['plural-solo'], build: (form) => form.bare },
];

const phraseOverrides = {
  'tráeme': 'Tráeme', 'traime': 'Traime', 'dame': 'Dame', 'dime': 'Dime',
  'pásame': 'Pásame', 'muéstrame': 'Muéstrame', 'enséñame': 'Enséñame',
  'lístame': 'Lístame', 'enumérame': 'Enumérame',
};

const cases = [];
for (const group of groups) {
  for (const phraseId of group.phraseIds) {
    const verb = phraseOverrides[phraseId];
    for (const entity of entities) {
      for (let aliasIndex = 0; aliasIndex < entity.forms.length; aliasIndex++) {
        const form = entity.forms[aliasIndex];
        cases.push({
          id: `${group.id}-${phraseId}-${entity.type}-A${aliasIndex + 1}`,
          patternId: group.id,
          phraseId,
          entityType: entity.type,
          aliasIndex: aliasIndex + 1,
          prompt: group.build(form, verb),
          expectedEntityType: entity.type,
          expectedFilters: null,
          expectedAgentCalls: 0,
          sensitiveRowsPersisted: false,
        });
      }
    }
  }
}

const normalization = [];
for (const entity of entities) {
  const form = entity.forms[0];
  normalization.push({ id: `Q021-NORM-UPPER-${entity.type}`, entityType: entity.type, prompt: `DAME ${form.article.toLocaleUpperCase('es-MX')}`, expectedAgentCalls: 0 });
  const accentless = `Dame ${form.article}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  normalization.push({ id: `Q021-NORM-ACCENTLESS-${entity.type}`, entityType: entity.type, prompt: accentless, expectedAgentCalls: 0 });
  normalization.push({ id: `Q021-NORM-QUESTION-${entity.type}`, entityType: entity.type, prompt: `¿Qué ${entity.canonical} tenemos?`, expectedAgentCalls: 0 });
}

const negativeControls = [
  { id: 'Q021-NEG-PERMISOS', prompt: 'permisos', mustNotMatchEntityType: 'ROLE', mustNotExposeCatalogRows: true, executionGate: 'Only run if candidate proves the no-match path cannot invoke Foundry; otherwise use T059 unit tests until Q020 handoff.' },
  { id: 'Q021-NEG-APPX', prompt: 'appx', mustNotMatchEntityType: 'APPLICATION', mustNotExposeCatalogRows: true, executionGate: 'Only run if candidate proves the no-match path cannot invoke Foundry; otherwise use T059 unit tests until Q020 handoff.' },
  { id: 'Q021-NEG-USUARIOSFOO', prompt: 'usuariosfoo', mustNotMatchEntityType: 'USER', mustNotExposeCatalogRows: true, executionGate: 'Only run if candidate proves the no-match path cannot invoke Foundry; otherwise use T059 unit tests until Q020 handoff.' },
];

const applicationPhrases = [
  'Tráeme las aplicaciones', 'Traime las aplicaciones', 'Dame las aplicaciones',
  'Dime las aplicaciones', 'Pásame las aplicaciones', 'Muéstrame las aplicaciones',
  'Enséñame las aplicaciones',
].map((prompt, index) => ({ id: `Q021-T061-APP-${String(index + 1).padStart(2, '0')}`, prompt, expectedEntityType: 'APPLICATION', expectedAgentCalls: 0 }));

const otherEntityPhrases = entities.filter((entity) => entity.type !== 'APPLICATION').map((entity) => ({
  id: `Q021-T061-${entity.type}`,
  prompt: `Dame ${entity.forms[0].article}`,
  expectedEntityType: entity.type,
  expectedAgentCalls: 0,
}));

const matrix = {
  schemaVersion: 1,
  source: 'SPEC006 Q-021 FR-048/049 and tests/test-plan.md matrix; generated by Tester, not a product contract.',
  createdAt: new Date().toISOString(),
  matrixShape: { phraseForms: 17, entityTypes: 6, coreCases: 102, aliasExpandedCases: cases.length },
  entityAliases: entities.map(({ type, canonical, forms }) => ({ type, canonical, forms })),
  patternGroups: groups.map(({ id, phraseIds }) => ({ id, phraseIds })),
  patterns: cases,
  normalizationControls: normalization,
  negativeControls,
  t061ApplicationPhrases: applicationPhrases,
  t061OtherEntityPhrases: otherEntityPhrases,
  t061Controls: [
    { id: 'Q021-T061-TPREFACCIONES-ORPHAN-COMPANY', prompt: 'Dame las compañías', expectedMarker: 'MarV02|TPRefacciones Refa', expectedRowsStored: false },
    { id: 'Q021-T061-ORPHAN-APPLICATION', prompt: 'Dame las aplicaciones', expectedMarkerFromT058Fixture: true, expectedAgentCalls: 0, expectedRowsStored: false },
    { id: 'Q021-T061-BADGE-NO-HIDDEN-FILTER', prompt: 'Dame las aplicaciones', compareTo: 'Q021-T061-APP-03', selectedBadgeMustNotAlterFilter: true },
    { id: 'Q021-T061-RELATION-A', prompt: 'Dame las aplicaciones de la compañía HINEBA Soluciones H y N', expectedEntityType: 'APPLICATION', expectedIntent: 'COMPANY_APPLICATION', expectedDirection: 'COMPANY_TO_APPLICATION' },
    { id: 'Q021-T061-RELATION-B', prompt: 'Dame las compañías de la aplicación SPEC006CHAT68QA_APP_A', expectedEntityType: 'COMPANY', expectedDirection: 'APPLICATION_TO_COMPANY' },
    { id: 'Q021-T061-FOLLOW-UP', prompt: 'aplicaciones', follows: 'Q021-T061-RELATION-A', sameContextualCatalogRequired: true },
  ],
  privacy: { storedFields: ['status', 'intent', 'presentationKind', 'resultCount', 'ephemeralHmac', 'entityTypes', 'booleanMarkers', 'agentCalls'], forbidden: ['rawResponse', 'displayLabels', 'rowIds', 'emails', 'phones', 'tokens', 'secrets', 'personalRows'] },
};

await writeFile(outPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
process.stdout.write(`WROTE ${path.basename(outPath)} patternCases=${cases.length} t061AppPhrases=${applicationPhrases.length} t061OtherEntities=${otherEntityPhrases.length}\n`);
