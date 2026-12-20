import { Directive, ElementRef, inject, input } from '@angular/core';

/**
 * Limpia en vivo un código recibido por correo, también al pegarlo: quita espacios y guiones,
 * `digits` solo deja números y `alnum` pasa a mayúsculas. No se usa `maxlength`: cortaría
 * "123 456" antes de limpiarlo y se perdería un dígito.
 */
@Directive({
  selector: 'input[appCode]',
  standalone: true,
  host: { '(input)': 'clean()' },
})
export class CodeInputDirective {
  readonly appCode = input.required<'digits' | 'alnum'>();
  readonly codeLength = input.required<number>();
  private el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  clean(): void {
    const raw = this.el.value;
    const cleaned =
      this.appCode() === 'digits'
        ? raw.replace(/\D/g, '')
        : raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const value = cleaned.slice(0, this.codeLength());
    if (value === raw) return;
    this.el.value = value;
    // Avisa a ngModel del valor limpio (el input original ya le llegó con el valor sucio).
    this.el.dispatchEvent(new Event('input'));
  }
}
