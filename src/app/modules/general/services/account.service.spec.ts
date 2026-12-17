import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { AccountService } from './account.service';

describe('AccountService', () => {
  let service: AccountService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
    });
    service = TestBed.inject(AccountService);
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('ignores the selected demo account when simple login is disabled', () => {
    localStorage.setItem('demo_matricule', 'R001');
    sessionStorage.setItem('matricule_simple', 'S001');

    expect(service.getMatricule()).toBeNull();
  });

  it('ignores the session demo matricule when simple login is disabled', () => {
    sessionStorage.setItem('matricule_simple', 'S001');

    expect(service.getMatricule()).toBeNull();
  });
});
