import { Component, OnInit } from '@angular/core';
import { IncidentService } from '../../services/incident.service';
import { AccountService } from '../../services/account.service';
import { DataTableColumn, DataTableFilter } from '../../components/data-table/data-table.component';

@Component({
  selector: 'app-incidents',
  templateUrl: './incidents.component.html',
  styleUrls: ['./incidents.component.scss'],
})
export class IncidentsComponent implements OnInit {
  activeTab = 'liste';
  searchQuery = '';
  selectedStatus = '';
  incidents: any[] = [];
  recurrentIncidents: any[] = [];
  applications: any[] = [];
  applicationsForSection: any[] = [];
  modules: any[] = [];
  sections: any[] = [];
  priorities: any[] = [];
  services: any[] = [];
  showModal = false;
  showDetail = false;
  loadingIncidents = false;
  saving = false;
  loadingReferences = false;
  errorMessage = '';
  apiErrorMessage = '';
  successMessage = '';
  selectedIncident: any = null;
  selectedFile: File | null = null;
  referenceError = '';
  stepErrors: { [field: string]: string } = {};
  
  
  
  currentStep: number = 1;

 incidentColumns: DataTableColumn[] = [
  { key: 'objet', label: 'OBJET' },
  { key: 'application.nom', label: 'APPLICATION' },
  { key: 'module.libelle', label: 'MODULE' },
  { key: 'declarantMatricule', label: 'UTILISATEUR' },
  { key: 'priorite.libelle', label: 'PRIORITÉ', type: 'priority' },
  { key: 'statut.libelle', label: 'STATUT', type: 'status', fallbackKey: 'statut.codeStatut' },
  { key: 'dateCreation', label: 'DATE', type: 'date' },
  { key: 'actions', label: 'ACTIONS', type: 'view' },
];

recurrentColumns: DataTableColumn[] = [
  { key: 'objet', label: 'OBJET' },
  { key: 'module.libelle', label: 'MODULE' },
  { key: 'incidentParentDisplayNumber', label: 'N° PARENT' },
  { key: 'dateCreation', label: 'DATE DE CRÉATION', type: 'date' },
  { key: 'statut.libelle', label: 'STATUT', type: 'status', fallbackKey: 'statut.codeStatut' },
  { key: 'actions', label: 'ACTIONS', type: 'view' },
];
  

  form: any = {
    objet: '',
    description: '',
    dateSurvenance: new Date().toISOString().slice(0, 16),
    declarantMatricule: '',
    urgenceDeclarant: 'G',
    

    serviceCode: '',
    idApplication: '',
    idSection: '',
    idPriorite: '',
    idModule: '',
    

    applicationSearch: '',
    moduleSearch: '',
    sectionSearch: '',
    prioriteSearch: '',
    serviceSearch: '',
  };

  constructor(
    private incidentService: IncidentService,
    public accountService: AccountService
  ) {}

  get statusFilters(): DataTableFilter[] {
    const labels = new Map<string, string>();
    this.incidents.forEach((incident) => {
      const statusObject = incident.statut ?? incident.statusObject ?? incident.status ?? null;
      const code = statusObject?.codeStatut || statusObject?.code || incident.codeStatut || incident.statusCode || statusObject?.idStatut || incident.statut?.code || incident.statut || incident.status || '';
      const label = statusObject?.libelle || statusObject?.nom || statusObject?.label || incident.statut?.libelle || incident.libelleStatut || incident.statusLabel || incident.status || (typeof code === 'string' ? code.replace(/_/g, ' ') : '');
      const normalizedCode = typeof code === 'string' ? code : String(code ?? '');
      if (normalizedCode) {
        labels.set(normalizedCode, label || normalizedCode);
      }
    });
    return Array.from(labels, ([value, label]) => ({ value, label }));
  }

  selectTab(tab: string): void {
    if (this.activeTab !== tab) {
      this.activeTab = tab;
      this.searchQuery = '';
      this.selectedStatus = '';
    }
  }

