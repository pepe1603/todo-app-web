import { SingleTabService } from './single-tab.service';

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));

/** Cada instancia hace de "pestaña": comparten el canal igual que varias ventanas del navegador. */
describe('SingleTabService (una sola ventana)', () => {
  const tabs: SingleTabService[] = [];
  const open = () => {
    const t = new SingleTabService();
    tabs.push(t);
    return t;
  };
  afterEach(() => tabs.splice(0).forEach((t) => t.ngOnDestroy()));

  it('the first window is usable', async () => {
    const a = open();
    await wait();
    expect(a.blocked()).toBe(false);
  });

  it('a second window is paused while the first one is active', async () => {
    const a = open();
    await wait();
    const b = open();
    await wait();
    expect(a.blocked()).toBe(false);
    expect(b.blocked()).toBe(true);
  });

  it('"Usar aquí" moves the app to this window and pauses the other one', async () => {
    const a = open();
    await wait();
    const b = open();
    await wait();

    b.useHere();
    await wait(100);

    expect(b.blocked()).toBe(false);
    expect(a.blocked()).toBe(true);
  });

  it('two windows opened at the same time never leave both active', async () => {
    const a = open();
    const b = open();
    await wait();
    expect([a.blocked(), b.blocked()].filter(Boolean).length).toBe(1);
  });
});
