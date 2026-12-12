import { Routes } from '@angular/router';
import { faroAccessGuard } from './core/guards/faro-access.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/pages/login-page').then((module) => module.LoginPage),
  },
  {
    path: 'spec007-integration',
    canActivate: [faroAccessGuard],
    loadChildren: () => import('../test-harness/spec007-integration/integration.routes').then(
      (module) => module.INTEGRATION_ROUTES,
    ),
  },
  {
    path: 'administracion-accesos',
    canActivate: [faroAccessGuard],
    loadComponent: () =>
      import('./features/access-admin/pages/access-admin-page').then(
        (module) => module.AccessAdminPage,
      ),
  },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' },
];
