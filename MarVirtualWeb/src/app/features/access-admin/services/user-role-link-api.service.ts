import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../core/config/environment';
import { UserRoleLinkRole, UserRoleLinkSnapshot, UserRoleLinkUser, userRoleLinkRoles, userRoleLinkSnapshot, userRoleLinkUsers } from '../models/user-role-link.models';

@Injectable({ providedIn: 'root' })
export class UserRoleLinkApiService {
  private readonly base = `${environment.apiBaseUrl}/RAG-MarVirtual/user-role-link/v1`;
  constructor(private readonly http: HttpClient) {}

  searchUsers(query: string): Promise<readonly UserRoleLinkUser[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/users/search`, { query }).pipe(map((value) => {
      const result = userRoleLinkUsers(value);
      if (!result) throw new Error('USER_ROLE_USER_SEARCH_RESPONSE_INVALID');
      return result;
    })));
  }

  userById(userId: string): Promise<readonly UserRoleLinkUser[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/users/search`, { userId }).pipe(map((value) => {
      const result = userRoleLinkUsers(value);
      if (!result) throw new Error('USER_ROLE_USER_SEARCH_RESPONSE_INVALID');
      return result;
    })));
  }

  searchRoles(query: string): Promise<readonly UserRoleLinkRole[]> {
    return this.searchRolesRequest({ query });
  }

  roleById(roleId: number): Promise<readonly UserRoleLinkRole[]> {
    return this.searchRolesRequest({ roleId });
  }

  private searchRolesRequest(body: Readonly<{ query?: string; roleId?: number }>): Promise<readonly UserRoleLinkRole[]> {
    return firstValueFrom(this.http.post<unknown>(`${this.base}/roles/search`, body).pipe(map((value) => {
      const result = userRoleLinkRoles(value);
      if (!result) throw new Error('USER_ROLE_ROLE_SEARCH_RESPONSE_INVALID');
      return result;
    })));
  }

  status(userId: string, roleId: number): Promise<UserRoleLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/status`, { userId, roleId }));
  }

  save(userId: string, roleId: number): Promise<UserRoleLinkSnapshot> {
    return this.snapshot(this.http.post<unknown>(`${this.base}/save`, { userId, roleId }));
  }

  private snapshot(request: import('rxjs').Observable<unknown>): Promise<UserRoleLinkSnapshot> {
    return firstValueFrom(request.pipe(map((value) => {
      const result = userRoleLinkSnapshot(value);
      if (!result) throw new Error('USER_ROLE_LINK_RESPONSE_INVALID');
      return result;
    })));
  }
}
