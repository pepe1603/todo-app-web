import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing">
      <header class="topbar">
        <a class="brand" routerLink="/" aria-label="Todo App, inicio">
          <svg class="brand-icon" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="rgba(255,255,255,0.2)" />
            <path d="M18 33l9 9 19-21" fill="none" stroke="#fff" stroke-width="7"
                  stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Todo App</span>
        </a>
      </header>

      <main>
        <section class="hero">
          <h1>Organiza tus tareas.<br />Cumple tus metas.</h1>
          <p class="lead">
            Crea tus tareas, sigue su progreso paso a paso y no dejes que se te pase ninguna fecha límite.
          </p>
          <div class="cta">
            @if (loggedIn()) {
              <a class="btn btn-light btn-lg" routerLink="/tasks">Ir a mis tareas</a>
            } @else {
              <a class="btn btn-light btn-lg" routerLink="/auth/login">Iniciar sesión</a>
              <a class="btn btn-outline btn-lg" routerLink="/auth/register">Crear cuenta</a>
            }
          </div>
        </section>

        <section class="features" aria-label="Qué puedes hacer">
          <article class="card">
            <h2>Seguimiento por estados</h2>
            <p>Pendiente, en progreso, completada o cancelada, con transiciones que mantienen tu lista coherente.</p>
          </article>
          <article class="card">
            <h2>Fechas límite</h2>
            <p>Mira cuántos días te quedan y cuáles de tus tareas ya están vencidas.</p>
          </article>
          <article class="card">
            <h2>Estadísticas</h2>
            <p>Un resumen de tu avance con el porcentaje de tareas completadas.</p>
          </article>
          <article class="card">
            <h2>Tus tareas son privadas</h2>
            <p>Verificación de tu email y sesión protegida: solo tú ves y modificas tus tareas.</p>
          </article>
        </section>
      </main>

      <footer class="footer">Hecho con Angular y Spring Boot</footer>
    </div>
  `,
  styles: [
    `
      .landing {
        min-height: 100vh;
        min-height: 100dvh;
        display: flex;
        flex-direction: column;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      }

      .topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 0.6rem;
        color: #fff;
        text-decoration: none;
        font-weight: 700;
        font-size: 1.15rem;
      }

      .brand-icon {
        width: 36px;
        height: 36px;
      }

      main {
        flex: 1;
        width: 100%;
        max-width: 1000px;
        margin: 0 auto;
        padding: 0 1.5rem 2rem;
        box-sizing: border-box;
      }

      .hero {
        text-align: center;
        padding: 3rem 0 2.5rem;
      }

      h1 {
        font-size: clamp(2rem, 6vw, 3.4rem);
        line-height: 1.15;
        margin: 0 0 1rem;
      }

      .lead {
        font-size: clamp(1rem, 2.5vw, 1.25rem);
        max-width: 560px;
        margin: 0 auto 2rem;
        opacity: 0.92;
      }

      .cta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        justify-content: center;
      }

      .btn {
        display: inline-block;
        padding: 0.6rem 1.2rem;
        border-radius: 8px;
        font-weight: 600;
        text-decoration: none;
        border: 2px solid transparent;
        transition: transform 0.1s ease, background 0.15s ease;
      }

      .btn:hover {
        transform: translateY(-1px);
      }

      .btn:focus-visible {
        outline: 3px solid #fff;
        outline-offset: 2px;
      }

      .btn-lg {
        padding: 0.85rem 1.8rem;
        font-size: 1.05rem;
      }

      .btn-light {
        background: #fff;
        color: #5a4bb0;
      }


      .btn-outline {
        border-color: #fff;
        color: #fff;
      }

      .btn-outline:hover {
        background: rgba(255, 255, 255, 0.15);
      }

      .features {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 1rem;
      }

      .card {
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 12px;
        padding: 1.25rem;
      }

      .card h2 {
        font-size: 1.1rem;
        margin: 0 0 0.5rem;
      }

      .card p {
        margin: 0;
        opacity: 0.92;
        line-height: 1.45;
      }

      .footer {
        text-align: center;
        padding: 1.25rem;
        font-size: 0.9rem;
        opacity: 0.8;
      }
    `,
  ],
})
export class LandingComponent {
  /** Sesión activa y sin caducar (reactivo: cambia al renovar, cerrar o vencer la sesión). */
  protected readonly loggedIn = inject(SessionService).loggedIn;
}
