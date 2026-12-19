import { Injectable, inject } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { clearStoredSession } from '../services/session-storage';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private router = inject(Router);

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    const authReq = token
      ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${token}`) })
      : req;

    return next.handle(authReq).pipe(
      catchError((err) => {
        // 401 en cualquier llamada de datos = la sesión ya no vale (cerrada en otra pestaña,
        // vencida o revocada). Las rutas /api/auth/ se excluyen: allí un 401 es "credenciales incorrectas".
        // Si mientras tanto el token cambió (renovación en otra pestaña), el 401 es de un token ya
        // sustituido: no se borra la sesión nueva.
        const tokenUnchanged = localStorage.getItem('token') === token;
        if (err instanceof HttpErrorResponse && err.status === 401 && !req.url.includes('/api/auth/') && tokenUnchanged) {
          clearStoredSession();
          this.router.navigate(['/auth/login'], { queryParams: { reason: 'session' } });
        }
        return throwError(() => err);
      }),
    );
  }
}
