import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, mergeMap, of, throwError } from 'rxjs';
import { IntegrationProbe, isFreshOwnCommit, observedRoute } from './integration-probe';

/** DEV route scope only. No HTTP client, retries, request mutation, credentials or body storage. */
export const integrationInterceptor: HttpInterceptorFn = (request, next) => {
  const route = observedRoute(request.method, request.url, location.origin);
  if (!route) return next(request);
  const probe = inject(IntegrationProbe);
  const ticket = probe.claim(route);
  const sequence = probe.begin(route, request.body, ticket !== null);
  let dropped = false;
  return next(request).pipe(mergeMap(event => {
    if (!(event instanceof HttpResponse)) return of(event);
    dropped = route === 'confirm' && probe.canDrop(ticket) && event.status === 200 && isFreshOwnCommit(request.body, event.body);
    probe.received(sequence, event.status, event.body, event.headers.get('X-Faro-Agent-Calls'), dropped);
    probe.finish(ticket, dropped);
    return dropped
      ? throwError(() => new HttpErrorResponse({ status: 0, statusText: 'SPEC007_QA_RESPONSE_LOST' }))
      : of(event);
  }), catchError((error: unknown) => {
    if (!dropped) {
      probe.failed(sequence, error instanceof HttpErrorResponse ? error.status : 0);
      probe.finish(ticket, false);
    }
    return throwError(() => error);
  }));
};
