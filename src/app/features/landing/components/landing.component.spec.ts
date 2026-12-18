import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { LandingComponent } from './landing.component';

const fakeJwt = (exp: number) => `h.${btoa(JSON.stringify({ exp })).replace(/=/g, '')}.s`;
const inSeconds = (s: number) => Math.floor(Date.now() / 1000) + s;

async function render(): Promise<HTMLElement> {
  await TestBed.configureTestingModule({
    imports: [LandingComponent],
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  }).compileComponents();
  const fixture = TestBed.createComponent(LandingComponent);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

const hrefs = (el: HTMLElement) => Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));

describe('LandingComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('without a session shows login and register side by side, and no tasks button', async () => {
    const el = await render();
    expect(el.querySelector('h1')?.textContent).toContain('Organiza tus tareas');
    const cta = Array.from(el.querySelectorAll('.cta a')).map((a) => a.getAttribute('href'));
    expect(cta).toEqual(['/auth/login', '/auth/register']);
    expect(hrefs(el)).not.toContain('/tasks');
  });

  it('with an active session hides login/register and offers the tasks button', async () => {
    localStorage.setItem('token', fakeJwt(inSeconds(600)));
    const el = await render();
    expect(hrefs(el)).toContain('/tasks');
    expect(hrefs(el)).not.toContain('/auth/login');
    expect(hrefs(el)).not.toContain('/auth/register');
  });

  it('with an expired session behaves like a visitor', async () => {
    localStorage.setItem('token', fakeJwt(inSeconds(-60)));
    const el = await render();
    expect(hrefs(el)).toContain('/auth/login');
    expect(hrefs(el)).not.toContain('/tasks');
  });
});
