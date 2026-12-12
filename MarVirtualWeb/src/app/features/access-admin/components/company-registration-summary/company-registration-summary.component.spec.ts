import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CompanyRegistrationSnapshot } from '../../models/company-registration.models';
import { CompanyRegistrationSummaryComponent } from './company-registration-summary.component';

const synthetic: CompanyRegistrationSnapshot = {
  version: 1, conversationId: '00000000-0000-4000-8000-000000000001',
  viewId: '00000000-0000-4000-8000-000000000002', operationId: '00000000-0000-4000-8000-000000000003',
  revision: 2, state: 'READY', code: 'QA007', name: 'Compañía sintética',
  expiresAtUtc: '2099-01-01T00:00:00Z', errors: [], canConfirm: true, canReject: true,
  replayed: false, isCurrent: true, message: 'Resumen sintético.',
};

describe('SPEC007 metadatos DOM públicos del resumen', () => {
  it('presenta errores del resumen con el original PreClinic Link Color Danger', () => {
    const fixture = TestBed.createComponent(CompanyRegistrationSummaryComponent);
    fixture.componentRef.setInput('summary', {
      ...synthetic,
      state: 'CAPTURING',
      canConfirm: false,
      canReject: false,
      errors: [{ field: 'name', code: 'INVALID_NAME', message: 'Corrige el nombre sintético.' }],
    });
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const danger = host.querySelector('.alert.alert-danger[role="alert"]');
    expect(danger?.textContent).toContain('Corrige el nombre sintético.');
    expect(danger?.classList.contains('text-danger')).toBe(false);
    expect(host.querySelector('p.text-danger')).toBeNull();
    fixture.destroy();
  });

  it('correlaciona exactamente conversación, vista, operación, revisión y estado renderizados', () => {
    const fixture = TestBed.createComponent(CompanyRegistrationSummaryComponent);
    fixture.componentRef.setInput('summary', synthetic); fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.getAttribute('data-company-conversation-id')).toBe(synthetic.conversationId);
    expect(host.getAttribute('data-company-view-id')).toBe(synthetic.viewId);
    expect(host.getAttribute('data-company-operation-id')).toBe(synthetic.operationId);
    expect(host.getAttribute('data-company-revision')).toBe('2');
    expect(host.getAttribute('data-company-state')).toBe('READY');
    expect(host.textContent).toContain('Compañía sintética');
    expect(host.textContent).not.toContain(synthetic.operationId);
  });

  it('actualiza metadatos cuando cambia el resumen y no añade actor, nonce, CompanyId o secreto', () => {
    const fixture = TestBed.createComponent(CompanyRegistrationSummaryComponent);
    fixture.componentRef.setInput('summary', synthetic); fixture.detectChanges();
    fixture.componentRef.setInput('summary', { ...synthetic, revision: 3, state: 'CAPTURING', canConfirm: false });
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.getAttribute('data-company-revision')).toBe('3');
    expect(host.getAttribute('data-company-state')).toBe('CAPTURING');
    expect(host.getAttributeNames().filter(name => name.startsWith('data-company-')).sort()).toEqual([
      'data-company-conversation-id', 'data-company-operation-id', 'data-company-revision',
      'data-company-state', 'data-company-view-id',
    ]);
    expect(host.querySelector('button')).toBeNull();
  });
});
