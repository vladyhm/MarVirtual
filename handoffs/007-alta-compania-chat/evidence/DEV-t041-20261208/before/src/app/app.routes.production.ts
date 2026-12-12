import { Routes } from '@angular/router';
import { faroAccessGuard } from './core/guards/faro-access.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/pages/login-page.production').then((module) => module.LoginPage),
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
