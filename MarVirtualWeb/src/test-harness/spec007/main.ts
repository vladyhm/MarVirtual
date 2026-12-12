/** SPEC007: ejecutor UI sintético. Solo fileReplacement spec007-harness; sin API/SQL/SECRET. */
import { provideHttpClient, HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, Injectable, OnInit, signal, ViewChild } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterLink, RouterOutlet } from '@angular/router';
import { AuthSessionService } from '../../app/core/auth/auth-session.service';
import { AccessAdminPage } from '../../app/features/access-admin/pages/access-admin-page';
import { AccessAdminChatService } from '../../app/features/access-admin/services/access-admin-chat.service';
import { RagChatRequest, RagChatResponse } from '../../app/features/access-admin/models/access-admin-chat.models';
import { CompanyRegistrationActionRequest, CompanyRegistrationSnapshot, CompanyRegistrationViewRequest } from '../../app/features/access-admin/models/company-registration.models';

const conversationId = '00000000-0000-4000-8000-000000000701';
const operationId = '00000000-0000-4000-8000-000000000703';
const scenario = new URL(location.href).searchParams.get('scenario') ?? 'capturing';
const counts = signal({ history: 0, open: 0, send: 0, clearContext: 0, view: 0, status: 0, confirm: 0, reject: 0, writes: 0 });
const count = (name: keyof ReturnType<typeof counts>) => counts.update(c => ({ ...c, [name]: c[name] + 1 }));
const confirmationPending = signal(false);
let releaseSyntheticConfirmation: (() => void) | null = null;
let current: CompanyRegistrationSnapshot = emptyView();
function emptyView(): CompanyRegistrationSnapshot {
  return { version: 1, conversationId, viewId: crypto.randomUUID(), operationId: null, revision: null,
    state: null, code: null, name: null, expiresAtUtc: null, errors: [], canConfirm: false,
    canReject: false, replayed: false, message: '' };
}
function readyFlags(): void {
  current.state = current.errors.length === 0 && current.code && current.name ? 'READY' : 'CAPTURING';
  current.canConfirm = current.state === 'READY'; current.canReject = true;
  current.message = current.state === 'READY' ? 'Revisa el resumen de compañía sintética.' : 'Indica código y nombre de la compañía sintética.';
}
function response(): RagChatResponse {
  return { conversationId, answer: current.message, intent: 'COMPANY_REGISTRATION', users: [], candidates: [],
    clarificationRequired: current.state === 'CAPTURING', presentation: { kind: 'company_registration',
      heading: current.message, companyRegistration: structuredClone(current) } };
}
const controls = { getSnapshot: () => ({ requests: { ...counts() }, role: 'synthetic', scenario }) };
// Compatibility with existing T014 observer. All business calls remain injected mocks.
Object.assign(window, { __SPEC006_HARNESS__: controls, __SPEC007_HARNESS__: controls });

