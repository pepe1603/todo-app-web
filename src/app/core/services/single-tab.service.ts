import { Injectable, OnDestroy, signal } from '@angular/core';

type Msg = { type: 'hello' | 'active' | 'takeover'; id: string };

const CHANNEL = 'todo-app-single-tab';
/** Tiempo que una pestaña nueva espera a que otra ya abierta le conteste. */
const CHECK_MS = 250;

/**
 * La aplicación solo se usa en una ventana del navegador a la vez (como WhatsApp Web).
 * Al abrirse, cada pestaña pregunta si hay otra activa; si la hay, queda bloqueada hasta que
 * el usuario pulse "Usar aquí", que bloquea a la otra. No guarda nada en disco: si el navegador
 * se cierra mal no queda ningún bloqueo falso. Solo vale entre pestañas del mismo navegador.
 */
@Injectable({ providedIn: 'root' })
export class SingleTabService implements OnDestroy {
  private readonly id = crypto.randomUUID();
  private readonly channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CHANNEL);
  private state: 'checking' | 'active' | 'blocked' = 'checking';
  private lostTie = false;

  /** true = esta ventana está en pausa porque la app está abierta en otra. */
  readonly blocked = signal(false);

  constructor() {
    if (!this.channel) {
      this.state = 'active'; // sin BroadcastChannel no se puede coordinar: se deja usar
      return;
    }
    this.channel.onmessage = (e: MessageEvent<Msg>) => this.onMessage(e.data);
    this.send('hello');
    setTimeout(() => {
      if (this.state === 'checking') this.lostTie ? this.block() : (this.state = 'active');
    }, CHECK_MS);
  }

  /** "Usar aquí": esta ventana pasa a ser la activa y la otra se bloquea. */
  useHere(): void {
    this.state = 'active';
    this.blocked.set(false);
    this.send('takeover');
  }

  ngOnDestroy(): void {
    this.channel?.close();
  }

  private onMessage(m: Msg): void {
    if (m.id === this.id) return;
    if (m.type === 'hello') {
      if (this.state === 'active') this.send('active');
      // Dos pestañas que se abren a la vez: gana la de id menor, la otra se bloquea. Quien gana avisa
      // con 'active' porque el hello de la otra pudo salir antes de que este canal existiera.
      else if (this.state === 'checking') m.id < this.id ? (this.lostTie = true) : this.send('active');
    } else if (m.type === 'active' && this.state === 'checking') {
      this.block();
    } else if (m.type === 'takeover' && this.state !== 'blocked') {
      this.block();
    }
  }

  private block(): void {
    this.state = 'blocked';
    this.blocked.set(true);
  }

  private send(type: Msg['type']): void {
    this.channel?.postMessage({ type, id: this.id } satisfies Msg);
  }
}
