import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { SessionService } from '../../../core/services/session.service';

@Component({
  selector: 'app-session-timer',
  standalone: true,
  template: `
    @if (session.loggedIn()) {
      <div class="chip" [class.warn]="session.warning()" role="timer" aria-label="Tiempo de sesión restante">
        <span>Sesión</span>
        <strong>{{ time() }}</strong>
        <button type="button" (click)="session.renew()" [disabled]="session.renewing()">
          {{ session.renewing() ? '…' : 'Renovar' }}
        </button>
      </div>

      @if (session.warning()) {
        <div class="overlay">
          <div class="dialog" role="alertdialog" aria-modal="true"
               aria-labelledby="session-title" aria-describedby="session-desc"
               (keydown)="trapFocus($event)">
            <h2 id="session-title">Tu sesión está por vencer</h2>
            <p id="session-desc">
              Se cerrará automáticamente en <strong>{{ time() }}</strong>. ¿Quieres seguir conectado?
            </p>
            @if (session.renewError()) {
              <p class="error" role="alert">{{ session.renewError() }}</p>
            }
            <div class="actions">
              <button #renewBtn type="button" class="primary" (click)="session.renew()"
                      [disabled]="session.renewing()">
                {{ session.renewing() ? 'Renovando…' : 'Renovar sesión' }}
              </button>
              <button type="button" class="secondary" (click)="session.logout()">Cerrar sesión</button>
            </div>
          </div>
        </div>
      }
    }
  `,
  styles: [
    `
      .chip {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 1000;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.45rem 0.6rem 0.45rem 0.85rem;
        background: #fff;
        color: #333;
        border-radius: 999px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
        font: 0.9rem system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      }

      .chip strong {
        font-variant-numeric: tabular-nums;
      }

      .chip.warn {
        background: #fff3cd;
        color: #7a4b00;
      }

      .chip button {
        border: 0;
        border-radius: 999px;
        padding: 0.3rem 0.75rem;
        background: #5a67d8;
        color: #fff;
        font-weight: 600;
        cursor: pointer;
      }

      .chip button:disabled,
      .actions button:disabled {
        opacity: 0.6;
        cursor: default;
      }

      .overlay {
        position: fixed;
        inset: 0;
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        background: rgba(0, 0, 0, 0.55);
      }

      .dialog {
        width: 100%;
        max-width: 400px;
        padding: 1.5rem;
        background: #fff;
        color: #333;
        border-radius: 12px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      }

      .dialog h2 {
        margin: 0 0 0.75rem;
        font-size: 1.25rem;
      }

      .dialog p {
        margin: 0 0 1rem;
        line-height: 1.45;
      }

      .dialog strong {
        font-variant-numeric: tabular-nums;
      }

      .error {
        color: #b00020;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
        justify-content: flex-end;
      }

      .actions button {
        padding: 0.6rem 1.1rem;
        border-radius: 8px;
        font-weight: 600;
        cursor: pointer;
        border: 2px solid #5a67d8;
      }

      .primary {
        background: #5a67d8;
        color: #fff;
      }

      .secondary {
        background: #fff;
        color: #5a4bb0;
      }
    `,
  ],
})
export class SessionTimerComponent {
  protected readonly session = inject(SessionService);
  private readonly renewBtn = viewChild<ElementRef<HTMLButtonElement>>('renewBtn');

  constructor() {
    // Al abrirse el modal el foco va al botón principal (accesible con teclado).
    effect(() => this.renewBtn()?.nativeElement.focus());
  }

  // Tab/Shift+Tab ciclan dentro del diálogo; sin Escape a propósito (cerrar sin decidir deja la sesión por caducar).
  protected trapFocus(e: KeyboardEvent): void {
    if (e.key !== 'Tab') return;
    const btns = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    if (!btns.length) return;
    const edge = e.shiftKey ? btns[0] : btns[btns.length - 1];
    if (document.activeElement === edge) {
      e.preventDefault();
      (e.shiftKey ? btns[btns.length - 1] : btns[0]).focus();
    }
  }

  protected time(): string {
    const total = this.session.remainingSeconds() ?? 0;
    const minutes = Math.floor(total / 60);
    const seconds = String(total % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
  }
}
