import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { takeUntil, throwError } from 'rxjs';
import { DevLoginSessionService, DevLoginStageError } from './dev-login-session.service';

// DEV config only. It adds no requests, retries, headers or authorization decisions.
export const devLoginDeadlineInterceptor: HttpInterceptorFn = (request, next) => {
  const flow = inject(DevLoginSessionService);
  // A cancelled navigation can leave an async guard continuation. Do not let
  // that closed attempt start another verification request after its deadline.
  if (flow.blocksClosedVerification(request.method, request.url))
    return throwError(() => new DevLoginStageError('verify-access', 'failed'));
  const cancellation = flow.cancellationFor(request.method, request.url);
  return cancellation ? next(request).pipe(takeUntil(cancellation)) : next(request);
};
