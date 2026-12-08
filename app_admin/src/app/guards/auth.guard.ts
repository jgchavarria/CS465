import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthenticationService } from '../services/authentication.service';

/** Keeps the add and edit screens for logged-in users */
export const authGuard: CanActivateFn = () =>
  inject(AuthenticationService).isLoggedIn() || inject(Router).createUrlTree(['/login']);
