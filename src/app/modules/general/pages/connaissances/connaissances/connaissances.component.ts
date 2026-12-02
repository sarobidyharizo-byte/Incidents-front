import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { DataTableColumn } from '../../../components/data-table/data-table.component';
import { AccountService } from '../../../services/account.service';
import { ConnaissanceService } from '../../../services/connaissance.service';
import { IncidentService } from '../../../services/incident.service';

@Component({
  selector: 'app-connaissances',
  templateUrl: './connaissances.component.html',
  styleUrls: ['./connaissances.component.scss'],
})
export class ConnaissancesComponent implements OnInit {
  profil = '';
  fiches: any[] = [];
  lignes: any[] = [];
  applications: any[] = [];
  nbActives = 0;
  nbAttente = 0;
  onglet: 'toutes' | 'actives' | 'attente' = 'toutes';
  searchQuery = '';

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showDetail = false;
  ficheSelectionnee: any = null;

  showForm = false;
  ficheEnEdition: any = null;
  formError = '';
  form = this.formulaireVide();

  columns: DataTableColumn[] = [
    { key: 'titre', label: 'TITRE' },
    { key: 'application.nom', label: 'APPLICATION' },
    { key: 'etatLibelle', label: 'ÉTAT', type: 'status' },
    { key: 'nbRattachements', label: 'RATTACHEMENTS' },
    { key: 'dateCreation', label: 'CRÉÉE LE', type: 'date' },
    { key: 'actions', label: 'ACTIONS', type: 'action', actionLabel: 'Ouvrir' },
  ];

  constructor(
    private connaissanceService: ConnaissanceService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  get estResponsable(): boolean {
    return this.profil === 'R';
  }

  ngOnInit(): void {
    const matricule = this.accountService.getMatricule();
    if (matricule) {
      this.incidentService.getProfile(matricule).subscribe(
        (profil) => (this.profil = profil?.profil || ''),
        () => (this.profil = '')
      );
    }
    this.incidentService.getApplications().subscribe(
      (items) => (this.applications = items || []),
      () => (this.applications = [])
    );
    this.charger();
  }

  charger(): void {
    this.loading = true;
    this.errorMessage = '';
    this.connaissanceService.lister().subscribe(
      (items) => {
        this.fiches = (Array.isArray(items) ? items : [])
          .map((fiche) => ({ ...fiche, etatLibelle: fiche.actif === 'O' ? 'Active' : 'En attente' }))
          .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime());
        this.appliquerOnglet();
        this.loading = false;
      },
      (error) => {
        this.fiches = [];
        this.appliquerOnglet();
        this.loading = false;
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Impossible de charger la base de connaissances');
      }
    );
  }

  choisirOnglet(onglet: 'toutes' | 'actives' | 'attente'): void {
    this.onglet = onglet;
    this.appliquerOnglet();
  }

  /** Recalcule la liste affichée (propriété stockée, pas un getter : évite les erreurs de détection de changement). */
  private appliquerOnglet(): void {
    this.nbActives = this.fiches.filter((f) => f.actif === 'O').length;
    this.nbAttente = this.fiches.length - this.nbActives;
    if (this.onglet === 'actives') {
      this.lignes = this.fiches.filter((f) => f.actif === 'O');
    } else if (this.onglet === 'attente') {
      this.lignes = this.fiches.filter((f) => f.actif !== 'O');
    } else {
      this.lignes = this.fiches;
    }
  }

  // ---------------------------------------------------------------- détail

  voir(fiche: any): void {
    this.ficheSelectionnee = fiche;
    this.formError = '';
    this.showDetail = true;
  }

  fermerDetail(): void {
    this.showDetail = false;
    this.ficheSelectionnee = null;
  }

  /** Un agent support ne modifie que les fiches pas encore validées ; un responsable, toutes. */
  peutModifier(fiche: any): boolean {
    return this.estResponsable || (fiche && fiche.actif !== 'O');
  }

  /** Active ou désactive une fiche (responsable). */
  basculerActif(fiche: any): void {
    if (!this.estResponsable || !fiche) {
      return;
    }
    const nouvelEtat = fiche.actif === 'O' ? 'N' : 'O';
    this.saving = true;
    this.formError = '';
    this.connaissanceService
      .modifier(fiche.idConnaissance, {
        titre: fiche.titre,
        probleme: fiche.probleme,
        cause: fiche.cause,
        solution: fiche.solution,
        motsCles: fiche.motsCles,
        actif: nouvelEtat,
      })
      .subscribe(
        () => {
          this.saving = false;
          this.fermerDetail();
          this.successMessage =
            nouvelEtat === 'O'
              ? 'Fiche activée : elle apparaît désormais dans les solutions connues des incidents.'
              : 'Fiche désactivée : elle n\'apparaît plus dans les solutions connues.';
          this.charger();
        },
        (error) => {
          this.saving = false;
          this.formError = this.incidentService.getErrorMessage(error, 'Changement d\'état impossible');
        }
      );
  }

  // ---------------------------------------------------------------- formulaire

  ouvrirFormulaire(fiche?: any): void {
    this.formError = '';
    this.successMessage = '';
    this.ficheEnEdition = fiche || null;
    this.form = fiche
      ? {
          idApplication: fiche.application ? fiche.application.idApplication : '',
          titre: fiche.titre || '',
          probleme: fiche.probleme || '',
          cause: fiche.cause || '',
          solution: fiche.solution || '',
          motsCles: fiche.motsCles || '',
        }
      : this.formulaireVide();
    this.showDetail = false;
    this.showForm = true;
  }

  fermerFormulaire(): void {
    this.showForm = false;
    this.ficheEnEdition = null;
  }

  enregistrer(): void {
    this.formError = '';
    const titre = this.form.titre.trim();
    const probleme = this.form.probleme.trim();
    const solution = this.form.solution.trim();

    if (!this.ficheEnEdition && !this.form.idApplication) {
      this.formError = 'Choisissez l\'application concernée.';
      return;
    }
    if (!titre || !probleme || !solution) {
      this.formError = 'Le titre, le problème et la solution sont obligatoires.';
      return;
    }

    const contenu = {
      titre,
      probleme,
      cause: this.form.cause.trim() || null,
      solution,
      motsCles: this.form.motsCles.trim() || null,
    };

    let requete: Observable<any>;
    let message: string;
    if (this.ficheEnEdition) {
      requete = this.connaissanceService.modifier(this.ficheEnEdition.idConnaissance, {
        ...contenu,
        actif: this.ficheEnEdition.actif,
      });
      message = 'Fiche modifiée.';
    } else {
      requete = this.connaissanceService.creer(
        { ...contenu, actif: this.estResponsable ? 'O' : 'N' },
        this.form.idApplication
      );
      message = this.estResponsable
        ? 'Fiche créée et activée.'
        : 'Fiche enregistrée : elle sera visible dans les solutions connues après validation d\'un responsable.';
    }

    this.saving = true;
    requete.subscribe(
      () => {
        this.saving = false;
        this.fermerFormulaire();
        this.successMessage = message;
        this.charger();
      },
      (error) => {
        this.saving = false;
        this.formError = this.incidentService.getErrorMessage(error, 'Enregistrement de la fiche impossible');
      }
    );
  }

  private formulaireVide() {
    return { idApplication: '', titre: '', probleme: '', cause: '', solution: '', motsCles: '' };
  }
}
