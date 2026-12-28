import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { companyApplicationLinkEntities, companyApplicationLinkSnapshot, CompanyApplicationLinkEntity, CompanyApplicationLinkSnapshot } from '../models/company-application-link.models';

@Injectable({ providedIn: 'root' })
export class CompanyApplicationLinkApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual/company-application-link/v1`;
  constructor(private readonly http: HttpClient) {}

  searchCompanies(query: string): Promise<readonly CompanyApplicationLinkEntity[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/companies/search`, { query }).pipe(map((value) => {
      const items = companyApplicationLinkEntities(value, 'companyId');
      if (!items) throw new Error('COMPANY_LINK_COMPANY_SEARCH_RESPONSE_INVALID');
      return items;
    })));
  }

  searchApplications(query: string): Promise<readonly CompanyApplicationLinkEntity[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/applications/search`, { query }).pipe(map((value) => {
      const items = companyApplicationLinkEntities(value, 'applicationId');
      if (!items) throw new Error('COMPANY_LINK_APPLICATION_SEARCH_RESPONSE_INVALID');
      return items;
    })));
  }

  status(companyId: string, applicationId: string): Promise<CompanyApplicationLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/status`, { companyId, applicationId }));
  }

  save(companyId: string, applicationId: string): Promise<CompanyApplicationLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/save`, { companyId, applicationId }));
  }

  private snapshot(request: import('rxjs').Observable<unknown>): Promise<CompanyApplicationLinkSnapshot> {
    return firstValueFrom(request.pipe(map((value) => {
      const parsed = companyApplicationLinkSnapshot(value);
      if (!parsed) throw new Error('COMPANY_LINK_RESPONSE_INVALID');
      return parsed;
    })));
  }
}
