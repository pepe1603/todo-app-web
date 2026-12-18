import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

const fakeJwt = (payload: object) => `h.${btoa(JSON.stringify(payload)).replace(/=/g, '')}.s`;
const inSeconds = (s: number) => Math.floor(Date.now() / 1000) + s;

describe('AuthService.isAuthenticated', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => localStorage.clear());

  it('is false without a token', () => {
    expect(service.isAuthenticated()).toBe(false);
  });

  it('is true with a token that has not expired', () => {
    localStorage.setItem('token', fakeJwt({ exp: inSeconds(600) }));
    expect(service.isAuthenticated()).toBe(true);
  });

  it('is false and clears the stale session when the token has expired', () => {
    localStorage.setItem('token', fakeJwt({ exp: inSeconds(-5) }));
    localStorage.setItem('userEmail', 'ana@test.dev');
    expect(service.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('userEmail')).toBeNull();
  });

  it('is false for an unreadable token', () => {
    localStorage.setItem('token', 'basura');
    expect(service.isAuthenticated()).toBe(false);
  });
});
