import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  ClipboardEntityReference,
  ClipboardEntityType,
  RagCatalogSummary,
} from '../../models/access-admin-chat.models';

interface AccessEntityCard {
  readonly title: string;
  readonly detail: string;
  readonly icon: string;
  readonly tone: 'neutral' | 'blue' | 'green' | 'amber';
  readonly entityType: ClipboardEntityType;
}

export type ClipboardSelections = Readonly<Record<ClipboardEntityType, ClipboardEntityReference | null>>;

@Component({
  selector: 'app-entity-relationships',
  standalone: true,
  templateUrl: './entity-relationships.component.html',
  styleUrl: './entity-relationships.component.scss',
})
export class EntityRelationshipsComponent {
  @Input() summary: RagCatalogSummary | null = null;
  @Input() summaryLoading = true;
  @Input() companyApplicationLinkActive = false;
  @Input() roleScreenLinkActive = false;
  @Input() userRoleLinkActive = false;
  @Input() userCompanyLinkActive = false;
  @Input() selections: ClipboardSelections = {
    COMPANY: null,
    APPLICATION: null,
    SCREEN: null,
    ROLE: null,
    USER: null,
    DEVICE: null,
  };
  @Output() readonly insertSelection = new EventEmitter<ClipboardEntityReference>();
  @Output() readonly startCompanyRegistration = new EventEmitter<void>();
  @Output() readonly startApplicationRegistration = new EventEmitter<void>();
  @Output() readonly startScreenRegistration = new EventEmitter<void>();
  @Output() readonly startRoleRegistration = new EventEmitter<void>();
  @Output() readonly startUserRegistration = new EventEmitter<void>();
  @Output() readonly startCompanyApplicationLink = new EventEmitter<void>();
  @Output() readonly startRoleScreenLink = new EventEmitter<void>();
  @Output() readonly startUserRoleLink = new EventEmitter<void>();
  @Output() readonly startUserCompanyLink = new EventEmitter<void>();

  get entities(): readonly AccessEntityCard[] {
    const unavailable = this.summaryLoading ? 'Cargando…' : 'No disponible';
    return [
      { title: 'Compañías', detail: 'Alta desde el chat', icon: 'ti-building', tone: 'neutral', entityType: 'COMPANY' },
      { title: 'Aplicaciones', detail: this.summary ? `${this.summary.applications} registradas` : unavailable, icon: 'ti-apps', tone: 'blue', entityType: 'APPLICATION' },
      { title: 'Pantallas', detail: this.summary ? `${this.summary.screens} activas` : unavailable, icon: 'ti-device-desktop', tone: 'neutral', entityType: 'SCREEN' },
      { title: 'Roles', detail: this.summary ? `${this.summary.roles} definidos` : unavailable, icon: 'ti-license', tone: 'neutral', entityType: 'ROLE' },
      { title: 'Usuarios', detail: this.summary ? `${this.summary.users} globales` : unavailable, icon: 'ti-users-group', tone: 'green', entityType: 'USER' },
      { title: 'Dispositivos', detail: this.summary ? `${this.summary.devices} activos` : unavailable, icon: 'ti-devices', tone: 'amber', entityType: 'DEVICE' },
    ];
  }
}
