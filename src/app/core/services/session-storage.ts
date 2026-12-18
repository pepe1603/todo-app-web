/** Utilidades de sesión sin dependencias (las comparten AuthService, el interceptor y SessionService). */

const SESSION_KEYS = ['token', 'userId', 'userEmail', 'userFullName'] as const;

export function clearStoredSession(): void {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
}

/** Momento de caducidad del JWT en milisegundos, o null si el token no se puede leer. */
export function getTokenExpiryMs(token: string): number | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
