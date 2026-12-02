import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CommentaireService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  private base(idIncident: string): string {
    return `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/commentaires`;
  }

  listerPublics(idIncident: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.base(idIncident)}/publics`);
  }

  ajouter(idIncident: string, texte: string, auteurMatricule: string): Observable<any> {
    return this.http.post<any>(this.base(idIncident), { auteurMatricule, texte, interne: 'N' });
  }
}