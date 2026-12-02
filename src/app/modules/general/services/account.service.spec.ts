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

  it('uses the selected demo account when session storage has a different matricule', () => {
    localStorage.setItem('demo_matricule', 'R001');
    sessionStorage.setItem('matricule_simple', 'S001');

    expect(service.getMatricule()).toBe('R001');
  });

  it('uses the session demo matricule when no selected account is stored', () => {
    sessionStorage.setItem('matricule_simple', 'S001');

    expect(service.getMatricule()).toBe('S001');
  });
});
