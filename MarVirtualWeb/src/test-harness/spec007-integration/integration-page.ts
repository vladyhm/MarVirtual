import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { AccessAdminPage } from '../../app/features/access-admin/pages/access-admin-page';
import { IntegrationProbe } from './integration-probe';

@Component({ selector: 'app-spec007-integration', standalone: true, imports: [AccessAdminPage], template: `
  <aside id="spec007-integration-controls" aria-label="SPEC007 DEV integración" data-spec007-integration="SPEC007_DEV_INTEGRATION">
    <h2>SPEC007 · Pruebas DEV con API real</h2>
    <p>Solo esta ruta observa respuestas saneadas. Los filtros mostrados son solicitados; efectivos: NO_DISPONIBLE.</p>
    <button type="button" id="spec007-arm-loss" [disabled]="probe.faultState() === 'CLAIMED'"
      (click)="probe.arm()">Armar pérdida de una confirmación COMMITTED nueva</button>
    <button type="button" id="spec007-disarm-loss" (click)="probe.disarm()">Desarmar pérdida</button>
    <button type="button" id="spec007-clear-trace" [disabled]="probe.faultState() === 'CLAIMED'"
      (click)="probe.clearTrace()">Limpiar solo traza</button>
    <p>Pérdida: <output id="spec007-integration-fault-state" aria-live="polite">{{ probe.faultState() }}</output></p>
    <output id="spec007-integration-trace" aria-label="Respuestas propias saneadas">{{ probe.serialized() }}</output>
  </aside>
  <app-access-admin-page />` })
export class IntegrationPage implements OnInit, OnDestroy {
  readonly probe = inject(IntegrationProbe);
  ngOnInit(): void { this.probe.reset(); }
  ngOnDestroy(): void { this.probe.reset(); }
}
