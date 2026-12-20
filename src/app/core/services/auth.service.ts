import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { clearStoredSession, getTokenExpiryMs } from './session-storage';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  userId: number;
  email: string;
  fullName: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/auth`;

  constructor(private http: HttpClient) {}

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, data);
  }

  verifyOtp(data: VerifyOtpRequest): Observable<AuthResponse> {
    // Verificar la cuenta ya inicia sesión: el servidor devuelve el JWT.
    return this.http.post<AuthResponse>(`${this.apiUrl}/verify`, data).pipe(tap((r) => this.saveSession(r)));
  }

  resendOtp(email: string): Observable<string> {
    return this.http.post<string>(`${this.apiUrl}/resend-otp`, { email });
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap((response) => this.saveSession(response)),
    );
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('userId', response.userId.toString());
    localStorage.setItem('userEmail', response.email);
    localStorage.setItem('userFullName', response.fullName);
  }

  logout(): void {
    const token = this.getToken();
    if (token) {
      // Revoca el JWT en el servidor; si falla (sin red) igual se cierra la sesión local.
      this.http
        .post(`${this.apiUrl}/logout`, {}, { headers: { Authorization: `Bearer ${token}` } })
        .subscribe({ error: () => {} });
    }
    clearStoredSession();
  }

  /** Cierra la sesión en todos los dispositivos: el servidor revoca todos los tokens del usuario. */
  logoutAll(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout-all`, {}).pipe(tap(() => clearStoredSession()));
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /** Pide un token nuevo con el actual (el interceptor añade el Bearer). El servidor revoca el anterior. */
  refreshToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, {}).pipe(
      tap((response) => localStorage.setItem('token', response.token)),
    );
  }

  /** Hay sesión solo si existe un token y no ha caducado (lee `exp` del JWT; el servidor sigue siendo quien valida). */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;
    if (this.isTokenExpired(token)) {
      clearStoredSession();
      return false;
    }
    return true;
  }

  private isTokenExpired(token: string): boolean {
    const expiryMs = getTokenExpiryMs(token);
    return expiryMs === null || expiryMs <= Date.now();
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/forgot-password`, { email });
  }

  verifyResetCode(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-reset-code`, { code });
  }

  resetPassword(resetToken: string, newPassword: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, { resetToken, newPassword });
  }
}
