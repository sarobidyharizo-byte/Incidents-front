import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdministrationService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}
  listerProfils(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/profils`);
  }

  creerProfil(profil: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/profils`, profil);
  }

  modifierProfil(matricule: string, profil: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/profils/${encodeURIComponent(matricule)}`, profil);
  }

 
  listerResponsables(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/responsables`);
  }

  creerResponsable(idApplication: string, matricule: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/responsables`, {}, { params: { idApplication, matricule } });
  }

   terminerResponsable(idApplication: string, matricule: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/responsables/cloturer`, {}, { params: { idApplication, matricule } });
  }
}