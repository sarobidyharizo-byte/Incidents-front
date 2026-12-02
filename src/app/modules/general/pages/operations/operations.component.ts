import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { DataTableColumn, DataTableFilter } from '../../components/data-table/data-table.component';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';

type WorkflowAction = 'assignment' | 'solution' | 'comment' | 'reopen' | 'close' | 'resolve' | '';

@Component({
  selector: 'app-operations',
  templateUrl: './operations.component.html',
  styleUrls: ['./operations.component.scss'],
})
export class OperationsComponent implements OnInit {
  columns: DataTableColumn[] = [
    { key: 'objet', label: 'OBJET' },
    { key: 'application.nom', label: 'APPLICATION' },
    { key: 'declarantMatricule', label: 'DÉCLARANT' },
    { key: 'agentTraitement', label: 'AGENT AFFECTÉ' },
    { key: 'priorite.libelle', label: 'PRIORITÉ', type: 'priority' },
    { key: 'statut.libelle', label: 'STATUT', type: 'status', fallbackKey: 'statut.codeStatut' },
    { key: 'dateCreation', label: 'DATE', type: 'date' },
    { key: 'idIncident', label: 'ACTIONS', type: 'actions' },
  ];
  historyColumns: DataTableColumn[] = [
    { key: 'dateHeure', label: 'DATE / HEURE', type: 'date' },
    { key: 'matricule', label: 'MATRICULE' },
    { key: 'action', label: 'ACTION', type: 'status' },
    { key: 'champ', label: 'CHAMP' },
    { key: 'ancienneValeur', label: 'ANCIENNE VALEUR' },
    { key: 'nouvelleValeur', label: 'NOUVELLE VALEUR' },
  ];

  role: 'S' | 'R' = 'S';
  profile: any = null;
  incidents: any[] = [];
  supportProfiles: any[] = [];
  stats: any = null;
  comments: any[] = [];
  history: any[] = [];
  filters: DataTableFilter[] = [];
  selectedIncident: any = null;
  selectedSolution: any = null;
  searchQuery = '';
  selectedStatus = '';
  loading = true;
  saving = false;
  showDetail = false;
  showWorkflowModal = false;
  showHistory = false;
  showMoreActions = false;
  modalAction: WorkflowAction = '';
  errorMessage = '';
  detailError = '';
  successMessage = '';
  commentText = '';
  commentaireInterne = false;
  showSuggestions = false;
  loadingSuggestions = false;
  suggestions: any[] = [];
  suggestionsError = '';
  ficheCreee: any = null;
  ficheErreur = '';
  assignmentForm = { agentMatricule: '', motif: '' };
  solutionForm = {
    diagnostic: '',
    actionEffectuee: '',
    description: '',
    resultatTest: '',
    commentaireTechnique: '',
  };
  reopenForm = {
    motifReouverture: '',
    commentaire: '',
    dateReapparition: new Date().toISOString().slice(0, 16),
    descriptionNouveauProbleme: '',
  };

  constructor(
    private route: ActivatedRoute,
    private accountService: AccountService,
    private incidentService: IncidentService
  ) {}

  get matricule(): string {
    return this.accountService.getMatricule() || '';
  }

  get isSupervisor(): boolean {
    return this.role === 'R';
  }

  get title(): string {
    return this.isSupervisor ? 'SUPERVISION DES INCIDENTS' : 'ESPACE AGENT SUPPORT';
  }

  get statusFilters(): DataTableFilter[] {
    const values = new Map<string, string>();
    this.incidents.forEach((incident) => {
      const code = this.statusCode(incident);
      const label = incident.statut?.libelle || code;
      if (code) {
        values.set(code, label);
      }
    });
    return Array.from(values, ([value, label]) => ({ value, label }));
  }

  ngOnInit(): void {
    this.role = this.route.snapshot.data.role;
    this.incidentService.getProfile(this.matricule).subscribe(
      (profile) => {
        this.profile = profile;
        this.loadWorkspace();
      },
      (error) => {
        this.loading = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Vérification du profil impossible');
      }
    );
  }

