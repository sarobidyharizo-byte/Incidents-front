import { Component, OnInit } from '@angular/core';
import { DataTableColumn } from '../../components/data-table/data-table.component';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';
import { RecurrenceService } from '../../services/recurrence.service';

@Component({
  selector: 'app-recurrences',
  templateUrl: './recurrences.component.html',
  styleUrls: ['./recurrences.component.scss'],
})
export class RecurrencesComponent implements OnInit {
  onglet: 'groupes' | 'lies' = 'groupes';
  searchQuery = '';
  loading = false;
  errorMessage = '';

  sensibilites = [
    { libelle: 'Large', seuil: 0.3 },
    { libelle: 'Normale', seuil: 0.45 },
    { libelle: 'Stricte', seuil: 0.6 },
  ];
  seuil = 0.45;

  groupes: any[] = [];
  groupesAffiches: any[] = [];
  incidentsLies: any[] = [];

  columns: DataTableColumn[] = [
    { key: 'numeroIncident', label: 'N° TICKET' },
    { key: 'objet', label: 'OBJET' },
    { key: 'incidentParent.numeroIncident', label: 'RÉCURRENCE DE' },
    { key: 'application.nom', label: 'APPLICATION' },
    { key: 'statut.libelle', label: 'STATUT', type: 'status', fallbackKey: 'statut.codeStatut' },
    { key: 'dateCreation', label: 'DATE', type: 'date' },
  ];

  constructor(
    private recurrenceService: RecurrenceService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.errorMessage = '';
    let terminees = 0;
    const fin = () => {
      terminees += 1;
      if (terminees === 2) {
        this.loading = false;
      }
    };

    this.recurrenceService.listerGroupes(this.seuil, 2).subscribe(
      (items) => {
        this.groupes = (Array.isArray(items) ? items : []).map((groupe) => ({ ...groupe, ouvert: false }));
        this.filtrer(this.searchQuery);
        fin();
      },
      (error) => {
        this.groupes = [];
        this.filtrer(this.searchQuery);
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des récurrences impossible');
        fin();
      }
    );

    const matricule = this.accountService.getMatricule();
    if (!matricule) {
      this.incidentsLies = [];
      fin();
      return;
    }
    this.incidentService.getIncidentsByProfile(matricule).subscribe(
      (items) => {
        this.incidentsLies = (Array.isArray(items) ? items : []).filter((incident) => incident.incidentParent);
        fin();
      },
      (error) => {
        this.incidentsLies = [];
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des incidents liés impossible');
        fin();
      }
    );
  }

  choisirOnglet(onglet: 'groupes' | 'lies'): void {
    this.onglet = onglet;
  }

  choisirSensibilite(seuil: number): void {
    if (seuil !== this.seuil) {
      this.seuil = seuil;
      this.charger();
    }
  }

  filtrer(terme: string): void {
    this.searchQuery = terme || '';
    const recherche = this.searchQuery.trim().toLowerCase();
    if (!recherche) {
      this.groupesAffiches = this.groupes;
      return;
    }
    this.groupesAffiches = this.groupes.filter((groupe) => {
      const texte = [groupe.objetReference, groupe.descriptionReference]
        .concat((groupe.incidents || []).map((i: any) => (i.numeroIncident || '') + ' ' + (i.objet || '')))
        .join(' ')
        .toLowerCase();
      return texte.indexOf(recherche) >= 0;
    });
  }

  basculer(groupe: any): void {
    groupe.ouvert = !groupe.ouvert;
  }
}