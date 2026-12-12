import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { environment } from '../../../core/config/environment';
import {
  ScreenApplicationOption,
  ScreenRegistrationField,
  ScreenRegistrationSnapshot,
  screenApplicationOptions,
  screenRegistrationSnapshot,
} from '../models/screen-registration.models';

@Injectable({ providedIn: 'root' })
export class ScreenRegistrationApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual`;
  private readonly screenBase = `${this.base}/screen-registration/v1`;

  constructor(private readonly http: HttpClient) {}

  open(creationRequestId: string): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/open`, { creationRequestId }));
  }

  view(conversationId: string, viewId: string, operationId: string): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/view`, { conversationId, viewId, operationId }));
  }

  capture(snapshot: ScreenRegistrationSnapshot, field: ScreenRegistrationField, value: string | null): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/capture`, {
      conversationId: snapshot.conversationId,
      viewId: snapshot.viewId,
      operationId: snapshot.operationId,
      revision: snapshot.revision,
      field,
      value,
    }));
  }

  confirm(snapshot: ScreenRegistrationSnapshot): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/confirm`, {
      conversationId: snapshot.conversationId,
      viewId: snapshot.viewId,
      operationId: snapshot.operationId,
      revision: snapshot.revision,
    }));
  }

  status(operationId: string): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/status`, { operationId }));
  }

  cancel(snapshot: ScreenRegistrationSnapshot): Promise<ScreenRegistrationSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.screenBase}/cancel`, {
      conversationId: snapshot.conversationId,
      viewId: snapshot.viewId,
      operationId: snapshot.operationId,
    }));
  }

  searchApplications(query: string): Promise<readonly ScreenApplicationOption[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/application-selector/v1/search`, { query }).pipe(map((value) => {
      const items = screenApplicationOptions(value);
      if (!items) throw new Error('APPLICATION_SELECTOR_RESPONSE_INVALID');
      return items;
    })));
  }

  private snapshot(request: Observable<unknown>): Promise<ScreenRegistrationSnapshot> {
    return firstValueFrom(request.pipe(map((value: unknown) => {
      const result = screenRegistrationSnapshot(value);
      if (!result) throw new Error('SCREEN_REGISTRATION_RESPONSE_INVALID');
      return result;
    })));
  }
}
