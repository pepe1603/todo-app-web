import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

/** Mantiene sincronizadas las pestañas: si en otra se cierra la sesión, esta vuelve al login. */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private router = inject(Router);

  constructor() {
    // El evento `storage` solo se dispara en las OTRAS pestañas del mismo navegador.
    window.addEventListener('storage', (event) => {
      const tokenChanged = event.key === 'token' || event.key === null;
      if (tokenChanged && !localStorage.getItem('token') && this.onProtectedPage()) {
        this.router.navigate(['/auth/login'], { queryParams: { reason: 'session' } });
      }
    });
  }

  private onProtectedPage(): boolean {
    return this.router.url.startsWith('/tasks') || this.router.url.startsWith('/swagger');
  }
}
