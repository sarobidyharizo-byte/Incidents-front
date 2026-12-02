import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { AccountService } from '../../services/account.service';
import { CommentaireService } from '../../services/commentaire.service';
import { IncidentService } from '../../services/incident.service';


@Component({
  selector: 'app-commentaires',
  templateUrl: './commentaires.component.html',
  styleUrls: ['./commentaires.component.scss'],
})
export class CommentairesComponent implements OnChanges {
  @Input() idIncident = '';
  @Input() peutCommenter = true;

  commentaires: any[] = [];
  texte = '';
  chargement = false;
  envoi = false;
  erreur = '';
  succes = '';

  constructor(
    private commentaireService: CommentaireService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['idIncident']) {
      this.erreur = '';
      this.succes = '';
      this.texte = '';
      this.charger();
    }
  }

  charger(): void {
    if (!this.idIncident) {
      this.commentaires = [];
      return;
    }
    this.chargement = true;
    this.commentaireService.listerPublics(this.idIncident).subscribe(
      (items) => {
        this.commentaires = Array.isArray(items) ? items : [];
        this.chargement = false;
      },
      (error) => {
        this.commentaires = [];
        this.chargement = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Chargement des échanges impossible');
      }
    );
  }

  envoyer(): void {
    const texte = this.texte.trim();
    if (!texte || !this.matricule) {
      return;
    }
    this.envoi = true;
    this.erreur = '';
    this.succes = '';
    this.commentaireService.ajouter(this.idIncident, texte, this.matricule).subscribe(
      () => {
        this.envoi = false;
        this.texte = '';
        this.succes = 'Commentaire envoyé.';
        this.charger();
      },
      (error) => {
        this.envoi = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Envoi du commentaire impossible');
      }
    );
  }

  estMoi(commentaire: any): boolean {
    return !!this.matricule && commentaire.auteurMatricule === this.matricule;
  }

  private get matricule(): string {
    const matricule = this.accountService.getMatricule();
    return matricule ? String(matricule) : '';
  }
}