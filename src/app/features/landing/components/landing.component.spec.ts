import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LandingComponent } from './landing.component';

describe('LandingComponent', () => {
  it('shows the welcome screen with login and register buttons', async () => {
    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(LandingComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('h1')?.textContent).toContain('Organiza tus tareas');
    const hrefs = Array.from(el.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('/auth/login');
    expect(hrefs).toContain('/auth/register');
    const loginLinks = Array.from(el.querySelectorAll('a')).filter((a) =>
      a.textContent?.includes('Iniciar sesión'),
    );
    expect(loginLinks.length).toBe(1); // sin botón de login duplicado
  });
});