@Injectable()
class SyntheticChat {
  async listConversations() {
    count('history');
    return [{ conversationId, title: 'SPEC007 historial sintético', updatedAt: '2026-12-07T12:00:00Z' }];
  }
  async openConversation() {
    count('open');
    return { conversation: { conversationId, title: 'SPEC007 historial sintético', updatedAt: '2026-12-07T12:00:00Z' },
      messages: current.operationId ? [{ role: 'assistant', content: current.message, intent: 'COMPANY_REGISTRATION',
        createdAt: '2026-12-07T12:00:00Z', presentation: response().presentation }] : [] };
  }
  async sendMessage(request: RagChatRequest): Promise<RagChatResponse> {
    count('send');
    if (!request.companyRegistration) {
      return { conversationId, answer: 'Aplicación sintética HINEBA', intent: 'SPEC007_UI_REFERENCE', users: [], candidates: [],
        clarificationRequired: false, presentation: { kind: 'results', heading: 'Aplicación sintética HINEBA',
          selectionVersion: 1, selectableContent: { heading: [{ text: 'HINEBA', entity: {
            entityType: 'APPLICATION', entityId: '00000000-0000-4000-8000-000000000710', displayLabel: 'HINEBA', insertionText: 'HINEBA',
          } }] } } };
    }
    if (request.question === 'Dar de alta una compañía') {
      current = { ...current, operationId, revision: 1, code: null, name: null,
        expiresAtUtc: new Date(Date.now() + 900_000).toISOString(), errors: [] };
      if (['ready', 'confirm-pending', 'session-denied'].includes(scenario)) { current.code = 'QA007'; current.name = 'Compañía sintética de QA'; }
      readyFlags();
      return response();
    }
    current.revision = (current.revision ?? 0) + 1;
    current.errors = [];
    // Grammar deliberately limited to explicit synthetic UI fixtures. Not SQL acceptance evidence.
    for (const field of ['code', 'name'] as const) {
      const label = field === 'code' ? 'c[oó]digo' : 'nombre';
      const match = new RegExp(`(?:^|\\|)\\s*${label}\\s*:\\s*([^|]*)`, 'iu').exec(request.question);
      if (!match) continue;
      const value = match[1].trim();
      const error = !value ? 'FIELD_REQUIRED' : value.length > (field === 'code' ? 50 : 100) ? 'FIELD_TOO_LONG'
        : value === 'DUPLICADO' ? field === 'code' ? 'CODE_EXISTS' : 'NAME_EXISTS' : null;
      current[field] = error ? null : value;
      if (error) current.errors.push({ field, code: error, message: `${field === 'code' ? 'Código' : 'Nombre'} sintético: ${error}.` });
    }
    readyFlags(); return response();
  }
  async openCompanyRegistrationView(_request: CompanyRegistrationViewRequest) {
    count('view'); current = emptyView(); return structuredClone(current);
  }
  async companyRegistrationStatus() { count('status'); return structuredClone(current); }
  async confirmCompanyRegistration(request: CompanyRegistrationActionRequest) {
    count('confirm');
    if (scenario === 'session-denied') throw new HttpErrorResponse({ status: 401,
      error: { code: 'INVALID_SESSION', message: 'La sesión de prueba ha vencido. No se confirmó el alta.' } });
    if (scenario === 'save-error') throw new HttpErrorResponse({ status: 503, error: { code: 'PERSISTENCE_UNAVAILABLE' } });
    if (current.state === 'COMMITTED') return { ...structuredClone(current), replayed: true };
    if (request.revision !== current.revision || request.operationId !== current.operationId) {
      throw new HttpErrorResponse({ status: 409, error: { code: 'SUMMARY_STALE', message: 'Resumen sintético anterior.' } });
    }
    if (scenario === 'confirm-pending') {
      confirmationPending.set(true);
      await new Promise<void>(resolve => { releaseSyntheticConfirmation = resolve; });
      releaseSyntheticConfirmation = null;
      confirmationPending.set(false);
    }
    count('writes'); current = { ...current, state: 'COMMITTED', canConfirm: false, canReject: false, message: '' };
    if (scenario === 'lost-response') throw new HttpErrorResponse({ status: 0 });
    return structuredClone(current);
  }
  async rejectCompanyRegistration() {
    count('reject');
    if (current.state !== 'COMMITTED') current = { ...current, state: 'CANCELLED', canConfirm: false, canReject: false, message: '' };
    return structuredClone(current);
  }
  async clearContext() { count('clearContext'); }
}

@Component({
  selector: 'app-spec007-preclinic-reference', standalone: true,
  // Original template, no cloned markup or alternative component.
  templateUrl: '../../../../Plantilla/angular/src/app/features/pages/ui-interface/base-ui/buttons/buttons.component.html',
  styleUrl: '../../app/features/access-admin/components/company-registration-summary/company-registration-summary.component.scss',
})
class OriginalPreclinicButtons {}

@Component({ selector: 'app-spec007-preclinic-controls', standalone: true,
  imports: [OriginalPreclinicButtons], template: `
  <section aria-label="Preparación de estados originales PreClinic">
    <label for="spec007-original-disabled">
      <input id="spec007-original-disabled" type="checkbox"
        (change)="setDisabled($any($event.target).checked)" />
      Deshabilitar referencia original (estado nativo directo)
    </label>
    <output id="spec007-original-state" aria-live="polite">{{ disableOriginal() ? 'disabled' : 'enabled' }}</output>
    <fieldset id="spec007-original-fieldset" aria-label="Botones originales PreClinic">
      <app-spec007-preclinic-reference />
    </fieldset>
  </section>` })
class OriginalPreclinicControls implements AfterViewInit {
  readonly disableOriginal = signal(false);
  @ViewChild(OriginalPreclinicButtons, { read: ElementRef }) private original!: ElementRef<HTMLElement>;
  private readonly initialDisabled = new Map<HTMLButtonElement, boolean>();

  ngAfterViewInit(): void {
    this.original.nativeElement.querySelectorAll('button').forEach(button => {
      this.initialDisabled.set(button, button.disabled);
    });
  }

  setDisabled(value: boolean): void {
    this.disableOriginal.set(value);
    for (const [button, initial] of this.initialDisabled) button.disabled = value || initial;
  }
}

