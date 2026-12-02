import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


@Injectable({
  providedIn: 'root',
})
export class RechercheService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}


  rechercher(criteres: any): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/incidents/recherche`, criteres);
  }

  listerStatuts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/statuts`);
  }
}