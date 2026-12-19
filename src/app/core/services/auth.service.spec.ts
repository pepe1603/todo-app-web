import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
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

describe('AuthService.verifyOtp', () => {
  it('stores the session returned by the server, so a new account is signed in', () => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);
    const token = fakeJwt({ exp: inSeconds(600) });

    service.verifyOtp({ email: 'ana@test.dev', otp: '123456' }).subscribe();
    http.expectOne((r) => r.url.endsWith('/api/auth/verify')).flush({
      token, type: 'Bearer', userId: 7, email: 'ana@test.dev', fullName: 'Ana',
    });

    expect(localStorage.getItem('token')).toBe(token);
    expect(service.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('userId')).toBe('7');
    localStorage.clear();
  });
});
