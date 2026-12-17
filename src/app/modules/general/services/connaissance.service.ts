import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ConnaissanceService {
  private readonly apiUrl = `${environment.INCIDENT_API}/connaissances`;

  constructor(private http: HttpClient) {}

  lister(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  creer(fiche: any, idApplication: string): Observable<any> {
    return this.http.post<any>(this.apiUrl, fiche, { params: { idApplication } });
  }

  modifier(idConnaissance: string, fiche: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${encodeURIComponent(idConnaissance)}`, fiche);
  }

  suggererMotsCles(contenu: { titre?: string; probleme?: string; cause?: string; solution?: string }): Observable<string[]> {
    return this.http.post<string[]>(`${this.apiUrl}/suggerer-mots-cles`, contenu);
  }

   rechercher(terme: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/recherche`, { params: { terme } });
  }
}