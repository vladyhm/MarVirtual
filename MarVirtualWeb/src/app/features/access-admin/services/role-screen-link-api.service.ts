import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { roleScreenLinkRoles, roleScreenLinkScreens, roleScreenLinkSnapshot, RoleScreenLinkRole, RoleScreenLinkScreen, RoleScreenLinkSnapshot } from '../models/role-screen-link.models';

@Injectable({ providedIn: 'root' })
export class RoleScreenLinkApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual/role-screen-link/v1`;
  constructor(private readonly http: HttpClient) {}

  searchRoles(query: string, screenId?: number): Promise<readonly RoleScreenLinkRole[]> {
    return this.searchRolesRequest({ query, ...(screenId ? { screenId } : {}) });
  }

  searchRoleById(roleId: number, screenId?: number): Promise<readonly RoleScreenLinkRole[]> {
    return this.searchRolesRequest({ roleId, ...(screenId ? { screenId } : {}) });
  }

  private searchRolesRequest(body: Readonly<{ query?: string; roleId?: number; screenId?: number }>): Promise<readonly RoleScreenLinkRole[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/roles/search`, body).pipe(map((value) => {
      const result = roleScreenLinkRoles(value);
      if (!result) throw new Error('ROLE_SCREEN_ROLE_SEARCH_RESPONSE_INVALID');
      return result;
    })));
  }

  searchScreens(query: string, roleId?: number): Promise<readonly RoleScreenLinkScreen[]> {
    return this.searchScreensRequest({ query, ...(roleId ? { roleId } : {}) });
  }

  searchScreenById(screenId: number, roleId?: number): Promise<readonly RoleScreenLinkScreen[]> {
    return this.searchScreensRequest({ screenId, ...(roleId ? { roleId } : {}) });
  }

  private searchScreensRequest(body: Readonly<{ query?: string; screenId?: number; roleId?: number }>): Promise<readonly RoleScreenLinkScreen[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/screens/search`, body).pipe(map((value) => {
      const result = roleScreenLinkScreens(value);
      if (!result) throw new Error('ROLE_SCREEN_SCREEN_SEARCH_RESPONSE_INVALID');
      return result;
    })));
  }

  status(roleId: number, screenId: number): Promise<RoleScreenLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/status`, { roleId, screenId }));
  }

  save(roleId: number, screenId: number): Promise<RoleScreenLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/save`, { roleId, screenId }));
  }

  private snapshot(request: import('rxjs').Observable<unknown>): Promise<RoleScreenLinkSnapshot> {
    return firstValueFrom(request.pipe(map((value) => {
      const parsed = roleScreenLinkSnapshot(value);
      if (!parsed) throw new Error('ROLE_SCREEN_LINK_RESPONSE_INVALID');
      return parsed;
    })));
  }
}
