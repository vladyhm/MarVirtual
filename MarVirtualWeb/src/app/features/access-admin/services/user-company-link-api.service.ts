import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { CompanyLinkField, companyLinkOptions, companyLinkSnapshot } from '../models/user-company-link.models';

@Injectable({ providedIn: 'root' })
export class UserCompanyLinkApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual/user-company-application-link/v1`;
  constructor(private readonly http: HttpClient) {}
  search(field: CompanyLinkField, query: string, generalCompanyId?: string, applicationId?: string) {
    const route = field === 'COMPANY' ? 'companies' : field === 'APPLICATION' ? 'applications' : 'users';
    return firstValueFrom(this.http.post<unknown>(`${this.base}/${route}/search`, { query, generalCompanyId, applicationId }).pipe(map(companyLinkOptions)));
  }
  status(ids: { generalCompanyId: string; applicationId: string; userId: string }) {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/status`, ids).pipe(map(companyLinkSnapshot)));
  }
  save(ids: { generalCompanyId: string; applicationId: string; userId: string }) {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/save`, ids).pipe(map(companyLinkSnapshot)));
  }
}
