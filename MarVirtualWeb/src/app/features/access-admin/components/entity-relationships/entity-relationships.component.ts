import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  ClipboardEntityReference,
  ClipboardEntityType,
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

  readonly entities: readonly AccessEntityCard[] = [
    { title: 'Compañías', detail: 'Alta desde el chat', icon: 'ti-building', tone: 'neutral', entityType: 'COMPANY' },
    { title: 'Aplicaciones', detail: '5 registradas', icon: 'ti-apps', tone: 'blue', entityType: 'APPLICATION' },
    { title: 'Pantallas', detail: '18 activas', icon: 'ti-device-desktop', tone: 'neutral', entityType: 'SCREEN' },
    { title: 'Roles', detail: '13 definidos', icon: 'ti-license', tone: 'neutral', entityType: 'ROLE' },
    { title: 'Usuarios', detail: '93 globales', icon: 'ti-users-group', tone: 'green', entityType: 'USER' },
    { title: 'Dispositivos', detail: 'TURNNO (prep.)', icon: 'ti-devices', tone: 'amber', entityType: 'DEVICE' },
  ];
}
