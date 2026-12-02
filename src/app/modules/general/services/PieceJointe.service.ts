import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PieceJointeService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  private base(idIncident: string): string {
    return `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/pieces-jointes`;
  }

  lister(idIncident: string): Observable<any[]> {
    return this.http.get<any[]>(this.base(idIncident));
  }

  ajouter(idIncident: string, fichier: File, matricule: string): Observable<any> {
    const donnees = new FormData();
    donnees.append('fichier', fichier);
    donnees.append('auteurMatricule', matricule);
    return this.http.post<any>(this.base(idIncident), donnees);
  }

  telecharger(idIncident: string, idPieceJointe: string): Observable<Blob> {
    return this.http.get(`${this.base(idIncident)}/${encodeURIComponent(idPieceJointe)}/download`, {
      responseType: 'blob',
    });
  }

  supprimer(idIncident: string, idPieceJointe: string, matricule: string): Observable<void> {
    return this.http.delete<void>(`${this.base(idIncident)}/${encodeURIComponent(idPieceJointe)}`, {
      params: { matricule },
    });
  }
}