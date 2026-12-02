import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RecurrenceService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  /** seuil : ressemblance minimale (0 à 1) ; minimumOccurrences : taille minimale d'un groupe. */
  listerGroupes(seuil: number, minimumOccurrences: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents/recurrents/groupes`, {
      params: { seuil: String(seuil), minimumOccurrences: String(minimumOccurrences) },
    });
  }
}