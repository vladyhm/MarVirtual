import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthSessionService } from '../auth/auth-session.service';

export const faroAccessGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const session = inject(AuthSessionService);
  if (!(await session.restoreSession())) return router.createUrlTree(['/login']);

  try {
    const result = await session.getMyScreens();
    const authorized = result.screens.some(
      (screen) => screen.Code === 'ACCESOS_SISTEMAS' && screen.Route === '/administracion-accesos',
    );
    if (!authorized) session.clearLocalSession();
    return authorized ? true : router.createUrlTree(['/login']);
  } catch {
    session.clearLocalSession();
    return router.createUrlTree(['/login']);
  }
};
