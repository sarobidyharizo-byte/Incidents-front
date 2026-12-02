import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';


@Component({
  selector: 'app-reouverture',
  templateUrl: './reouverture.component.html',
  styleUrls: ['./reouverture.component.scss'],
})
export class ReouvertureComponent implements OnInit, OnChanges {
  @Input() incident: any = null;
  /** Émis avec l'incident mis à jour une fois la réouverture enregistrée. */
  @Output() reouvert = new EventEmitter<any>();

  droitReouverture = false;
  formulaireOuvert = false;
  envoi = false;
  erreur = '';
  succes = '';
  form = this.formulaireVide();

  constructor(
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  ngOnInit(): void {
    const matricule = this.matricule;
    if (!matricule) {
      return;
    }
    this.incidentService.getProfile(matricule).subscribe(
      (profil) => (this.droitReouverture = !!profil && profil.droitReouverture === 'O'),
      () => (this.droitReouverture = false)
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['incident'] && !changes['incident'].firstChange) {
      this.formulaireOuvert = false;
      this.erreur = '';
      this.succes = '';
    }
  }

  get statutCode(): string {
    return this.incident && this.incident.statut ? this.incident.statut.codeStatut : '';
  }

  /** Incident clôturé et droit accordé : on peut signaler la réapparition. */
  get peutSignaler(): boolean {
    return this.statutCode === 'CLOTURE' && this.droitReouverture;
  }

  /** Incident déjà réouvert : on informe le déclarant que le support reprend le traitement. */
  get repriseEnCours(): boolean {
    return this.statutCode === 'REOUVERT';
  }

  ouvrir(): void {
    this.form = this.formulaireVide();
    this.erreur = '';
    this.succes = '';
    this.formulaireOuvert = true;
  }

  annuler(): void {
    this.formulaireOuvert = false;
    this.erreur = '';
  }

  envoyer(): void {
    this.erreur = '';
    const motif = this.form.motifReouverture.trim();
    if (!motif) {
      this.erreur = 'Expliquez brièvement pourquoi vous demandez la réouverture.';
      return;
    }
    if (!this.form.dateReapparition) {
      this.erreur = 'Indiquez la date de réapparition du problème.';
      return;
    }

    this.envoi = true;
    this.incidentService
      .reopenIncident(this.incident.idIncident, {
        motifReouverture: motif,
        matricule: this.matricule,
        commentaire: '',
        dateReapparition: new Date(this.form.dateReapparition).toISOString(),
        descriptionNouveauProbleme: this.form.descriptionNouveauProbleme.trim(),
      })
      .subscribe(
        (incident) => {
          this.envoi = false;
          this.formulaireOuvert = false;
          this.succes = 'Incident réouvert : le support a été prévenu et reprend le traitement.';
          this.reouvert.emit(incident);
        },
        (error) => {
          this.envoi = false;
          this.erreur = this.incidentService.getErrorMessage(error, 'Réouverture impossible');
        }
      );
  }

  private get matricule(): string {
    const matricule = this.accountService.getMatricule();
    return matricule ? String(matricule) : '';
  }

  private formulaireVide() {
    return {
      motifReouverture: '',
      dateReapparition: new Date().toISOString().slice(0, 16),
      descriptionNouveauProbleme: '',
    };
  }
}