import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';
import { ModificationIncidentService } from '../../services/modification-incident.service';


@Component({
  selector: 'app-modification-incident',
  templateUrl: './modification-incident.component.html',
  styleUrls: ['./modification-incident.component.scss'],
})
export class ModificationIncidentComponent implements OnInit, OnChanges {
  @Input() incident: any = null;
  /** Émis avec l'incident mis à jour une fois la modification enregistrée. */
  @Output() modifie = new EventEmitter<any>();

  profil = '';
  ouvert = false;
  chargement = false;
  envoi = false;
  erreur = '';
  succes = '';

  applications: any[] = [];
  modules: any[] = [];
  sections: any[] = [];
  priorites: any[] = [];
  form = this.formVide();

  constructor(
    private incidentService: IncidentService,
    private modificationService: ModificationIncidentService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    const matricule = this.matricule;
    if (!matricule) {
      return;
    }
    this.incidentService.getProfile(matricule).subscribe(
      (profil) => (this.profil = profil && profil.profil ? profil.profil : ''),
      () => (this.profil = '')
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['incident'] && !changes['incident'].firstChange) {
      this.ouvert = false;
      this.erreur = '';
    }
  }

  get statutCode(): string {
    return this.incident && this.incident.statut ? this.incident.statut.codeStatut : '';
  }

  get autorise(): boolean {
    if (!this.incident) {
      return false;
    }
    if (this.profil === 'D') {
      return this.statutCode === 'NOUVEAU';
    }
    if (this.profil === 'R') {
      return this.statutCode !== 'CLOTURE';
    }
    return false;
  }

 
  ouvrir(): void {
    if (!this.incident) {
      return;
    }
    this.erreur = '';
    this.succes = '';
    this.form = {
      objet: this.incident.objet || '',
      description: this.incident.description || '',
      dateSurvenance: this.versChampLocal(this.incident.dateSurvenance),
      idApplication: this.incident.application ? this.incident.application.idApplication : '',
      idModule: this.incident.module ? this.incident.module.idModule : '',
      idSection: this.incident.section ? this.incident.section.idSection : '',
      idPriorite: this.incident.priorite ? this.incident.priorite.idPriorite : '',
    };
    this.ouvert = true;
    this.chargement = true;

    forkJoin({
      applications: this.incidentService.getApplications().pipe(catchError(() => of([]))),
      sections: this.incidentService.getSections().pipe(catchError(() => of([]))),
      priorites: this.incidentService.getPriorities().pipe(catchError(() => of([]))),
      modules: this.form.idApplication
        ? this.incidentService.getModules(this.form.idApplication).pipe(catchError(() => of([])))
        : of([]),
    }).subscribe((listes: any) => {
      this.applications = listes.applications || [];
      this.sections = listes.sections || [];
      this.priorites = listes.priorites || [];
      this.modules = listes.modules || [];
      this.chargement = false;
    });
  }

  fermer(): void {
    this.ouvert = false;
    this.erreur = '';
  }

   surChangementApplication(): void {
    this.form.idModule = '';
    this.modules = [];
    if (this.form.idApplication) {
      this.incidentService.getModules(this.form.idApplication).subscribe(
        (items) => (this.modules = items || []),
        () => (this.modules = [])
      );
    }
  }

  
  enregistrer(): void {
    this.erreur = '';
    const f = this.form;
    if (!f.objet.trim() || !f.description.trim()) {
      this.erreur = 'L\'objet et la description sont obligatoires.';
      return;
    }
    if (!f.idApplication || !f.idSection || !f.idPriorite || !f.dateSurvenance) {
      this.erreur = 'L\'application, la section, la priorité et la date de survenance sont obligatoires.';
      return;
    }
    const origine = this.valeursOrigine();
    if (f.idApplication !== origine.idApplication && this.modules.length && !f.idModule) {
      this.erreur = 'Vous avez changé d\'application : choisissez aussi son module.';
      return;
    }

   const modification: any = { userMaj: this.matricule };
    if (f.objet.trim() !== origine.objet) { modification.objet = f.objet.trim(); }
    if (f.description.trim() !== origine.description) { modification.description = f.description.trim(); }
    if (f.dateSurvenance !== origine.dateSurvenance) { modification.dateSurvenance = new Date(f.dateSurvenance).toISOString(); }
    if (f.idApplication !== origine.idApplication) { modification.idApplication = f.idApplication; }
    if (f.idModule && f.idModule !== origine.idModule) { modification.idModule = f.idModule; }
    if (f.idSection !== origine.idSection) { modification.idSection = f.idSection; }
    if (f.idPriorite !== origine.idPriorite) { modification.idPriorite = f.idPriorite; }

    if (Object.keys(modification).length === 1) {
      this.erreur = 'Aucune modification à enregistrer.';
      return;
    }

    this.envoi = true;
    this.modificationService.modifier(this.incident.idIncident, modification).subscribe(
      (incident) => {
        this.envoi = false;
        this.ouvert = false;
        this.succes = 'Incident modifié.';
        this.modifie.emit(incident);
      },
      (error) => {
        this.envoi = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Modification impossible');
      }
    );
  }

   private valeursOrigine() {
    const i = this.incident;
    return {
      objet: (i.objet || '').trim(),
      description: (i.description || '').trim(),
      dateSurvenance: this.versChampLocal(i.dateSurvenance),
      idApplication: i.application ? i.application.idApplication : '',
      idModule: i.module ? i.module.idModule : '',
      idSection: i.section ? i.section.idSection : '',
      idPriorite: i.priorite ? i.priorite.idPriorite : '',
    };
  }

  /** Date du backend -> valeur d'un champ « datetime-local » (heure locale, sans secondes). */
  private versChampLocal(date: any): string {
    if (!date) {
      return '';
    }
    const d = new Date(date);
    if (isNaN(d.getTime())) {
      return '';
    }
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  private get matricule(): string {
    const matricule = this.accountService.getMatricule();
    return matricule ? String(matricule) : '';
  }

  private formVide() {
    return { objet: '', description: '', dateSurvenance: '', idApplication: '', idModule: '', idSection: '', idPriorite: '' };
  }
}