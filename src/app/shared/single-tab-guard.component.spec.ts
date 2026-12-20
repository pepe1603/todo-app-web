import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SingleTabService } from '../core/services/single-tab.service';
import { SingleTabGuardComponent } from './single-tab-guard.component';

describe('SingleTabGuardComponent', () => {
  const blocked = signal(true);
  let usedHere = 0;

  beforeEach(async () => {
    blocked.set(true);
    usedHere = 0;
    await TestBed.configureTestingModule({
      imports: [SingleTabGuardComponent],
      providers: [{ provide: SingleTabService, useValue: { blocked, useHere: () => { usedHere++; blocked.set(false); } } }],
    }).compileComponents();
  });

  it('covers the app with an explanation and a "Usar aquí" button when the app is open elsewhere', async () => {
    const fixture = TestBed.createComponent(SingleTabGuardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('[role="alertdialog"]')?.textContent).toContain('otra ventana');
    expect(el.querySelector('button')?.textContent).toContain('Usar aquí');
  });

  it('clicking "Usar aquí" takes over and the cover disappears', () => {
    const fixture = TestBed.createComponent(SingleTabGuardComponent);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(usedHere).toBe(1);
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('shows nothing when this window is the active one', () => {
    blocked.set(false);
    const fixture = TestBed.createComponent(SingleTabGuardComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.overlay')).toBeNull();
  });
});
