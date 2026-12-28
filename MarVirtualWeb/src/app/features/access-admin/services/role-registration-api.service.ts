import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { RoleApplicationOption, RoleRegistrationField, RoleRegistrationSnapshot, roleApplicationOptions, roleRegistrationSnapshot } from '../models/role-registration.models';

@Injectable({ providedIn: 'root' })
export class RoleRegistrationApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual`;
  private readonly roleBase = `${this.base}/role-registration/v1`;
  constructor(private readonly http: HttpClient) {}

  open(creationRequestId: string): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/open`, { creationRequestId }));
  }
  view(state: RoleRegistrationSnapshot): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/view`, { conversationId: state.conversationId, viewId: state.viewId, operationId: state.operationId }));
  }
  capture(state: RoleRegistrationSnapshot, field: RoleRegistrationField, value: string | null): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/capture`, { conversationId: state.conversationId, viewId: state.viewId, operationId: state.operationId, revision: state.revision, field, value }));
  }
  confirm(state: RoleRegistrationSnapshot): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/confirm`, { conversationId: state.conversationId, viewId: state.viewId, operationId: state.operationId, revision: state.revision }));
  }
  status(operationId: string): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/status`, { operationId }));
  }
  cancel(state: RoleRegistrationSnapshot): Promise<RoleRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.roleBase}/cancel`, { conversationId: state.conversationId, viewId: state.viewId, operationId: state.operationId }));
  }
  searchApplications(query: string): Promise<readonly RoleApplicationOption[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/application-selector/v1/search`, { query }).pipe(map((value) => {
      const items = roleApplicationOptions(value);
      if (!items) throw new Error('ROLE_APPLICATION_SELECTOR_RESPONSE_INVALID');
      return items;
    })));
  }
  private snapshot(request: Observable<unknown>): Promise<RoleRegistrationSnapshot> {
    return firstValueFrom(request.pipe(map((value) => {
      const parsed = roleRegistrationSnapshot(value);
      if (!parsed) throw new Error('ROLE_REGISTRATION_RESPONSE_INVALID');
      return parsed;
    })));
  }
}