  ngOnInit(): void {
    this.form.declarantMatricule = this.accountService.getMatricule() || '';
    this.loadReferences();
    this.loadIncidents();
  }

  loadReferences(): void {
    this.loadingReferences = true;
    this.referenceError = '';
    let completed = 0;
    const finish = () => {
      completed += 1;
      this.loadingReferences = completed < 4;
    };

    this.incidentService.getApplications().subscribe((items) => {
      this.applications = items || [];
      finish();
    }, (error) => { this.referenceError = this.incidentService.getErrorMessage(error, 'Chargement des applications impossible'); finish(); });
    this.incidentService.getSections().subscribe((items) => {
      this.sections = items || [];
      finish();
    }, (error) => { this.referenceError = this.incidentService.getErrorMessage(error, 'Chargement des sections impossible'); finish(); });
    this.incidentService.getPriorities().subscribe((items) => {
      this.priorities = items || [];
      finish();
    }, (error) => { this.referenceError = this.incidentService.getErrorMessage(error, 'Chargement des priorités impossible'); finish(); });
    this.incidentService.getServices().subscribe((items) => {
      this.services = items || [];
      finish();
    }, (error) => { this.referenceError = this.incidentService.getErrorMessage(error, 'Chargement des services impossible'); finish(); });
  }

loadIncidents(): void {
  this.apiErrorMessage = '';
  const matricule = this.accountService.getMatricule();
  if (!matricule) {
    this.incidents = [];
    this.recurrentIncidents = [];
    this.apiErrorMessage = 'Impossible de déterminer le matricule du déclarant.';
    this.loadingIncidents = false;
    return;
  }

  this.loadingIncidents = true; 
  this.incidentService.getIncidentsByProfile(matricule).subscribe(
    (response) => {
      this.incidents = Array.isArray(response) ? response : [];
      const incidentNumbers = new Map<string, number>();
      this.incidents.forEach((incident, index) => {
        if (incident.idIncident != null) incidentNumbers.set(String(incident.idIncident), index + 1);
        if (incident.numeroIncident) incidentNumbers.set(String(incident.numeroIncident), index + 1);
      });
      this.recurrentIncidents = this.incidents
        .filter((item) => item.incidentParent)
        .map((item) => {
          const parent = item.incidentParent;
          const parentIdentifier = parent.idIncident ?? parent.numeroIncident ?? parent;
          return {
            ...item,
            incidentParentDisplayNumber: incidentNumbers.get(String(parentIdentifier)) ?? '—',
          };
        });
      this.loadingIncidents = false;
    },
    (error) => {
      this.incidents = [];
      this.recurrentIncidents = [];
      this.apiErrorMessage = this.incidentService.getErrorMessage(error, 'Impossible de charger les incidents');
      this.loadingIncidents = false;
    }
  );
}

