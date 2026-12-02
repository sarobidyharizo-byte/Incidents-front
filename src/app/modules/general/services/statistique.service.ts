import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root',
})
export class StatistiqueService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  /** Total, nouveaux, en cours, résolus, clôturés et taux de résolution d'une application. */
  parApplication(idApplication: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/statistiques/par-application/${encodeURIComponent(idApplication)}`);
  }
}