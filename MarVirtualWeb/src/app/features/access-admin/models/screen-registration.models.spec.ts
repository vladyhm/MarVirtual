import { describe, expect, it } from 'vitest';
import { screenApplicationOptions, screenRegistrationSnapshot } from './screen-registration.models';

describe('Screen registration GUID parsing', () => {
  const sqlUniqueIdentifier = '00000000-0000-0000-0000-000000000004';

  it('accepts a canonical .NET/SQL GUID without imposing RFC UUID version or variant bits', () => {
    expect(screenApplicationOptions({ items: [
      { applicationId: sqlUniqueIdentifier, name: 'HINEBA', code: 'HINEBA' },
    ] })).toEqual([{ applicationId: sqlUniqueIdentifier, name: 'HINEBA', code: 'HINEBA' }]);

    expect(screenRegistrationSnapshot({
      version: 1,
      conversationId: '00000000-0000-4000-8000-000000000001',
      viewId: '00000000-0000-4000-8000-000000000002',
      operationId: '00000000-0000-4000-8000-000000000003',
      revision: 1,
      status: 'PENDING',
      currentStep: 'APPLICATION',
      targetApplicationId: sqlUniqueIdentifier,
      code: null,
      route: null,
      title: null,
      sortOrder: null,
      resultScreenId: null,
      canConfirm: false,
      message: '¿Cuál es el código de la pantalla?',
    })?.targetApplicationId).toBe(sqlUniqueIdentifier);
  });

  it('still rejects malformed identifiers', () => {
    expect(screenApplicationOptions({ items: [
      { applicationId: 'not-a-guid', name: 'HINEBA', code: 'HINEBA' },
    ] })).toBeNull();
  });
});
