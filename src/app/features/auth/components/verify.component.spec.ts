import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { VerifyComponent } from './verify.component';

describe('VerifyComponent', () => {
  it('the "back to login" link really navigates (has an href)', async () => {
    await TestBed.configureTestingModule({
      imports: [VerifyComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(VerifyComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const link = (fixture.nativeElement as HTMLElement).querySelector('a.auth-link, p.auth-link a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/auth/login');
  });
});
