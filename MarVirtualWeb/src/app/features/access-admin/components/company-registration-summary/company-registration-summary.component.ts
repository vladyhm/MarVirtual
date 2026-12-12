import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CompanyRegistrationActionRequest, CompanyRegistrationSnapshot } from '../../models/company-registration.models';

/** Presentation only: action capabilities arrive from the typed server state. */
@Component({
  selector: 'app-company-registration-summary',
  standalone: true,
  templateUrl: './company-registration-summary.component.html',
  styleUrl: './company-registration-summary.component.scss',
  host: {
    '[attr.data-company-conversation-id]': 'summary && summary.conversationId',
    '[attr.data-company-view-id]': 'summary && summary.viewId',
    '[attr.data-company-operation-id]': 'summary && summary.operationId',
    '[attr.data-company-revision]': 'summary && summary.revision',
    '[attr.data-company-state]': 'summary && summary.state',
  },
})
export class CompanyRegistrationSummaryComponent {
  @Input({ required: true }) summary!: CompanyRegistrationSnapshot;
  @Input() busy = false;
  @Input() canConfirm = false;
  @Input() canCancel = false;
  @Input() expired = false;
  @Output() accept = new EventEmitter<CompanyRegistrationActionRequest>();
  @Output() cancel = new EventEmitter<void>();

  requestAccept(): void {
    const rendered = this.summary;
    if (this.busy || !rendered.operationId || rendered.revision === null || !this.canConfirm) return;
    this.accept.emit({ conversationId: rendered.conversationId, viewId: rendered.viewId,
      operationId: rendered.operationId, revision: rendered.revision });
  }

  requestCancel(): void {
    if (this.busy || !this.canCancel || !this.summary.isCurrent) return;
    this.cancel.emit();
  }
}
