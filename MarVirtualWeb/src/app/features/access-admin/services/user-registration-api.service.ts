import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { UserRegistrationApplication, UserRegistrationField, UserRegistrationRole, UserRegistrationSnapshot, userRegistrationApplications, userRegistrationRoles, userRegistrationSnapshot } from '../models/user-registration.models';

@Injectable({ providedIn: 'root' })
export class UserRegistrationApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual/user-registration/v1`;
  private readonly catalogBase = `${environment.apiBaseUrl}/RAG-MarVirtual`;
  constructor(private readonly http: HttpClient) {}

  open(creationRequestId: string): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/open`, { creationRequestId }));
  }
  view(state: UserRegistrationSnapshot): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/view`, this.action(state)));
  }
  capture(state: UserRegistrationSnapshot, field: UserRegistrationField, value: string): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/capture`, { ...this.action(state), revision: state.revision, field, value }));
  }
  roles(applicationId: string): Promise<readonly UserRegistrationRole[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/roles`, { applicationId }).pipe(map((value) => {
      const items = userRegistrationRoles(value);
      if (!items) throw new Error('USER_REGISTRATION_ROLES_RESPONSE_INVALID');
      return items;
    })));
  }
  confirm(state: UserRegistrationSnapshot, password: string | null): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/confirm`, { ...this.action(state), revision: state.revision, password }));
  }
  status(operationId: string): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/status`, { operationId }));
  }
  cancel(state: UserRegistrationSnapshot): Promise<UserRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/cancel`, this.action(state)));
  }
  searchApplications(query: string): Promise<readonly UserRegistrationApplication[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.catalogBase}/application-selector/v1/search`, { query }).pipe(map((value) => {
      const items = userRegistrationApplications(value);
      if (!items) throw new Error('USER_REGISTRATION_APPLICATIONS_RESPONSE_INVALID');
      return items;
    })));
  }

  private action(state: UserRegistrationSnapshot) {
    return { operationId: state.operationId, conversationId: state.conversationId, viewId: state.viewId, revision: state.revision };
  }
  private snapshot(request: Observable<unknown>): Promise<UserRegistrationSnapshot> {
    return firstValueFrom(request.pipe(map((value) => {
      const parsed = userRegistrationSnapshot(value);
      if (!parsed) throw new Error('USER_REGISTRATION_RESPONSE_INVALID');
      return parsed;
    })));
  }
}