  openModal(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.stepErrors = {};
    this.currentStep = 1; 
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  nextStep(): void {
    this.errorMessage = '';
    if (!this.validateCurrentStep()) {
      this.errorMessage = 'Veuillez compléter les champs signalés avant de continuer.';
      return;
    }

    this.stepErrors = {};
    this.currentStep += 1;
  }

  previousStep(): void {
    this.errorMessage = '';
    this.stepErrors = {};
    if (this.currentStep > 1) {
      this.currentStep -= 1;
    } else {
      this.closeModal();
    }
  }

onApplicationSearchChange(): void {
  const app = this.applicationsForSection.find(a => a.nom === this.form.applicationSearch);
  const newId = app ? app.idApplication : '';

  if (newId === this.form.idApplication) {
    return;                      
  }

  this.form.idApplication = newId;
  this.form.moduleSearch = '';    
  this.onApplicationChange(newId); 
}

  onSectionSearchChange(): void {
    const section = this.sections.find((item) =>
      (item.libelle_section || item.nom_section) === this.form.sectionSearch
    );
    const newId = section ? section.idSection : '';
    if (newId === this.form.idSection) {
      return;
    }

    this.form.idSection = newId;
    this.form.applicationSearch = '';
    this.form.idApplication = '';
    this.form.moduleSearch = '';
    this.form.idModule = '';
    this.modules = [];
    this.applicationsForSection = section
      ? this.applications.filter((application) => this.applicationBelongsToSection(application, section))
      : [];
  }

  private applicationBelongsToSection(application: any, section: any): boolean {
    const sectionId = String(section.idSection);
    const applicationId = String(application.idApplication);
    const sectionApplications = section.applications || section.application || section.idApplications || section.idApplication || [];
    const applicationSections = application.sections || application.section || application.idSections || application.idSection || application.sectionId || [];
    const applicationIds = (Array.isArray(sectionApplications) ? sectionApplications : [sectionApplications])
      .map((item: any) => String(item && typeof item === 'object' ? item.idApplication : item));
    const sectionIds = (Array.isArray(applicationSections) ? applicationSections : [applicationSections])
      .map((item: any) => String(item && typeof item === 'object' ? item.idSection : item));

    return applicationIds.includes(applicationId) ||
      sectionIds.includes(sectionId) ||
      String(application.idSection || application.sectionId || application.id_section || '') === sectionId;
  }

  onApplicationChange(idApplication: string): void {
    this.form.idModule = '';
    this.modules = [];
    if (idApplication) {
      this.incidentService.getModules(idApplication).subscribe(
        (items) => this.modules = items || [],
        (error) => {
          this.modules = [];
          this.referenceError = this.incidentService.getErrorMessage(error, 'Chargement des modules impossible');
        }
      );
    }
  }


  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files.length ? input.files[0] : null;
    this.selectedFile = file && /^(image\/(jpeg|png)|application\/pdf)$/.test(file.type) ? file : null;
    if (file && !this.selectedFile) {
      this.errorMessage = 'Formats acceptés : JPG, PNG ou PDF.';
      input.value = '';
    } else {
      this.errorMessage = '';
    }
  }

  showIncidentDetails(incident: any): void {
    this.selectedIncident = incident;
    this.showDetail = true;
  }

