import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { ProfileGuard } from './profile.guard';
import { AccountService } from '../services/account.service';
import { IncidentService } from '../services/incident.service';

describe('ProfileGuard', () => {
  let guard: ProfileGuard;
  let account: AccountService;
  let incidentService: IncidentService;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [ProfileGuard],
    });
    guard = TestBed.inject(ProfileGuard);
    account = TestBed.inject(AccountService);
    incidentService = TestBed.inject(IncidentService);
    router = TestBed.inject(Router);
  });

  function routeFor(profiles: string[]): ActivatedRouteSnapshot {
    const route = new ActivatedRouteSnapshot();
    route.data = { profiles };
    return route;
  }

  it('redirects the default support account away from an R-only route', (done) => {
    spyOn(account, 'getMatricule').and.returnValue('S001');
    spyOn(incidentService, 'getProfile').and.returnValue(of({ actif: 'O', profil: 'S' }));

    guard.canActivate(routeFor(['R'])).subscribe((result) => {
      expect(result instanceof UrlTree).toBeTrue();
      if (result instanceof UrlTree) {
        expect(router.serializeUrl(result)).toBe('/general/support');
      }
      done();
    });
  });

  it('allows an active R account on an R-only route', (done) => {
    spyOn(account, 'getMatricule').and.returnValue('R001');
    spyOn(incidentService, 'getProfile').and.returnValue(of({ actif: 'O', profil: 'R' }));

    guard.canActivate(routeFor(['R'])).subscribe((result) => {
      expect(result).toBeTrue();
      done();
    });
  });
});