@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink], template: `
  <aside class="p-2 bg-white border-bottom" aria-label="Ejecutor sintético SPEC007">
    <strong>SPEC007 UI sintética — sin API, SQL, SECRET ni login real</strong>
    <nav><a routerLink="/administracion-accesos">Faro sintético</a> · <a routerLink="/preclinic-original">PreClinic original</a></nav>
    <output id="spec007-counters" aria-label="Contadores sintéticos">{{ counters() }}</output>
    @if (pendingScenario) {
      <p>Confirmación sintética: <output id="spec007-pending-state">{{ pending() ? 'pending' : 'idle' }}</output></p>
      <button id="spec007-release-confirmation" type="button" [disabled]="!pending()"
        (click)="finishSyntheticConfirmation()">Resolver confirmación sintética pendiente</button>
    }
    <details aria-label="Fuente Inter">
      <summary>Fuente Inter: {{ interObservation()['status'] }}</summary>
      <output id="spec007-font-status" class="d-block text-break" aria-label="Observación de fuente Inter">{{ interObservationText() }}</output>
    </details>
  </aside><router-outlet />` })
class HarnessRoot implements OnInit {
  counters = () => JSON.stringify(counts());
  readonly pendingScenario = scenario === 'confirm-pending';
  readonly pending = confirmationPending;
  finishSyntheticConfirmation(): void { releaseSyntheticConfirmation?.(); }
  readonly interObservation = signal<Record<string, unknown>>({
    status: 'pending', sample: 'Compañía NORTE', readyResolved: false,
    requestedDescriptors: ['400 14px Inter', '500 14px Inter', '600 14px Inter'],
    totalLoadedFaces: 0, probes: [],
  });
  interObservationText = () => JSON.stringify(this.interObservation());

  ngOnInit(): void { void this.observeInter(); }

  private async observeInter(): Promise<void> {
    const descriptors = ['400 14px Inter', '500 14px Inter', '600 14px Inter'];
    const sample = 'Compañía NORTE';
    if (!document.fonts || typeof document.fonts.load !== 'function') {
      this.interObservation.set({ status: 'unavailable', reason: 'FONT_API_UNAVAILABLE', sample,
        readyResolved: false, totalLoadedFaces: 0, probes: [] });
      return;
    }
    try {
      await document.fonts.ready;
      const probes = await Promise.all(descriptors.map(async descriptor => {
        const loaded = await document.fonts.load(descriptor, sample);
        return { descriptor, facesLoaded: loaded.length, check: document.fonts.check(descriptor, sample),
          faces: loaded.map(face => ({ family: face.family, weight: face.weight, style: face.style,
            status: face.status, unicodeRange: face.unicodeRange })) };
      }));
      await document.fonts.ready;
      const interFaces: Array<{ family: string; weight: string; style: string; status: string }> = [];
      document.fonts.forEach(face => {
        if (face.family.replace(/["']/g, '').toLocaleLowerCase() === 'inter') {
          interFaces.push({ family: face.family, weight: face.weight, style: face.style, status: face.status });
        }
      });
      const verified = probes.every(probe => probe.facesLoaded > 0 && probe.check &&
        probe.faces.every(face => face.status === 'loaded' && face.family.replace(/["']/g, '').toLocaleLowerCase() === 'inter'));
      this.interObservation.set({ status: verified ? 'ready' : 'incomplete', sample,
        readyResolved: true, fontFaceSetStatus: document.fonts.status, requestedDescriptors: descriptors,
        totalLoadedFaces: probes.reduce((sum, probe) => sum + probe.facesLoaded, 0),
        loadedInterFacesInSet: interFaces.filter(face => face.status === 'loaded').length, interFaces, probes });
    } catch {
      this.interObservation.set({ status: 'error', reason: 'FONT_LOAD_FAILED', sample,
        readyResolved: false, requestedDescriptors: descriptors, totalLoadedFaces: 0, probes: [] });
    }
  }
}

bootstrapApplication(HarnessRoot, { providers: [provideHttpClient(),
  provideRouter([{ path: 'administracion-accesos', component: AccessAdminPage },
    { path: 'preclinic-original', component: OriginalPreclinicControls }, { path: '**', redirectTo: 'administracion-accesos' }]),
  { provide: AuthSessionService, useValue: { logout: async () => undefined, clearLocalSession: () => undefined } },
  { provide: AccessAdminChatService, useClass: SyntheticChat },
] }).catch(() => console.error('SPEC007_SYNTHETIC_HARNESS_BOOTSTRAP_FAILED'));
