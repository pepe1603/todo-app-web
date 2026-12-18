import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
});
