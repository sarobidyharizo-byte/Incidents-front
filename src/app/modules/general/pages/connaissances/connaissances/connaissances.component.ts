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
  suggesting = false;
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

  changerRecherche(valeur: string): void {
    this.searchQuery = valeur || '';
    this.appliquerOnglet();
  }

 private appliquerOnglet(): void {
    this.nbActives = this.fiches.filter((f) => f.actif === 'O').length;
    this.nbAttente = this.fiches.length - this.nbActives;

    let base = this.fiches;
    if (this.onglet === 'actives') {
      base = this.fiches.filter((f) => f.actif === 'O');
    } else if (this.onglet === 'attente') {
      base = this.fiches.filter((f) => f.actif !== 'O');
    }
    this.lignes = this.filtrerParRecherche(base);
  }
  
  private filtrerParRecherche(fiches: any[]): any[] {
    const mots = this.normaliser(this.searchQuery)
      .split(/\s+/)
      .filter((mot) => mot.length > 0);
    if (mots.length === 0) {
      return fiches;
    }
    return fiches.filter((fiche) => {
      const texte = this.normaliser(
        [
          fiche.idConnaissance,
          fiche.titre,
          fiche.application?.nom,
          fiche.probleme,
          fiche.cause,
          fiche.solution,
          fiche.motsCles,
        ].join(' ')
      );
      return mots.every((mot) => texte.includes(mot));
    });
  }

   private normaliser(texte: string): string {
    return (texte || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  voir(fiche: any): void {
    this.ficheSelectionnee = fiche;
    this.formError = '';
    this.showDetail = true;
  }

  fermerDetail(): void {
    this.showDetail = false;
    this.ficheSelectionnee = null;
  }

  peutModifier(fiche: any): boolean {
    return this.estResponsable || (fiche && fiche.actif !== 'O');
  }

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

  ouvrirFormulaire(fiche?: any): void {
    this.formError = '';
    this.successMessage = '';
    this.ficheEnEdition = fiche || null;
    this.form = fiche
      ? {
          idApplication: fiche.application ? fiche.application.idApplication : '',
          applicationSearch: fiche.application ? fiche.application.nom : '',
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

  onApplicationSearchChange(): void {
    const application = this.applications.find((item) => item.nom === this.form.applicationSearch);
    this.form.idApplication = application ? application.idApplication : '';
  }

  fermerFormulaire(): void {
    this.showForm = false;
    this.ficheEnEdition = null;
  }

   suggererMotsCles(): void {
    if (!this.form.titre.trim() && !this.form.probleme.trim()) {
      this.formError = 'Renseignez au moins le titre ou le problème pour obtenir des suggestions.';
      return;
    }
    this.formError = '';
    this.suggesting = true;
    this.connaissanceService
      .suggererMotsCles({
        titre: this.form.titre,
        probleme: this.form.probleme,
        cause: this.form.cause,
        solution: this.form.solution,
      })
      .subscribe(
        (mots) => {
          this.suggesting = false;
          this.form.motsCles = this.fusionnerMotsCles(this.form.motsCles, mots || []);
        },
        (error) => {
          this.suggesting = false;
          this.formError = this.incidentService.getErrorMessage(error, 'Suggestion de mots-clés impossible');
        }
      );
  }

 private fusionnerMotsCles(saisis: string, suggeres: string[]): string {
    const resultat = (saisis || '')
      .split(',')
      .map((mot) => mot.trim())
      .filter((mot) => mot.length > 0);
    const connus = new Set(resultat.map((mot) => this.normaliser(mot)));

    for (const mot of suggeres) {
      const cle = this.normaliser(mot);
      if (!cle || connus.has(cle)) {
        continue;
      }
      if ((resultat.join(', ') + ', ' + mot).length > 500) {
        break;
      }
      connus.add(cle);
      resultat.push(mot);
    }
    return resultat.join(', ');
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
    return { idApplication: '', applicationSearch: '', titre: '', probleme: '', cause: '', solution: '', motsCles: '' };
  }
}