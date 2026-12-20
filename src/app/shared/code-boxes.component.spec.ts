import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CodeBoxesComponent } from './code-boxes.component';

@Component({
  standalone: true,
  imports: [CodeBoxesComponent],
  template: `<app-code-boxes [length]="6" kind="digits" [(value)]="code" (completed)="done.push($event)" />`,
})
class Host {
  code = '';
  done: string[] = [];
}

describe('CodeBoxesComponent', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<Host>>;
  let host: Host;
  const boxes = () => [...fixture.nativeElement.querySelectorAll('input')] as HTMLInputElement[];
  const type = (i: number, text: string) => {
    boxes()[i].value = text;
    boxes()[i].dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const paste = (i: number, text: string) => {
    const e = new Event('paste', { cancelable: true }) as any;
    e.clipboardData = { getData: () => text };
    boxes()[i].dispatchEvent(e);
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders one box per digit', () => {
    expect(boxes().length).toBe(6);
  });

  it('typing a digit keeps only digits and moves to the next box', () => {
    type(0, '7');
    expect(host.code).toBe('7');
    expect(document.activeElement).toBe(boxes()[1]);
    type(1, 'x');
    expect(boxes()[1].value).toBe('');
    expect(host.code).toBe('7');
  });

  it('pasting "123 456" fills every box and emits completed once, without submitting', () => {
    paste(0, '123 456');
    expect(boxes().map((b) => b.value).join('')).toBe('123456');
    expect(host.code).toBe('123456');
    expect(host.done).toEqual(['123456']);
  });

  it('a mobile autofill that drops the whole code into one box is spread over the boxes', () => {
    type(0, '654321');
    expect(host.code).toBe('654321');
    expect(host.done).toEqual(['654321']);
  });

  it('does not emit completed while incomplete', () => {
    paste(0, '12345');
    expect(host.done).toEqual([]);
  });

  it('backspace on an empty box clears and goes back to the previous one', () => {
    type(0, '1');
    boxes()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', cancelable: true }));
    fixture.detectChanges();
    expect(boxes()[0].value).toBe('');
    expect(document.activeElement).toBe(boxes()[0]);
  });

  it('clearing the value from outside empties the boxes', () => {
    paste(0, '123456');
    host.code = '';
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
    expect(boxes().every((b) => b.value === '')).toBe(true);
  });
});
