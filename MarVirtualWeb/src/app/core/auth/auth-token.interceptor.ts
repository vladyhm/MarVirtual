import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthSessionService } from './auth-session.service';

export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const accessToken = inject(AuthSessionService).accessToken();
  const requestPath = request.url.toLowerCase();
  const isAuthenticatedApiRequest =
    requestPath.includes('/api/auth/') || requestPath.includes('/api/rag-marvirtual/');
  if (!accessToken || !isAuthenticatedApiRequest) return next(request);

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${accessToken}` },
    }),
  );
};
