import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { SessionTimerComponent } from './session-timer.component';

const fakeJwt = (exp: number) => `h.${btoa(JSON.stringify({ exp })).replace(/=/g, '')}.s`;
const inSeconds = (s: number) => Math.floor(Date.now() / 1000) + s;

async function render(tokenExpiresIn?: number) {
  if (tokenExpiresIn !== undefined) localStorage.setItem('token', fakeJwt(inSeconds(tokenExpiresIn)));
  await TestBed.configureTestingModule({
    imports: [SessionTimerComponent],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  }).compileComponents();
  const fixture = TestBed.createComponent(SessionTimerComponent);
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement, http: TestBed.inject(HttpTestingController) };
}

describe('SessionTimerComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('renders nothing without a session', async () => {
    const { el } = await render();
    expect(el.querySelector('.chip')).toBeNull();
  });

  it('shows the countdown chip but no modal while there is plenty of time', async () => {
    const { el } = await render(600);
    expect(el.querySelector('.chip')).not.toBeNull();
    expect(el.querySelector('.chip strong')?.textContent).toMatch(/^(9|10):\d\d$/);
    expect(el.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('opens the warning modal when 2 minutes or less remain', async () => {
    const { el } = await render(90);
    expect(el.querySelector('[role="alertdialog"]')).not.toBeNull();
    expect(el.textContent).toContain('Tu sesión está por vencer');
  });

  it('renew posts to /refresh, stores the new token and closes the modal', async () => {
    const { fixture, el, http } = await render(90);
    (el.querySelector('.actions .primary') as HTMLButtonElement).click();

    const req = http.expectOne((r) => r.url.endsWith('/api/auth/refresh'));
    expect(req.request.method).toBe('POST');
    const newToken = fakeJwt(inSeconds(900));
    req.flush({ token: newToken, type: 'Bearer', userId: 1, email: 'a@b.c', fullName: 'A' });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(localStorage.getItem('token')).toBe(newToken);
    expect(el.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('when the server says the renewal limit was reached, ends the session with a notice', async () => {
    const { el, http } = await render(90);
    (el.querySelector('.actions .primary') as HTMLButtonElement).click();

    http.expectOne((r) => r.url.endsWith('/api/auth/refresh')).flush(
      { message: 'La sesión alcanzó su límite de renovaciones. Inicia sesión de nuevo.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(localStorage.getItem('token')).toBeNull();
  });

  it('traps Tab / Shift+Tab inside the warning dialog', async () => {
    const { el } = await render(90);
    const dialog = el.querySelector('.dialog') as HTMLElement;
    const [first, last] = Array.from(dialog.querySelectorAll('button')) as HTMLButtonElement[];
    const press = (shiftKey: boolean) => {
      const ev = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
      dialog.dispatchEvent(ev);
      return ev.defaultPrevented;
    };

    last.focus();
    expect(press(false)).toBe(true);
    expect(document.activeElement).toBe(first);

    expect(press(true)).toBe(true);
    expect(document.activeElement).toBe(last);
  });
});
