import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  UrlTree,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AccountService } from '../services/account.service';
import { IncidentService } from '../services/incident.service';

@Injectable({
  providedIn: 'root',
})
export class ProfileGuard implements CanActivate {
  constructor(
    private router: Router,
    private account: AccountService,
    private incidentService: IncidentService
  ) {}

  canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
    const matricule = this.account.getMatricule();
    if (!matricule) {
      return of(this.router.createUrlTree(['/general/acces-refuse'], { queryParams: { erreur: 'profil' } }));
    }

    return this.incidentService.getProfile(matricule).pipe(
      map((profile) => {
        const allowedProfiles: string[] = route.data.profiles || [];
        if (profile?.actif === 'O' && allowedProfiles.includes(profile?.profil)) {
          return true;
        }
        if (profile?.actif === 'O' && profile?.profil === 'D') {
          return this.router.createUrlTree(['/general/incidents']);
        }
        if (profile?.actif === 'O' && profile?.profil === 'S') {
          return this.router.createUrlTree(['/general/support']);
        }
        if (profile?.actif === 'O' && profile?.profil === 'R') {
          return this.router.createUrlTree(['/general/dashboard']);
        }
        return this.router.createUrlTree(['/general/acces-refuse']);
      }),
      catchError(() => of(this.router.createUrlTree(
        ['/general/acces-refuse'],
        { queryParams: { erreur: 'profil' } }
      )))
    );
  }
}
