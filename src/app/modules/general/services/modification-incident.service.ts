import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ModificationIncidentService {
  private readonly apiUrl = environment.INCIDENT_API;

  constructor(private http: HttpClient) {}

  modifier(idIncident: string, modification: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/incidents/${encodeURIComponent(idIncident)}`, modification);
  }
}