import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subscription, of, timer } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { AccountService } from './account.service';
import { environment } from 'src/environments/environment';

const API = `${environment.INCIDENT_API}/notifications`;

export interface NotificationDto {
  idNotification: string;
  incident?: { idIncident: string; numeroIncident?: string; objet?: string };
  destinataireMatricule: string;
  evenement: string; 
  canal: string;
  dateEnvoi: string;
  lue: 'O' | 'N';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nonLuesSubject = new BehaviorSubject<number>(0);
  private surveillance: Subscription | null = null;

  readonly nonLues$: Observable<number> = this.nonLuesSubject.asObservable();
  constructor(private http: HttpClient, private accountService: AccountService) {}

 
  private get matricule(): string {
    const m = this.accountService.getMatricule();
    return m ? String(m).trim() : '';
  }


  demarrerSurveillance(intervalleMs: number = 15000): void {
    this.arreterSurveillance();
    this.surveillance = timer(0, intervalleMs)
      .pipe(switchMap(() => this.compter()))
      .subscribe((n) => this.nonLuesSubject.next(n));
  }

  arreterSurveillance(): void {
    if (this.surveillance) {
      this.surveillance.unsubscribe();
      this.surveillance = null;
    }
  }

  rafraichirCompteur(): void {
    this.compter().subscribe((n) => this.nonLuesSubject.next(n));
  }

  lister(): Observable<NotificationDto[]> {
    if (!this.matricule) {
      return of([]);
    }
    return this.http.get<NotificationDto[]>(
      `${API}/par-destinataire/${encodeURIComponent(this.matricule)}`
    );
  }

  marquerLue(idNotification: string): Observable<NotificationDto> {
    return this.http
      .put<NotificationDto>(`${API}/${encodeURIComponent(idNotification)}/lue`, {})
      .pipe(tap(() => this.rafraichirCompteur()));
  }

  private compter(): Observable<number> {
    if (!this.matricule) {
      return of(0);
    }
    return this.http
      .get<{ count: number }>(`${API}/non-lues/${encodeURIComponent(this.matricule)}/count`)
      .pipe(
        map((r) => r.count),
        catchError(() => of(this.nonLuesSubject.value))
      );
  }
}