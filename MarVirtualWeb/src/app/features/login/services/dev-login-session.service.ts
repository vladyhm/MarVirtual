import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { FaroSessionResponse } from '../../../core/auth/auth-session.service';
import { environment } from '../../../core/config/environment';

@Injectable({ providedIn: 'root' })
export class DevLoginSessionService {
  private readonly loginUrl = `${environment.apiBaseUrl}/auth/login`;

  constructor(private readonly http: HttpClient) {}

  async login(userName: string, password: string): Promise<FaroSessionResponse> {
    return firstValueFrom(
      this.http.post<FaroSessionResponse>(this.loginUrl, {
        userName: userName.trim(),
        password,
        applicationCode: 'ELFARO',
      }),
    );
  }
}
