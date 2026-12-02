import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { IncidentService } from '../../services/incident.service';


@Component({
  selector: 'app-solution-declarant',
  templateUrl: './solution-declarant.component.html',
  styleUrls: ['./solution-declarant.component.scss'],
})
export class SolutionDeclarantComponent implements OnChanges {
  @Input() idIncident = '';
  @Input() incident: any = null;

  solution: any = null;
  chargement = false;
  erreur = '';

  constructor(private incidentService: IncidentService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['idIncident']) {
      this.charger();
    }
  }

  private charger(): void {
    this.solution = null;
    this.erreur = '';
    if (!this.idIncident) {
      return;
    }
    this.chargement = true;
    this.incidentService.getSolution(this.idIncident).subscribe(
      (solution) => {
        this.solution = solution || null; 
        this.chargement = false;
      },
      (error) => {
        this.chargement = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Chargement de la solution impossible');
      }
    );
  }

 get termine(): boolean {
    const code = this.incident && this.incident.statut ? this.incident.statut.codeStatut : '';
    return code === 'RESOLU' || code === 'CLOTURE';
  }

  get solutionVisible(): boolean {
    return !!this.solution && this.termine;
  }

  get ficheRattachee(): any {
    return this.incident ? this.incident.connaissance : null;
  }
}