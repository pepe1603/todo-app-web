import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let http: HttpTestingController;
  let component: LoginComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    component = TestBed.createComponent(LoginComponent).componentInstance;
  });

  afterEach(() => http.verify());

  it('explains a missing email without calling the server', () => {
    component.password = 'secreto';
    component.onSubmit();
    expect(component.error).toBe('Ingresa tu email.');
    http.expectNone(() => true);
  });

  it('explains a malformed email without calling the server', () => {
    component.email = 'ana@';
    component.password = 'secreto';
    component.onSubmit();
    expect(component.error).toContain('email válido');
    http.expectNone(() => true);
  });

  it('shows a clear message when the credentials are wrong (401)', () => {
    component.email = 'ana@test.dev';
    component.password = 'mala';
    component.onSubmit();
    http.expectOne((r) => r.url.endsWith('/login')).flush(
      { message: 'Credenciales inválidas' },
      { status: 401, statusText: 'Unauthorized' },
    );
    expect(component.error).toContain('email o la contraseña son incorrectos');
    expect(component.needsVerification).toBe(false);
  });

  it('offers verification when the password is right but the account is unverified', () => {
    component.email = 'ana@test.dev';
    component.password = 'buena';
    component.onSubmit();
    http.expectOne((r) => r.url.endsWith('/login')).flush(
      { message: 'Por favor verifica tu cuenta primero. Solicita un nuevo código OTP.' },
      { status: 401, statusText: 'Unauthorized' },
    );
    expect(component.needsVerification).toBe(true);
    expect(component.verificationEmail).toBe('ana@test.dev');
  });

  it('explains why the user came back to the login after a session ended', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParams: { reason: 'session' } } } },
      ],
    });
    const c = TestBed.createComponent(LoginComponent).componentInstance;
    c.ngOnInit();
    expect(c.notice).toContain('sesión se cerró o venció');
  });

  describe('returnUrl after login', () => {
    const loginWith = (queryParams: Record<string, string>) => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [LoginComponent],
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          provideRouter([]),
          { provide: ActivatedRoute, useValue: { snapshot: { queryParams } } },
        ],
      });
      const c = TestBed.createComponent(LoginComponent).componentInstance;
      const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      c.email = 'ana@test.dev';
      c.password = 'buena';
      c.onSubmit();
      TestBed.inject(HttpTestingController)
        .expectOne((r) => r.url.endsWith('/login'))
        .flush({ token: 't', type: 'Bearer', userId: 1, email: 'ana@test.dev', fullName: 'Ana' });
      return nav;
    };

    it('goes to a valid internal returnUrl', () => {
      expect(loginWith({ returnUrl: '/tasks' })).toHaveBeenCalledWith('/tasks');
      expect(loginWith({ returnUrl: '/tasks?x=1' })).toHaveBeenCalledWith('/tasks?x=1');
    });

    it('ignores external or protocol-relative returnUrl', () => {
      expect(loginWith({ returnUrl: '//evil.com' })).toHaveBeenCalledWith('/tasks');
      expect(loginWith({ returnUrl: 'https://evil.com' })).toHaveBeenCalledWith('/tasks');
      expect(loginWith({ returnUrl: '/\\evil.com' })).toHaveBeenCalledWith('/tasks');
    });

    it('defaults to /tasks when absent', () => {
      expect(loginWith({})).toHaveBeenCalledWith('/tasks');
    });
  });
});
