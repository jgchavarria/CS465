// Adds the token to API requests, and sends the user to log in again if the API rejects it.
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { API_URL } from '../config';
import { AuthenticationService } from '../services/authentication.service';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthenticationService);
  const router = inject(Router);

  const isApi = req.url.startsWith(`${API_URL}/`);
  const isAuthCall = req.url === `${API_URL}/login`;
  if (!isApi || isAuthCall || !auth.getToken()) {
    return next(req);
  }

  const withToken = req.clone({ setHeaders: { Authorization: `Bearer ${auth.getToken()}` } });
  return next(withToken).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    }),
  );
};
