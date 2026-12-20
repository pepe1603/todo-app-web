import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { CodeInputDirective } from './code-input.directive';

@Component({
  standalone: true,
  imports: [FormsModule, CodeInputDirective],
  template: `
    <input id="d" appCode="digits" [codeLength]="6" [(ngModel)]="digits" name="d" />
    <input id="a" appCode="alnum" [codeLength]="8" [(ngModel)]="alnum" name="a" />
  `,
})
class Host {
  digits = '';
  alnum = '';
}

describe('CodeInputDirective', () => {
  const type = (id: string, text: string) => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return { input, host: fixture.componentInstance };
  };

  it('digits: pasting "123 456" keeps all six digits', () => {
    const { input, host } = type('d', '123 456');
    expect(input.value).toBe('123456');
    expect(host.digits).toBe('123456');
  });

  it('digits: drops letters and cuts at the length', () => {
    const { host } = type('d', '12a3-4567890');
    expect(host.digits).toBe('123456');
  });

  it('alnum: uppercases, strips separators and cuts at the length', () => {
    const { input, host } = type('a', 'ab12-cd34x');
    expect(input.value).toBe('AB12CD34');
    expect(host.alnum).toBe('AB12CD34');
  });
});
