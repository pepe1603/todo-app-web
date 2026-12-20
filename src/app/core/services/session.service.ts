import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { clearStoredSession, getTokenExpiryMs } from './session-storage';

/** Segundos antes del vencimiento a partir de los cuales se avisa con el modal. */
export const WARNING_SECONDS = 120;

/**
 * Estado de la sesión: tiempo restante (se recalcula cada segundo desde el JWT guardado),
 * renovación y cierre. También mantiene sincronizadas las pestañas.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private router = inject(Router);
  private auth = inject(AuthService);

  /** Segundos que le quedan al token, o null si no hay sesión. */
  readonly remainingSeconds = signal<number | null>(null);
  readonly loggedIn = computed(() => this.remainingSeconds() !== null);
  readonly warning = computed(() => {
    const remaining = this.remainingSeconds();
    return remaining !== null && remaining <= WARNING_SECONDS;
  });
  readonly renewing = signal(false);
  readonly renewError = signal('');
  readonly loggingOutAll = signal(false);
  readonly logoutAllError = signal('');

  constructor() {
    // `storage` solo se dispara en las OTRAS pestañas: cierre de sesión o renovación hechos allí.
    window.addEventListener('storage', (event) => {
      if (event.key !== 'token' && event.key !== null) return;
      if (!localStorage.getItem('token')) {
        this.remainingSeconds.set(null);
        if (this.onProtectedPage()) this.goToLogin('session');
      } else {
        this.tick();
      }
    });

    this.tick();
    const id = setInterval(() => this.tick(), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  /** Renueva el token. Si el servidor lo rechaza (sesión máxima alcanzada, token revocado) vuelve al login. */
  renew(): void {
    if (this.renewing()) return;
    this.renewing.set(true);
    this.renewError.set('');
    const usedToken = localStorage.getItem('token');
    this.auth.refreshToken().subscribe({
      next: () => {
        this.renewing.set(false);
        this.tick();
      },
      error: (err) => {
        this.renewing.set(false);
        if (err.status === 401 && localStorage.getItem('token') !== usedToken) {
          this.tick(); // otra pestaña ya renovó: se sigue con el token nuevo
        } else if (err.status === 401) {
          const maxReached = /duración máxima|límite de renovaciones/i.test(err.error?.message ?? '');
          this.endSession(maxReached ? 'max-session' : 'session');
        } else {
          this.renewError.set('No se pudo renovar la sesión. Inténtalo de nuevo.');
        }
      },
    });
  }

  logout(): void {
    this.auth.logout();
    this.remainingSeconds.set(null);
    this.router.navigate(['/auth/login']);
  }

  /** Cierra la sesión en todos los dispositivos. Si falla, la sesión local se mantiene y se muestra el motivo. */
  logoutAll(): void {
    if (this.loggingOutAll()) return;
    this.loggingOutAll.set(true);
    this.logoutAllError.set('');
    this.auth.logoutAll().subscribe({
      next: () => {
        this.loggingOutAll.set(false);
        this.remainingSeconds.set(null);
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loggingOutAll.set(false);
        this.logoutAllError.set(
          err.status === 429
            ? 'Demasiados intentos. Espera un rato e inténtalo de nuevo.'
            : 'No se pudo cerrar la sesión en todos los dispositivos. Inténtalo de nuevo.',
        );
      },
    });
  }

  private tick(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      this.remainingSeconds.set(null);
      return;
    }
    const expiryMs = getTokenExpiryMs(token);
    const remaining = expiryMs === null ? 0 : Math.max(0, Math.ceil((expiryMs - Date.now()) / 1000));
    if (remaining === 0) {
      this.endSession('session');
      return;
    }
    this.remainingSeconds.set(remaining);
  }

  private endSession(reason: 'session' | 'max-session'): void {
    clearStoredSession();
    this.remainingSeconds.set(null);
    if (this.onProtectedPage()) this.goToLogin(reason);
  }

  private goToLogin(reason: string): void {
    this.router.navigate(['/auth/login'], { queryParams: { reason } });
  }

  private onProtectedPage(): boolean {
    return this.router.url.startsWith('/tasks') || this.router.url.startsWith('/swagger');
  }
}
