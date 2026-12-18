import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SessionService } from './core/services/session.service';
import { SessionTimerComponent } from './features/session/components/session-timer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SessionTimerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  // Se instancia aquí para escuchar los cierres de sesión de otras pestañas.
  private readonly session = inject(SessionService);
}
