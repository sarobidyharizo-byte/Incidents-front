import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';
import { PieceJointeService } from '../../services/PieceJointe.service';

@Component({
  selector: 'app-pieces-jointes',
  templateUrl: './pieceJointe.component.html',
  styleUrls: ['./pieceJointe.component.scss'],
})
export class PiecesJointesComponent implements OnChanges {
  @Input() idIncident = '';
  @Input() peutAjouter = false;
  @Input() peutSupprimerTout = false;

  pieces: any[] = [];
  chargement = false;
  envoi = false;
  erreur = '';
  succes = '';

  /** À garder identique à spring.servlet.multipart.max-file-size du backend. */
  readonly tailleMax = 5 * 1024 * 1024;

  constructor(
    private pieceService: PieceJointeService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['idIncident']) {
      this.erreur = '';
      this.succes = '';
      this.charger();
    }
  }

  charger(): void {
    if (!this.idIncident) {
      this.pieces = [];
      return;
    }
    this.chargement = true;
    this.pieceService.lister(this.idIncident).subscribe(
      (items) => {
        this.pieces = (Array.isArray(items) ? items : []).sort(
          (a, b) => new Date(b.dateInsert).getTime() - new Date(a.dateInsert).getTime()
        );
        this.chargement = false;
      },
      (error) => {
        this.pieces = [];
        this.chargement = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Chargement des pièces jointes impossible');
      }
    );
  }

  ajouter(event: Event): void {
    const champ = event.target as HTMLInputElement;
    const fichier = champ.files && champ.files.length ? champ.files[0] : null;
    champ.value = ''; // permet de choisir deux fois le même fichier
    if (!fichier) {
      return;
    }
    this.erreur = '';
    this.succes = '';
    if (!/^(image\/(jpeg|png)|application\/pdf)$/.test(fichier.type)) {
      this.erreur = 'Formats acceptés : JPG, PNG ou PDF.';
      return;
    }
    if (fichier.size > this.tailleMax) {
      this.erreur = 'Fichier trop volumineux (maximum ' + this.formaterTaille(this.tailleMax) + ').';
      return;
    }

    this.envoi = true;
    this.pieceService.ajouter(this.idIncident, fichier, this.matricule).subscribe(
      () => {
        this.envoi = false;
        this.succes = 'Pièce jointe ajoutée.';
        this.charger();
      },
      (error) => {
        this.envoi = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Ajout de la pièce jointe impossible');
      }
    );
  }

  telecharger(piece: any): void {
    this.erreur = '';
    this.succes = '';
    this.pieceService.telecharger(this.idIncident, piece.idPieceJointe).subscribe(
      (contenu) => {
        const adresse = window.URL.createObjectURL(contenu);
        const lien = document.createElement('a');
        lien.href = adresse;
        lien.download = piece.nomFichier || 'piece-jointe';
        document.body.appendChild(lien);
        lien.click();
        document.body.removeChild(lien);
        window.URL.revokeObjectURL(adresse);
      },
      (error) => {
        this.erreur = this.incidentService.getErrorMessage(error, 'Téléchargement impossible');
      }
    );
  }

  peutSupprimer(piece: any): boolean {
    return this.peutSupprimerTout || (!!this.matricule && piece.auteurMatricule === this.matricule);
  }

  supprimer(piece: any): void {
    if (!window.confirm('Supprimer la pièce jointe « ' + piece.nomFichier + ' » ?')) {
      return;
    }
    this.erreur = '';
    this.succes = '';
    this.pieceService.supprimer(this.idIncident, piece.idPieceJointe, this.matricule).subscribe(
      () => {
        this.succes = 'Pièce jointe supprimée.';
        this.charger();
      },
      (error) => {
        this.erreur = this.incidentService.getErrorMessage(error, 'Suppression impossible');
      }
    );
  }

  icone(piece: any): string {
    const type = String(piece.typeMime || '').toLowerCase();
    if (type.indexOf('pdf') >= 0) {
      return 'bi-file-earmark-pdf';
    }
    return type.indexOf('image') === 0 ? 'bi-file-earmark-image' : 'bi-file-earmark';
  }

  formaterTaille(octets: number): string {
    if (!octets && octets !== 0) {
      return '';
    }
    if (octets < 1024) {
      return octets + ' o';
    }
    if (octets < 1024 * 1024) {
      return Math.round(octets / 1024) + ' Ko';
    }
    return (octets / (1024 * 1024)).toFixed(1).replace('.', ',') + ' Mo';
  }

  private get matricule(): string {
    const matricule = this.accountService.getMatricule();
    return matricule ? String(matricule) : '';
  }
}