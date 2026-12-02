import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class IncidentService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistiques/`);
  }

  getIncidents(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents`);
  }

  getIncidentsByProfile(matricule: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents/par-profil/${encodeURIComponent(matricule)}`);
  }

  getProfile(matricule: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/profils/${encodeURIComponent(matricule)}`);
  }

  getSupportProfiles(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/profils/par-profil/S`);
  }

  getApplications(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/applications/actifs`);
  }

  getModules(idApplication: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/applications/${encodeURIComponent(idApplication)}/modules`);
  }

  getSections(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/sections/actifs`);
  }

  getPriorities(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/priorites`);
  }

  getServices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/services`);
  }

  createIncident(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/incidents`, payload);
  }

  changeStatus(idIncident: string, status: string, matricule: string): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/statut/${encodeURIComponent(status)}`,
      null,
      { params: { matricule } }
    );
  }

  assignIncident(idIncident: string, payload: { agentMatricule: string; affectePar: string; motif: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/affectations`, payload);
  }

  getSolution(idIncident: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/solution`);
  }

  saveSolution(idIncident: string, payload: {
    diagnostic: string;
    actionEffectuee: string;
    description: string;
    resultatTest: string;
    commentaireTechnique: string;
    agentMatricule: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/solution`, payload);
  }

  closeIncident(idIncident: string, matricule: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/cloturer`, { matricule });
  }

  reopenIncident(idIncident: string, payload: {
    motifReouverture: string;
    matricule: string;
    commentaire: string;
    dateReapparition: string;
    descriptionNouveauProbleme: string;
  }): Observable<any> {
    return this.http.put(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/rouvrir`, payload);
  }

  getComments(idIncident: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/commentaires`);
  }

  addComment(idIncident: string, payload: { auteurMatricule: string; texte: string; interne: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/commentaires`, payload);
  }

  uploadAttachment(idIncident: string, file: File, auteurMatricule: string): Observable<any> {
    const formData = new FormData();
    formData.append('fichier', file);
    return this.http.post(
      `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/pieces-jointes`,
      formData,
      { params: { auteurMatricule } }
    );
  }

  getHistorique(idIncident: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/historique`);
  }

  getIncidentRecurrents(idIncident: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/incidents/${idIncident}/recurrents`);
  }

 getSuggestions(idIncident: string, seuil: number = 0.2): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/recurrents/suggestions`,
      { params: { seuil: String(seuil) } }
    );
  }

  rattacherConnaissance(idIncident: string, idConnaissance: string, matricule: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/rattacher/${encodeURIComponent(idConnaissance)}`,
      {},
      { params: { matricule } }
    );
  }

  lierIncidentParent(idIncident: string, idParent: string, matricule: string): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}/parent/${encodeURIComponent(idParent)}`,
      {},
      { params: { matricule } }
    );
  }

  creerFicheDepuisIncident(idIncident: string, matricule: string): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/connaissances/depuis-incident/${encodeURIComponent(idIncident)}`,
      {},
      { params: { matricule } }
    );
  }

  getErrorMessage(error: HttpErrorResponse, action: string): string {
    if (error.status === 0) {
      return `API incidents injoignable (${this.apiUrl}). Vérifiez que le backend Spring et sa base Oracle sont démarrés.`;
    }
    const detail = error.error?.message || error.error?.error;
    return detail ? `${action} : ${detail}` : `${action} (HTTP ${error.status}).`;
  }
}
