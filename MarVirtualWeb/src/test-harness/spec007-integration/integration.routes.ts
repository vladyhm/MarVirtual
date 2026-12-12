import { provideHttpClient, withInterceptors, withRequestsMadeViaParent } from '@angular/common/http';
import { CanActivateFn, Routes } from '@angular/router';
import { environment } from '../../app/core/config/environment';
import { AccessAdminChatService } from '../../app/features/access-admin/services/access-admin-chat.service';
import { IntegrationProbe } from './integration-probe';
import { integrationInterceptor } from './integration.interceptor';

export function integrationEnvironmentAllowed(production: boolean, hostname: string): boolean {
  return !production && ['localhost', '127.0.0.1'].includes(hostname);
}
export const integrationDevGuard: CanActivateFn = () => integrationEnvironmentAllowed(environment.production, location.hostname);
export const INTEGRATION_PROVIDERS = [
  IntegrationProbe,
  AccessAdminChatService,
  provideHttpClient(withInterceptors([integrationInterceptor]), withRequestsMadeViaParent()),
];
export const INTEGRATION_ROUTES: Routes = [{
  path: '', canActivate: [integrationDevGuard], providers: INTEGRATION_PROVIDERS,
  loadComponent: () => import('./integration-page').then(module => module.IntegrationPage),
}];
