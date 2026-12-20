import {
  Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, model, output, viewChildren,
} from '@angular/core';

/**
 * Código de un solo uso en cajas separadas (una por carácter), para el correo.
 * Admite escribir, pegar el código entero y el autocompletado del móvil. Emite `completed`
 * al llenar todas las cajas; NO envía nada: eso lo decide quien lo usa.
 */
@Component({
  selector: 'app-code-boxes',
  standalone: true,
  template: `
    <div class="boxes" role="group" [attr.aria-label]="label()">
      @for (i of indexes(); track i) {
        <input
          #box
          type="text"
          class="box"
          [attr.inputmode]="kind() === 'digits' ? 'numeric' : 'text'"
          [attr.autocomplete]="i === 0 ? 'one-time-code' : 'off'"
          [attr.autocapitalize]="kind() === 'alnum' ? 'characters' : 'off'"
          spellcheck="false"
          [attr.aria-label]="label() + ' ' + (i + 1) + ' de ' + length()"
          (input)="onInput(i, $event)"
          (keydown)="onKeydown(i, $event)"
          (paste)="onPaste(i, $event)"
          (focus)="$any($event.target).select()"
        />
      }
    </div>
  `,
  styles: [
    `
      .boxes {
        display: flex;
        gap: 0.35rem;
        justify-content: center;
      }
      .box {
        flex: 1 1 0;
        min-width: 0;
        max-width: 3rem;
        height: 3rem;
        padding: 0;
        text-align: center;
        font-size: 1.25rem;
        font-weight: 600;
        border: 2px solid #8a8a8a;
        border-radius: 8px;
        background: #fff;
        color: #333;
      }
      .box:focus {
        outline: 3px solid #5568d3;
        outline-offset: 1px;
        border-color: #5568d3;
      }
    `,
  ],
})
export class CodeBoxesComponent {
  readonly length = input.required<number>();
  readonly kind = input<'digits' | 'alnum'>('digits');
  readonly label = input('Código');
  /** Código escrito hasta ahora (dos vías con [(value)]). */
  readonly value = model('');
  /** Se emite una vez, cuando se llenan todas las cajas. */
  readonly completed = output<string>();

  protected readonly indexes = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  private readonly injector = inject(Injector);
  private readonly boxes = viewChildren<ElementRef<HTMLInputElement>>('box');

  constructor() {
    // Cambios desde fuera (p. ej. vaciar el código) se reflejan en las cajas.
    effect(() => {
      const v = this.value();
      const boxes = this.boxes();
      if (this.join() !== v) boxes.forEach((b, i) => (b.nativeElement.value = v[i] ?? ''));
    });
  }

  protected onInput(i: number, event: Event): void {
    const el = event.target as HTMLInputElement;
    const chars = this.clean(el.value);
    if (chars.length <= 1) {
      el.value = chars;
      this.sync();
      if (chars) this.focusBox(i + 1);
    } else {
      this.fill(i, chars); // autocompletado del móvil: llega el código entero en una caja
    }
  }

  protected onPaste(i: number, event: ClipboardEvent): void {
    event.preventDefault();
    const chars = this.clean(event.clipboardData?.getData('text') ?? '');
    this.fill(chars.length >= this.length() ? 0 : i, chars);
  }

  protected onKeydown(i: number, event: KeyboardEvent): void {
    const boxes = this.boxes();
    if (event.key === 'Backspace' && !boxes[i].nativeElement.value && i > 0) {
      event.preventDefault();
      boxes[i - 1].nativeElement.value = '';
      this.sync();
      this.focusBox(i - 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focusBox(i - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.focusBox(i + 1);
    }
  }

  private fill(start: number, chars: string): void {
    const boxes = this.boxes();
    const part = chars.slice(0, this.length() - start);
    [...part].forEach((c, k) => (boxes[start + k].nativeElement.value = c));
    this.sync();
    this.focusBox(Math.min(start + part.length, this.length() - 1));
  }

  private clean(raw: string): string {
    return this.kind() === 'digits' ? raw.replace(/\D/g, '') : raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  private join(): string {
    return this.boxes().map((b) => b.nativeElement.value).join('');
  }

  private focusBox(i: number): void {
    this.boxes()[i]?.nativeElement.focus();
  }

  private sync(): void {
    const code = this.join();
    const wasComplete = this.value().length === this.length();
    this.value.set(code);
    // Tras el render: así quien escuche ya ve su botón activado y puede darle el foco.
    if (code.length === this.length() && !wasComplete) {
      afterNextRender(() => this.completed.emit(code), { injector: this.injector });
    }
  }
}
