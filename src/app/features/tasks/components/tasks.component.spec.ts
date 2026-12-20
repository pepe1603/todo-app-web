import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { TasksComponent } from './tasks.component';

@Component({ template: '' })
class LoginStub {}

/** JWT de prueba con caducidad futura: SessionService borra la sesión si no puede leer `exp`. */
const fakeJwt = () => {
  const b64 = (o: object) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${b64({ alg: 'HS256' })}.${b64({ sub: 'ana@test.dev', exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;
};

describe('TasksComponent', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<TasksComponent>>;
  let http: HttpTestingController;
  const el = () => fixture.nativeElement as HTMLElement;
  const button = (text: string) =>
    [...el().querySelectorAll('button')].find((b) => b.textContent?.includes(text)) as HTMLButtonElement;
  const click = (text: string) => {
    button(text).click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    localStorage.clear();
    const token = fakeJwt();
    localStorage.setItem('token', token);
    localStorage.setItem('userFullName', 'Ana Pérez');
    localStorage.setItem('userEmail', 'ana@test.dev');
    await TestBed.configureTestingModule({
      imports: [TasksComponent],
      providers: [provideRouter([{ path: 'auth/login', component: LoginStub }]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TasksComponent);
    fixture.detectChanges();
    http.expectOne((r) => r.url.endsWith('/api/tasks') && r.method === 'GET').flush([]);
    http
      .expectOne((r) => r.url.endsWith('/api/tasks/stats'))
      .flush({ total: 5, pending: 2, inProgress: 1, completed: 1, cancelled: 1, overdue: 1, completionRate: 20 });
    fixture.detectChanges();
  });

  afterEach(() => localStorage.clear());

  it('welcome banner shows the name, email and a summary of the tasks', () => {
    const banner = el().querySelector('.welcome-banner') as HTMLElement;
    expect(banner.textContent).toContain('¡Bienvenido, Ana Pérez!');
    expect(banner.textContent).toContain('ana@test.dev');
    expect(banner.textContent).toContain('Tienes 2 pendientes, 1 en progreso, 1 vencida.');
    expect(banner.querySelector('.welcome-avatar')?.textContent?.trim()).toBe('AP');
  });

  it('"Cerrar Sesión" asks first and does not log out until confirmed', () => {
    click('Cerrar Sesión');
    expect(el().querySelector('.modal-logout')).not.toBeNull();
    http.expectNone((r) => r.url.endsWith('/api/auth/logout'));
    expect(localStorage.getItem('token')).not.toBeNull();

    click('Cancelar');
    expect(el().querySelector('.modal-logout')).toBeNull();
    expect(localStorage.getItem('token')).not.toBeNull();
  });

  it('confirming the logout modal closes the session on this device', () => {
    click('Cerrar Sesión');
    (el().querySelector('.modal-logout .btn-confirm') as HTMLButtonElement).click();
    http.expectOne((r) => r.url.endsWith('/api/auth/logout')).flush(null, { status: 204, statusText: 'No Content' });
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('the two logout modals are visibly different (class, icon and wording)', () => {
    click('Cerrar Sesión');
    const single = el().querySelector('.modal-logout') as HTMLElement;
    expect(single.querySelector('.icon-info')).not.toBeNull();
    expect(single.textContent).toContain('solo en este dispositivo');
    click('Cancelar');

    click('Cerrar en todos los dispositivos');
    const all = el().querySelector('.modal-logout-all') as HTMLElement;
    expect(all.querySelector('.icon-danger')).not.toBeNull();
    expect(all.textContent).toContain('cualquier otro dispositivo');
    expect(el().querySelector('.modal-logout')).toBeNull();
  });
});
