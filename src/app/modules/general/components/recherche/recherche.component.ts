import { Component, OnInit } from '@angular/core';
import { DataTableColumn } from '../../components/data-table/data-table.component';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';
import { RechercheService } from '../../services/recherche.service';


@Component({
  selector: 'app-recherche',
  templateUrl: './recherche.component.html',
  styleUrls: ['./recherche.component.scss'],
})
export class RechercheComponent implements OnInit {
  profil = '';
  matricule = '';
  statuts: any[] = [];
  applications: any[] = [];
  services: any[] = [];

  critere = this.critereVide();
  resultats: any[] = [];
  recherchee = false;
  loading = false;
  errorMessage = '';
  searchQuery = '';

  showDetail = false;
  incidentSelectionne: any = null;

  columns: DataTableColumn[] = [
    { key: 'numeroIncident', label: 'N° TICKET' },
    { key: 'objet', label: 'OBJET' },
    { key: 'application.nom', label: 'APPLICATION' },
    { key: 'declarantMatricule', label: 'DÉCLARANT' },
    { key: 'priorite.libelle', label: 'PRIORITÉ', type: 'priority' },
    { key: 'statut.libelle', label: 'STATUT', type: 'status', fallbackKey: 'statut.codeStatut' },
    { key: 'dateCreation', label: 'DATE', type: 'date' },
    { key: 'actions', label: 'ACTIONS', type: 'action', actionLabel: 'Ouvrir' },
  ];

  constructor(
    private rechercheService: RechercheService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  /** Le déclarant n'a pas de filtre « déclarant » : il ne voit que ses incidents. */
  get peutFiltrerDeclarant(): boolean {
    return this.profil === 'R' || this.profil === 'S';
  }

  get nbCriteres(): number {
    const c = this.critere;
    return [c.numero, c.codeStatut, c.idApplication, c.serviceCode, c.declarantMatricule, c.dateDebut, c.dateFin].filter(
      (valeur) => !!valeur && String(valeur).trim() !== ''
    ).length;
  }

  ngOnInit(): void {
    const matricule = this.accountService.getMatricule();
    this.matricule = matricule ? String(matricule) : '';

    this.rechercheService.listerStatuts().subscribe((items) => (this.statuts = items || []), () => (this.statuts = []));
    this.incidentService.getApplications().subscribe((items) => (this.applications = items || []), () => (this.applications = []));
    this.incidentService.getServices().subscribe((items) => (this.services = items || []), () => (this.services = []));

    if (!this.matricule) {
      this.rechercher();
      return;
    }
    this.incidentService.getProfile(this.matricule).subscribe(
      (profil) => {
        this.profil = profil && profil.profil ? profil.profil : '';
        this.rechercher();
      },
      () => {
        this.profil = '';
        this.rechercher();
      }
    );
  }

  rechercher(): void {
    this.loading = true;
    this.errorMessage = '';

    const c = this.critere;
    const criteres: any = {};
    if (c.numero.trim()) { criteres.numero = c.numero.trim(); }
    if (c.codeStatut) { criteres.codeStatut = c.codeStatut; }
    if (c.idApplication) { criteres.idApplication = c.idApplication; }
    if (c.serviceCode) { criteres.serviceCode = c.serviceCode; }
    if (c.dateDebut) { criteres.dateDebut = new Date(c.dateDebut + 'T00:00:00').toISOString(); }
    if (c.dateFin) { criteres.dateFin = new Date(c.dateFin + 'T23:59:59.999').toISOString(); }

    if (!this.peutFiltrerDeclarant) {
      criteres.declarantMatricule = this.matricule;
    } else if (c.declarantMatricule.trim()) {
      criteres.declarantMatricule = c.declarantMatricule.trim();
    }

    this.rechercheService.rechercher(criteres).subscribe(
      (items) => {
        let liste = Array.isArray(items) ? items : [];
        if (this.profil === 'S') {
          liste = liste.filter((incident) => incident.agentTraitement === this.matricule);
        }
        this.resultats = liste;
        this.recherchee = true;
        this.loading = false;
      },
      (error) => {
        this.resultats = [];
        this.recherchee = true;
        this.loading = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'La recherche a échoué');
      }
    );
  }

  effacer(): void {
    this.critere = this.critereVide();
    this.searchQuery = '';
    this.rechercher();
  }

  voir(incident: any): void {
    this.incidentSelectionne = incident;
    this.showDetail = true;
  }

  fermerDetail(): void {
    this.showDetail = false;
    this.incidentSelectionne = null;
  }

  private critereVide() {
    return { numero: '', codeStatut: '', idApplication: '', serviceCode: '', declarantMatricule: '', dateDebut: '', dateFin: '' };
  }
}