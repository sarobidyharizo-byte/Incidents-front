import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../model/user';
import { AccountService } from '../services/account.service';

@Injectable({
  providedIn: 'root',
})
export class AppGuard implements CanActivate {
  constructor(private router: Router, private account: AccountService) {}
  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    let data = sessionStorage.getItem('user');
    if (data != null) {
      //si session present=>poursuivre
      return true;
    } else {
      //session venant de principal
      if (
        route.queryParams.tkn &&
        this.account.decodeUserInfo(route.queryParams.tkn) != null
      ) {
        //get new token from the server because the token that came from principal
        //migth be expired
        this.account.getNewAccessToken(route.queryParams.tkn).subscribe(
          (res: any) => {
            sessionStorage.setItem('user', res.user.token);

            let userInput: User = {
              matricule: this.account.getMatricule(),
            };
            this.account.setFirstLogin(true);
            this.account.getAgentActif(userInput).subscribe(
              (res: any) => {
                this.account.setFirstLogin(false);
                this.account.setUser(res[0]);
                let routeTogo = '';
                for (let i = 0; i < route.url.length; i++) {
                  if (i == 0) routeTogo += route.url[i].path;
                  else routeTogo += '/' + route.url[i].path;
                }
                this.router.navigate([routeTogo]);
                return true;
              },
              (error) => {
                this.account.logout();
              }
            );
          },
          (error) => {
            this.account.logout();
          }
        );
      } else {
        this.account.logout();
      }
    }
    return false;
  }
}
