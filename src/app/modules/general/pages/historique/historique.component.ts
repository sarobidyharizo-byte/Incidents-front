import { Component, OnInit } from '@angular/core';
import { IncidentService } from '../../services/incident.service';
import { AccountService } from '../../services/account.service';
import { DataTableColumn } from '../../components/data-table/data-table.component';
import { FilterMenuOption } from '../../components/filter-menu/filter-menu.component';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.scss'],
})
export class HistoriqueComponent implements OnInit {
  historiqueColumns: DataTableColumn[] = [
    { key: 'dateHeure', label: 'DATE / HEURE', type: 'date' },
    { key: 'matricule', label: 'MATRICULE' },
    { key: 'action', label: 'ACTION', type: 'status' },
    { key: 'champ', label: 'CHAMP' },
    { key: 'ancienneValeur', label: 'ANCIENNE VALEUR' },
    { key: 'nouvelleValeur', label: 'NOUVELLE VALEUR' },
  ];
  incidents: any[] = [];
  historique: any[] = [];
  selectedIncidentId = '';
  searchQuery = '';
  loading = false;
  errorMessage = '';

  get incidentFilters(): FilterMenuOption[] {
    return this.incidents.map((incident, index) => ({
      value: String(incident.idIncident),
      label: `Incident ${index + 1} - ${incident.objet}`,
    }));
  }

  constructor(
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.errorMessage = '';
    const matricule = this.accountService.getMatricule();
    if (!matricule) {
      this.incidents = [];
      this.errorMessage = 'Impossible de déterminer le matricule de l’utilisateur.';
      return;
    }
    this.incidentService.getIncidentsByProfile(matricule).subscribe(
      (response) => {
        this.incidents = Array.isArray(response) ? response : [];
        if (this.incidents.length) {
          this.selectedIncidentId = this.incidents[0].idIncident;
          this.loadHistorique(this.selectedIncidentId);
        }
      },
      (error) => {
        this.incidents = [];
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des incidents impossible');
      }
    );
  }

  loadHistorique(idIncident: string): void {
    if (!idIncident) {
      this.historique = [];
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.incidentService.getHistorique(idIncident).subscribe(
      (response) => {
        this.historique = Array.isArray(response) ? response : [];
        this.loading = false;
      },
      (error) => {
        this.historique = [];
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement de l’historique impossible');
        this.loading = false;
      }
    );
  }
}
