import { Component, inject, ChangeDetectorRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, LoginRequest } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2>Iniciar Sesión</h2>

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Email</label>
            <input
              type="email"
              id="email"
              [(ngModel)]="email"
              name="email"
              required
              placeholder="Ingresa tu email"
            />
          </div>

          <div class="form-group">
            <label for="password">Contraseña</label>
            <input
              type="password"
              id="password"
              [(ngModel)]="password"
              name="password"
              required
              placeholder="Ingresa tu contraseña"
            />
          </div>

          <button type="submit" [disabled]="loading" class="btn-primary">
            {{ loading ? 'Iniciando...' : 'Iniciar Sesión' }}
          </button>
        </form>

        <p class="mail-note">Por tu seguridad, te avisaremos por correo cuando inicies o cierres sesión en tu cuenta.</p>

        <p class="auth-link">¿No tienes cuenta? <a routerLink="/auth/register">Regístrate</a></p>
        <p class="auth-link"><a routerLink="/auth/recovery">¿Olvidaste tu contraseña?</a></p>

        <div *ngIf="notice" class="notice-message" role="status">{{ notice }}</div>
        <div *ngIf="error" class="error-message" role="alert">{{ error }}</div>

        <div *ngIf="needsVerification" class="verification-help">
          <p class="info-text">Tu cuenta no ha sido verificada.</p>
          <button type="button" (click)="goToVerify()" class="btn-secondary">
            Verificar mi cuenta
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        min-height: 100dvh;
        padding: 1rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }

      .auth-card {
        background: white;
        padding: 2rem;
        border-radius: 10px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
        width: 100%;
        max-width: 400px;
      }

      h2 {
        text-align: center;
        color: #333;
        margin-bottom: 1.5rem;
      }

      .form-group {
        margin-bottom: 1rem;
      }

      label {
        display: block;
        margin-bottom: 0.5rem;
        color: #555;
        font-weight: 500;
      }

      input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ddd;
        border-radius: 5px;
        font-size: 1rem;
      }

      input:focus {
        outline: none;
        border-color: #667eea;
      }

      .btn-primary {
        width: 100%;
        padding: 0.75rem;
        background: #5a67d8;
        color: white;
        border: none;
        border-radius: 5px;
        font-size: 1rem;
        cursor: pointer;
        margin-top: 1rem;
      }

      .btn-primary:disabled {
        background: #ccc;
      }

      .auth-link {
        text-align: center;
        margin-top: 1rem;
        color: #666;
      }

      .auth-link a {
        color: #5568d3;
        text-decoration: none;
      }

      .mail-note {
        margin-top: 1rem;
        text-align: center;
        font-size: 0.85rem;
        color: #666;
      }

      .notice-message {
        margin-bottom: 1rem;
        padding: 0.6rem 0.75rem;
        background: #e8f0fe;
        color: #1a3c8f;
        border-radius: 5px;
        text-align: center;
      }

      .error-message {
        color: #b00020;
        margin-top: 1rem;
        padding: 0.5rem;
        background: #fee;
        border-radius: 5px;
        text-align: center;
      }

      .verification-help {
        margin-top: 1rem;
        padding: 1rem;
        background: #fff3cd;
        border-radius: 5px;
        text-align: center;
      }

      .info-text {
        color: #856404;
        margin-bottom: 0.5rem;
      }

      .btn-secondary {
        width: 100%;
        padding: 0.75rem;
        background: #ffc107;
        color: #333;
        border: none;
        border-radius: 5px;
        font-size: 1rem;
        cursor: pointer;
      }

      @media (max-width: 480px) {
        .auth-card {
          padding: 1.5rem 1.25rem;
        }
        h2 {
          font-size: 1.4rem;
          margin-bottom: 1.25rem;
        }
      }
    `,
  ],
})
export class LoginComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  loading = false;
  error = '';
  notice = '';
  needsVerification = false;
  verificationEmail = '';

  ngOnInit() {
    // Llegamos aquí por un 401 o por cerrar sesión en otra pestaña.
    const reason = this.route.snapshot.queryParams['reason'];
    if (reason === 'session') {
      this.notice = 'Tu sesión se cerró o venció. Inicia sesión de nuevo.';
    } else if (reason === 'max-session') {
      this.notice = 'Tu sesión alcanzó su límite (duración o renovaciones). Inicia sesión de nuevo.';
    }
  }

  onSubmit() {
    this.error = '';
    this.needsVerification = false;
    this.verificationEmail = '';

    const email = this.email.trim();
    // Validación en el navegador: mensajes claros sin esperar al servidor.
    if (!email) {
      this.error = 'Ingresa tu email.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.error = 'Ingresa un email válido, por ejemplo nombre@correo.com.';
      return;
    }
    if (!this.password) {
      this.error = 'Ingresa tu contraseña.';
      return;
    }

    this.loading = true;
    const data: LoginRequest = { email, password: this.password };

    this.authService.login(data).subscribe({
      next: () => {
        this.loading = false;
        this.cdr.detectChanges();
        this.router.navigateByUrl(this.safeReturnUrl());
      },
      error: (err: any) => {
        this.loading = false;
        this.handleLoginError(err, email);
        this.cdr.detectChanges();
      },
    });
  }

  // Solo rutas internas: evita open redirect (//host, /\\host, esquemas).
  private safeReturnUrl(): string {
    const url = this.route.snapshot.queryParams['returnUrl'];
    const ok = typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/\\') && !url.includes('://');
    return ok ? url : '/tasks';
  }

  private handleLoginError(err: any, email: string) {
    const serverMessage: string = err.error?.message || '';

    if (err.status === 0) {
      this.error = 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.';
    } else if (err.status === 401 && /verifica|OTP/i.test(serverMessage)) {
      // Contraseña correcta pero cuenta sin verificar.
      this.error = 'Tu cuenta aún no está verificada. Verifícala con el código que te enviamos por email.';
      this.needsVerification = true;
      this.verificationEmail = email;
    } else if (err.status === 401) {
      this.error = 'El email o la contraseña son incorrectos. Revisa tus datos e inténtalo de nuevo.';
    } else if (err.status === 429) {
      this.error = serverMessage || 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.';
    } else if (err.status >= 500) {
      this.error = 'El servidor tuvo un problema. Inténtalo de nuevo en unos minutos.';
    } else {
      this.error = serverMessage || 'No se pudo iniciar sesión. Inténtalo de nuevo.';
    }
  }

  resendOtp() {
    if (!this.verificationEmail) return;

    this.authService.resendOtp(this.verificationEmail).subscribe({
      next: () => {
        this.error = 'Código reenviado. Revisa tu email.';
        this.needsVerification = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.message || 'Error al reenviar código';
        this.cdr.detectChanges();
      },
    });
  }

  goToVerify() {
    this.router.navigate(['/auth/verify'], {
      queryParams: { email: this.verificationEmail },
    });
  }
}
