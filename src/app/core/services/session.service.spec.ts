import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { SessionService } from './session.service';

@Component({ template: '' })
class Dummy {}

describe('SessionService (cross-tab logout)', () => {
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'tasks', component: Dummy },
          { path: 'auth/login', component: Dummy },
          { path: '', component: Dummy },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    router = TestBed.inject(Router);
    TestBed.inject(SessionService);
  });

  afterEach(() => localStorage.clear());

  const otherTabRemovedToken = () =>
    window.dispatchEvent(new StorageEvent('storage', { key: 'token', oldValue: 'abc', newValue: null }));

  it('sends this tab to the login when another tab logs out', async () => {
    await router.navigateByUrl('/tasks');
    otherTabRemovedToken();
    await new Promise((r) => setTimeout(r));
    expect(router.url).toBe('/auth/login?reason=session');
  });

  it('does not move a public page', async () => {
    await router.navigateByUrl('/');
    otherTabRemovedToken();
    await new Promise((r) => setTimeout(r));
    expect(router.url).toBe('/');
  });

  it('logout revokes the token on the server, clears the session and goes to the login', async () => {
    localStorage.setItem('token', 'abc');
    await router.navigateByUrl('/tasks');
    TestBed.inject(SessionService).logout();

    const req = TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/api/auth/logout'));
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await new Promise((r) => setTimeout(r));

    expect(localStorage.getItem('token')).toBeNull();
    expect(router.url).toBe('/auth/login');
  });

  it('logoutAll clears the session and goes to the login', async () => {
    localStorage.setItem('token', 'abc');
    await router.navigateByUrl('/tasks');
    TestBed.inject(SessionService).logoutAll();

    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/api/auth/logout-all'))
      .flush(null, { status: 204, statusText: 'No Content' });
    await new Promise((r) => setTimeout(r));

    expect(localStorage.getItem('token')).toBeNull();
    expect(router.url).toBe('/auth/login');
  });

  it('logoutAll keeps the session and shows the reason when the server answers 429', async () => {
    localStorage.setItem('token', 'abc');
    await router.navigateByUrl('/tasks');
    const session = TestBed.inject(SessionService);
    session.logoutAll();

    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/api/auth/logout-all'))
      .flush({ message: 'x' }, { status: 429, statusText: 'Too Many Requests' });

    expect(localStorage.getItem('token')).toBe('abc');
    expect(router.url).toBe('/tasks');
    expect(session.logoutAllError()).toContain('Demasiados intentos');
    expect(session.loggingOutAll()).toBe(false);
  });
});
