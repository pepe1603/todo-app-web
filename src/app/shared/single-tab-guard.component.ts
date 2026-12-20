import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { SingleTabService } from '../core/services/single-tab.service';

/** Pantalla que tapa la app cuando está abierta en otra ventana (ver SingleTabService). */
@Component({
  selector: 'app-single-tab-guard',
  standalone: true,
  template: `
    @if (tabs.blocked()) {
      <div class="overlay">
        <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="st-title" aria-describedby="st-desc">
          <h2 id="st-title">Todo App está abierta en otra ventana</h2>
          <p id="st-desc">
            Solo puedes usar la aplicación en una ventana a la vez. Si continúas aquí, la otra ventana se detendrá.
          </p>
          <button #useHere type="button" (click)="tabs.useHere()">Usar aquí</button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .overlay {
        position: fixed;
        inset: 0;
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        background: rgba(30, 34, 60, 0.85);
        backdrop-filter: blur(6px);
        font-family: var(--font-sans);
      }
      .dialog {
        width: 100%;
        max-width: 420px;
        padding: 2rem 1.5rem;
        background: #fff;
        border-radius: 16px;
        text-align: center;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      }
      h2 {
        margin: 0 0 0.75rem 0;
        font-size: 1.25rem;
        color: #2c3e50;
      }
      p {
        margin: 0 0 1.5rem 0;
        color: #555;
        line-height: 1.5;
      }
      button {
        min-height: 2.75rem;
        padding: 0.6rem 1.75rem;
        border: 0;
        border-radius: 8px;
        background: #5568d3;
        color: #fff;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
      }
    `,
  ],
})
export class SingleTabGuardComponent {
  protected readonly tabs = inject(SingleTabService);
  private readonly useHere = viewChild<ElementRef<HTMLButtonElement>>('useHere');

  constructor() {
    effect(() => this.useHere()?.nativeElement.focus());
  }
}