  submitIncident(): void {
    this.errorMessage = '';
    if (!this.validateCurrentStep()) {
      this.errorMessage = 'Veuillez compléter les champs signalés avant de créer l’incident.';
      return;
    }

    // --- LOGIQUE DE RÉSOLUTION DES RECHERCHES VERS LES IDS ---
    // On cherche les correspondances exactes basées sur le texte saisi
    const app = this.applicationsForSection.find(a => a.nom === this.form.applicationSearch);
    this.form.idApplication = app ? app.idApplication : '';

    const mod = this.modules.find(m => m.libelle === this.form.moduleSearch);
    this.form.idModule = mod ? mod.idModule : '';

    const sec = this.sections.find(s => (s.libelle_section || s.nom_section) === this.form.sectionSearch);
    this.form.idSection = sec ? sec.idSection : '';

    const prio = this.priorities.find(p => p.libelle === this.form.prioriteSearch);
    this.form.idPriorite = prio ? prio.idPriorite : '';

    const serv = this.services.find(s => s.libelle === this.form.serviceSearch);
    this.form.serviceCode = serv ? serv.codeService : '';

    this.saving = true;

    const payload = {
      ...this.form,
      dateSurvenance: this.form.dateSurvenance ? new Date(this.form.dateSurvenance).toISOString() : new Date().toISOString(),
    };

    this.incidentService.createIncident(payload).subscribe(
      (created) => {
        if (this.selectedFile && created?.idIncident) {
          this.incidentService.uploadAttachment(created.idIncident, this.selectedFile, this.form.declarantMatricule).subscribe(
            () => this.finishCreate('Incident et pièce jointe enregistrés.'),
            (error) => {
              this.saving = false;
              this.errorMessage = this.incidentService.getErrorMessage(error, 'Incident créé, mais l’envoi de la pièce jointe a échoué');
              this.selectedFile = null;
              this.loadIncidents();
            }
          );
          return;
        }
        this.finishCreate('Incident créé avec succès.');
      },
      (error) => {
        this.saving = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'La création de l’incident a échoué');
      }
    );
  }

  private validateCurrentStep(): boolean {
    this.stepErrors = {};

    if (this.currentStep === 1) {
      if (!String(this.form.objet || '').trim()) {
        this.stepErrors.objet = 'L’objet est obligatoire.';
      }
      if (!this.form.dateSurvenance || Number.isNaN(new Date(this.form.dateSurvenance).getTime())) {
        this.stepErrors.dateSurvenance = 'La date de survenance est obligatoire.';
      }
      if (!String(this.form.description || '').trim()) {
        this.stepErrors.description = 'La description est obligatoire.';
      }
    } else if (this.currentStep === 2) {
      const section = this.sections.find((item) =>
        (item.libelle_section || item.nom_section) === this.form.sectionSearch
      );
      const application = this.applicationsForSection.find((item) => item.nom === this.form.applicationSearch);
      const module = this.form.moduleSearch
        ? this.modules.find((item) => item.libelle === this.form.moduleSearch)
        : null;

      this.form.idSection = section ? section.idSection : '';
      this.form.idApplication = application ? application.idApplication : '';
      this.form.idModule = module ? module.idModule : '';

      if (!String(this.form.sectionSearch || '').trim()) {
        this.stepErrors.sectionSearch = 'La section est obligatoire.';
      } else if (!this.form.idSection) {
        this.stepErrors.sectionSearch = 'Sélectionnez une section existante.';
      }
      if (!String(this.form.applicationSearch || '').trim()) {
        this.stepErrors.applicationSearch = 'L’application est obligatoire.';
      } else if (!this.form.idApplication) {
        this.stepErrors.applicationSearch = 'Sélectionnez une application existante.';
      }
      if (String(this.form.moduleSearch || '').trim() && !this.form.idModule) {
        this.stepErrors.moduleSearch = 'Sélectionnez un module existant.';
      }
    } else if (this.currentStep === 3) {
      const priority = this.priorities.find((item) => item.libelle === this.form.prioriteSearch);
      const service = this.services.find((item) => item.libelle === this.form.serviceSearch);
      this.form.idPriorite = priority ? priority.idPriorite : '';
      this.form.serviceCode = service ? service.codeService : '';

      if (!['B', 'G', 'M'].includes(this.form.urgenceDeclarant)) {
        this.stepErrors.urgenceDeclarant = 'L’urgence déclarée est obligatoire.';
      }
      if (!String(this.form.prioriteSearch || '').trim()) {
        this.stepErrors.prioriteSearch = 'La priorité est obligatoire.';
      } else if (!this.form.idPriorite) {
        this.stepErrors.prioriteSearch = 'Sélectionnez une priorité existante.';
      }
      if (!String(this.form.serviceSearch || '').trim()) {
        this.stepErrors.serviceSearch = 'Le service déclarant est obligatoire.';
      } else if (!this.form.serviceCode) {
        this.stepErrors.serviceSearch = 'Sélectionnez un service existant.';
      }
      if (!String(this.form.declarantMatricule || '').trim()) {
        this.stepErrors.declarantMatricule = 'Le matricule du déclarant est obligatoire.';
      }
    }

    return Object.keys(this.stepErrors).length === 0;
  }

  private finishCreate(message: string): void {
    this.saving = false;
    this.closeModal();
    
  
    this.form = {
      objet: '',
      description: '',
      dateSurvenance: new Date().toISOString().slice(0, 16),
      declarantMatricule: this.accountService.getMatricule() || '',
      urgenceDeclarant: 'G',
      serviceCode: '',
      idApplication: '',
      idSection: '',
      idPriorite: '',
      idModule: '',
      applicationSearch: '',
      moduleSearch: '',
      sectionSearch: '',
      prioriteSearch: '',
      serviceSearch: '',
    };
    
    this.modules = [];
    this.selectedFile = null;
    this.currentStep = 1;
    this.stepErrors = {};
    this.successMessage = message;
    this.loadIncidents();
  }
}