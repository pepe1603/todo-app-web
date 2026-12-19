import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { AuthInterceptor } from './auth.interceptor';

@Component({ template: '' })
class Dummy {}

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'tasks', component: Dummy },
          { path: 'auth/login', component: Dummy },
        ]),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    await router.navigateByUrl('/tasks');
  });

  afterEach(() => localStorage.clear());

  it('sends the token as Bearer', () => {
    localStorage.setItem('token', 'abc');
    http.get('/api/tasks').subscribe();
    const req = ctrl.expectOne('/api/tasks');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush([]);
  });

  it('on a 401 from a data endpoint clears the session and goes to the login with a notice', async () => {
    localStorage.setItem('token', 'abc');
    localStorage.setItem('userEmail', 'ana@test.dev');
    http.get('/api/tasks').subscribe({ error: () => {} });
    ctrl.expectOne('/api/tasks').flush({ message: 'x' }, { status: 401, statusText: 'Unauthorized' });
    await new Promise((r) => setTimeout(r));

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('userEmail')).toBeNull();
    expect(router.url).toBe('/auth/login?reason=session');
  });

  it('does not redirect on a 401 from /api/auth/ (wrong credentials)', async () => {
    http.post('http://x/api/auth/login', {}).subscribe({ error: () => {} });
    ctrl.expectOne('http://x/api/auth/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    await new Promise((r) => setTimeout(r));

    expect(router.url).toBe('/tasks');
  });

  it('keeps the session when the 401 belongs to a token already replaced by a renewal', async () => {
    localStorage.setItem('token', 'old');
    http.get('/api/tasks').subscribe({ error: () => {} });
    const req = ctrl.expectOne('/api/tasks');
    localStorage.setItem('token', 'new'); // otra pestaña renovó mientras la petición estaba en vuelo
    req.flush({}, { status: 401, statusText: 'Unauthorized' });
    await new Promise((r) => setTimeout(r));

    expect(localStorage.getItem('token')).toBe('new');
    expect(router.url).toBe('/tasks');
  });
});