  loadWorkspace(): void {
    this.loading = true;
    this.errorMessage = '';
    this.incidentService.getIncidentsByProfile(this.matricule).subscribe(
      (incidents) => {
        this.incidents = Array.isArray(incidents) ? incidents : [];
        this.loading = false;
      },
      (error) => {
        this.incidents = [];
        this.loading = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des incidents impossible');
      }
    );

    if (this.isSupervisor) {
      this.incidentService.getSupportProfiles().subscribe(
        (profiles) => this.supportProfiles = (profiles || []).filter((item) => item.actif === 'O'),
        (error) => this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des agents support impossible')
      );
      this.incidentService.getDashboardStats().subscribe(
        (stats) => this.stats = stats,
        (error) => this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des statistiques impossible')
      );
    }
  }

  openDetails(incident: any): void {
    this.selectedIncident = incident;
    this.selectedSolution = null;
    this.comments = [];
    this.detailError = '';
    this.successMessage = '';
    this.showDetail = true;
    this.showMoreActions = false;
    this.showSuggestions = false;
    this.suggestions = [];
    this.suggestionsError = '';       
    this.ficheCreee = null;
    this.ficheErreur = '';
 
    this.incidentService.getComments(incident.idIncident).subscribe(
      (comments) => this.comments = Array.isArray(comments) ? comments : [],
      (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Chargement des commentaires impossible')
    );
    this.incidentService.getSolution(incident.idIncident).subscribe(
      (solution) => this.selectedSolution = solution,
      (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Chargement de la solution impossible')
    );
  }

  treatIncident(incident: any): void {
    this.openDetails(incident);
    const status = this.statusCode(incident);

    if (this.isSupervisor) {
      if (this.canAssign()) {
        this.startAction('assignment');
      } else if (status === 'RESOLU') {
        this.incidentService.getSolution(incident.idIncident).subscribe(
          (solution) => {
            if (solution) {
              this.selectedSolution = solution;
              this.startAction('close');
            }
          },
          (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Vérification de la solution impossible')
        );
      } else if (status === 'CLOTURE' && this.profile?.droitReouverture === 'O') {
        this.startAction('reopen');
      }
      return;
    }

    if (status === 'AFFECTE' || status === 'REOUVERT') {
      this.takeInCharge();
    } else if (status === 'EN_COURS' || status === 'RATTACHE') {
      this.incidentService.getSolution(incident.idIncident).subscribe(
        (solution) => {
          this.selectedSolution = solution;
          this.startAction('solution');
        },
        (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Chargement de la solution impossible')
      );
    }
  }

  openHistory(): void {
    if (!this.selectedIncident) {
      return;
    }
    this.history = [];
    this.showHistory = true;
    this.incidentService.getHistorique(this.selectedIncident.idIncident).subscribe(
      (history) => this.history = Array.isArray(history) ? history : [],
      (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Chargement de l’historique impossible')
    );
  }

  startAction(action: WorkflowAction): void {
    this.showMoreActions = false;
    this.modalAction = action;
    this.errorMessage = '';
    if (action === 'assignment') {
      this.assignmentForm = { agentMatricule: '', motif: '' };
    } else if (action === 'comment') {
      this.commentText = '';
      this.commentaireInterne = false;
    } else if (action === 'reopen') {
      this.reopenForm = {
        motifReouverture: '',
        commentaire: '',
        dateReapparition: new Date().toISOString().slice(0, 16),
        descriptionNouveauProbleme: '',
      };
    }
    this.showWorkflowModal = true;
    if (action === 'solution') {
      const current = this.selectedSolution || {};
      this.solutionForm = {
        diagnostic: current.diagnostic || '',
        actionEffectuee: current.actionEffectuee || '',
        description: current.description || '',
        resultatTest: current.resultatTest || '',
        commentaireTechnique: current.commentaireTechnique || '',
      };
    }
  }

  cancelAction(): void {
    this.showWorkflowModal = false;
    this.modalAction = '';
  }

  submitAction(): void {
    if (!this.selectedIncident || !this.matricule) {
      this.errorMessage = 'Incident sélectionné ou matricule utilisateur manquant.';
      return;
    }

    let request: Observable<any>;
    let success: string;
    const id = this.selectedIncident.idIncident;

    switch (this.modalAction) {
      case 'assignment':
        request = this.incidentService.assignIncident(id, {
          agentMatricule: this.assignmentForm.agentMatricule,
          affectePar: this.matricule,
          motif: this.assignmentForm.motif,
        });
        success = 'Incident affecté avec succès.';
        break;
      case 'solution':
        request = this.incidentService.saveSolution(id, {
          ...this.solutionForm,
          agentMatricule: this.matricule,
        });
        success = 'Solution enregistrée. Vous pouvez ensuite proposer la résolution.';
        break;
      case 'comment':
        request = this.incidentService.addComment(id, {
          auteurMatricule: this.matricule,
          texte: this.commentText,
          interne: this.commentaireInterne ? 'O' : 'N',
        });
        success = 'Commentaire ajouté.';
        break;
      case 'reopen':
        request = this.incidentService.reopenIncident(id, {
          ...this.reopenForm,
          dateReapparition: new Date(this.reopenForm.dateReapparition).toISOString(),
          matricule: this.matricule,
        });
        success = 'Incident réouvert.';
        break;
      case 'close':
        request = this.incidentService.closeIncident(id, this.matricule);
        success = 'Incident clôturé.';
        break;
      case 'resolve':
        request = this.incidentService.changeStatus(id, 'RESOLU', this.matricule);
        success = 'Résolution proposée au superviseur.';
        break;
      default:
        return;
    }

    this.saving = true;
    this.errorMessage = '';
    const completedAction = this.modalAction;
    request.subscribe(
      (response) => {
        this.saving = false;
        this.showWorkflowModal = false;
        this.modalAction = '';
        this.successMessage = success;
        if (response && completedAction !== 'comment') {
          this.selectedIncident = response;
        }
        if (completedAction === 'solution') {
          this.selectedSolution = response;
        }
        this.loadWorkspace();
        if (completedAction === 'comment') {
          this.incidentService.getComments(id).subscribe(
            (comments) => this.comments = Array.isArray(comments) ? comments : [],
            (error) => this.detailError = this.incidentService.getErrorMessage(error, 'Actualisation des commentaires impossible')
          );
        }
      },
      (error) => {
        this.saving = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Enregistrement de l’action impossible');
      }
    );
  }

  chargerSuggestions(): void {
    if (!this.selectedIncident) {
      return;
    }
    this.showSuggestions = true;
    this.loadingSuggestions = true;
    this.suggestionsError = '';
    this.suggestions = [];
    this.incidentService.getSuggestions(this.selectedIncident.idIncident).subscribe(
      (items) => {
        this.suggestions = Array.isArray(items) ? items : [];
        this.loadingSuggestions = false;
      },
      (error) => {
        this.loadingSuggestions = false;
        this.suggestionsError = this.incidentService.getErrorMessage(error, 'Recherche de solutions connues impossible');
      }
    );
  }
 
  /** Rattache l'incident à une fiche de connaissance. */
  rattacherFiche(suggestion: any): void {
    this.executerRattachement(
      this.incidentService.rattacherConnaissance(this.selectedIncident.idIncident, suggestion.idConnaissance, this.matricule),
      'Incident rattaché à la fiche « ' + (suggestion.titreConnaissance || suggestion.idConnaissance) + ' ».'
    );
  }
 
  /** Déclare l'incident comme une récurrence d'un incident précédent. */
  lierARecurrence(suggestion: any): void {
    this.executerRattachement(
      this.incidentService.lierIncidentParent(this.selectedIncident.idIncident, suggestion.idIncident, this.matricule),
      'Incident lié comme récurrence de ' + (suggestion.numeroIncident || suggestion.idIncident) + '.'
    );
  }
 
  /**
   * Ouvre le formulaire de solution prérempli avec celle de la suggestion.
   * Rien n'est enregistré tant que l'agent n'a pas relu et confirmé.
   */
  reprendreSolution(suggestion: any): void {
    this.startAction('solution');
    if (suggestion.type === 'CONNAISSANCE') {
      this.solutionForm = {
        diagnostic: suggestion.cause || '',
        actionEffectuee: '',
        description: suggestion.recommandation || '',
        resultatTest: '',
        commentaireTechnique: '',
      };
    } else {
      this.solutionForm = {
        diagnostic: suggestion.diagnostic || '',
        actionEffectuee: suggestion.actionEffectuee || '',
        description: suggestion.descriptionSolution || '',
        resultatTest: suggestion.resultatTest || '',
        commentaireTechnique: suggestion.commentaireTechnique || '',
      };
    }
  }
 
  estDejaRattache(suggestion: any): boolean {
    if (suggestion.type === 'CONNAISSANCE') {
      return this.selectedIncident?.connaissance?.idConnaissance === suggestion.idConnaissance;
    }
    return this.selectedIncident?.incidentParent?.idIncident === suggestion.idIncident;
  }
 
  private executerRattachement(requete: Observable<any>, message: string): void {
    this.saving = true;
    this.suggestionsError = '';
    requete.subscribe(
      (incident) => {
        this.saving = false;
        if (incident) {
          this.selectedIncident = incident;
        }
        this.successMessage = message;
        this.loadWorkspace();
      },
      (error) => {
        this.saving = false;
        this.suggestionsError = this.incidentService.getErrorMessage(error, 'Rattachement impossible');
      }
    );
  }

   peutCreerFiche(): boolean {
    const code = this.statusCode(this.selectedIncident);
    return (code === 'RESOLU' || code === 'CLOTURE') && !!this.selectedSolution && !this.ficheCreee;
  }

  creerFicheDepuisIncident(): void {
    if (!this.selectedIncident) {
      return;
    }
    this.saving = true;
    this.ficheErreur = '';
    this.incidentService.creerFicheDepuisIncident(this.selectedIncident.idIncident, this.matricule).subscribe(
      (fiche) => {
        this.saving = false;
        this.ficheCreee = fiche;
      },
      (error) => {
        this.saving = false;
        this.ficheErreur = this.incidentService.getErrorMessage(error, 'Création de la fiche impossible');
      }
    );
  }

  takeInCharge(): void {
    if (!this.selectedIncident) {
      return;
    }
    this.runDirectAction(
      this.incidentService.changeStatus(this.selectedIncident.idIncident, 'EN_COURS', this.matricule),
      'Incident pris en charge.'
    );
  }

  getStatus(incident: any): string {
    return this.statusCode(incident).replace(/_/g, ' ');
  }

  isActiveIncident(): boolean {
    const status = this.statusCode(this.selectedIncident);
    return status === 'EN_COURS' || status === 'RATTACHE';
  }

  canAssign(): boolean {
    const status = this.statusCode(this.selectedIncident);
    return this.isSupervisor &&
      ['NOUVEAU', 'AFFECTE', 'EN_COURS', 'RATTACHE', 'REOUVERT'].includes(status);
  }

  canResolve(): boolean {
    return !this.isSupervisor && this.isActiveIncident() && !!this.selectedSolution;
  }

  canReopen(): boolean {
    return this.isSupervisor &&
      this.statusCode(this.selectedIncident) === 'CLOTURE' &&
      this.profile?.droitReouverture === 'O';
  }

  private runDirectAction(request: Observable<any>, message: string): void {
    this.saving = true;
    this.errorMessage = '';
    request.subscribe(
      (incident) => {
        this.saving = false;
        this.selectedIncident = incident;
        this.successMessage = message;
        this.loadWorkspace();
      },
      (error) => {
        this.saving = false;
        this.detailError = this.incidentService.getErrorMessage(error, 'Mise à jour de l’incident impossible');
      }
    );
  }

  private statusCode(incident: any): string {
    const status = incident?.statut;
    return String(status?.codeStatut || status?.code || incident?.codeStatut || '').toLocaleUpperCase();
  }
}
