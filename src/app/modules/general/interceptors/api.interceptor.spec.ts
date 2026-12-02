import { HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ApiInterceptor } from './api.interceptor';
import { AccountService } from '../services/account.service';

describe('ApiInterceptor', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [ApiInterceptor],
    })
  );

  it('should be created', () => {
    const interceptor: ApiInterceptor = TestBed.inject(ApiInterceptor);
    expect(interceptor).toBeTruthy();
  });

  it('uses the stored matricule before the user profile is loaded', () => {
    const account = TestBed.inject(AccountService);
    spyOn(account, 'getMatricule').and.returnValue('MAT001');
    const request = new HttpRequest('GET', '/api/profils/MAT001');
    const next: HttpHandler = {
      handle: (outgoing) => {
        expect(outgoing.headers.get('utilisateur')).toBe('MAT001');
        return of(new HttpResponse());
      },
    };

    TestBed.inject(ApiInterceptor).intercept(request, next).subscribe();
  });
});
