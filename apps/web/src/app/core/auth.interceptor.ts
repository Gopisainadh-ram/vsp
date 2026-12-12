import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { API_BASE_URL, isApiRequest } from './api.config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const isApi = isApiRequest(req.url);
  const withAuth = (r: typeof req) => {
    let request = r.clone({ withCredentials: true });
    const token = auth.token();
    if (token) request = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    return request;
  };

  return next(isApi ? withAuth(req) : req).pipe(
    catchError((err) => {
      // Expired access token: refresh once, then replay the request.
      if (err.status === 401 && isApi && !req.url.startsWith(`${API_BASE_URL}/auth/`) && auth.hasSession()) {
        return from(auth.refresh()).pipe(
          switchMap((ok) => (ok ? next(withAuth(req)) : throwError(() => err))),
        );
      }
      return throwError(() => err);
    }),
  );
};
