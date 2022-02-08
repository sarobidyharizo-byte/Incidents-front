import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { AccountService } from '../services/account.service';

@Injectable({ providedIn: 'root' })
export class ApiInterceptor implements HttpInterceptor {
  constructor(private account: AccountService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (!request.url.includes('access-token')) {
      request = request.clone({
        headers: request.headers.set(
          'Authorization',
          `Bearer ${this.account.getToken()}`
        ),
      });
      return next.handle(request).pipe<any>(
        catchError((err: HttpErrorResponse) => {
          if (err.status === 401) {
            this.account.logout();
            return throwError(err);
          }
          return next.handle(request);
        })
      );
    } else {
      return next.handle(request);
    }
  }
}
