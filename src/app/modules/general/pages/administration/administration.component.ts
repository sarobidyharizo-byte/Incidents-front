import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { DataTableColumn } from '../../components/data-table/data-table.component';
import { AccountService } from '../../services/account.service';
import { AdministrationService } from '../../services/administration.service';
import { IncidentService } from '../../services/incident.service';

type Onglet = 'profils' | 'responsables';


@Component({
  selector: 'app-administration',
  templateUrl: './administration.component.html',
  styleUrls: ['./administration.component.scss'],
})
export class AdministrationComponent implements OnInit {
  onglet: Onglet = 'profils';
  searchQuery = '';
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  monMatricule = '';

  profils: any[] = [];
  responsables: any[] = [];
  applications: any[] = [];

  private libellesProfil: { [profil: string]: string } = {
    D: 'Déclarant',
    S: 'Agent support',
    R: 'Responsable',
  };

  colonnesProfils: DataTableColumn[] = [
    { key: 'matricule', label: 'MATRICULE' },
    { key: 'profilLibelle', label: 'PROFIL' },
    { key: 'reouvertureLibelle', label: 'RÉOUVERTURE' },
    { key: 'etatLibelle', label: 'ÉTAT', type: 'status' },
    { key: 'actions', label: 'ACTIONS', type: 'action', actionLabel: 'Modifier' },
  ];

  colonnesResponsables: DataTableColumn[] = [
    { key: 'application.nom', label: 'APPLICATION' },
    { key: 'matricule', label: 'RESPONSABLE' },
    { key: 'dateDebut', label: 'DÉBUT', type: 'date' },
    { key: 'dateFin', label: 'FIN', type: 'date' },
    { key: 'etatLibelle', label: 'ÉTAT', type: 'status' },
    { key: 'actions', label: 'ACTIONS', type: 'action', actionLabel: 'Ouvrir' },
  ];

   showProfilForm = false;
  profilEnEdition: any = null;
  profilForm = { matricule: '', profil: 'D', droitReouverture: 'N', actif: 'O' };
  formError = '';

   showResponsableForm = false;
  responsableForm = { idApplication: '', matricule: '' };

  responsableSelectionne: any = null;

  constructor(
    private administrationService: AdministrationService,
    private incidentService: IncidentService,
    private accountService: AccountService
  ) {}
 get agentsResponsables(): any[] {
    return this.profils.filter((p) => p.profil === 'R' && p.actif === 'O');
  }

  ngOnInit(): void {
    const matricule = this.accountService.getMatricule();
    this.monMatricule = matricule ? String(matricule) : '';
    this.incidentService.getApplications().subscribe(
      (items) => (this.applications = items || []),
      () => (this.applications = [])
    );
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

    this.administrationService.listerProfils().subscribe(
      (items) => {
        this.profils = (Array.isArray(items) ? items : []).map((p) => ({
          ...p,
          profilLibelle: this.libellesProfil[p.profil] || p.profil,
          reouvertureLibelle: p.droitReouverture === 'O' ? 'Autorisée' : 'Non',
          etatLibelle: p.actif === 'O' ? 'Actif' : 'Inactif',
        }));
        fin();
      },
      (error) => {
        this.profils = [];
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des profils impossible');
        fin();
      }
    );

    this.administrationService.listerResponsables().subscribe(
      (items) => {
        this.responsables = (Array.isArray(items) ? items : []).map((r) => ({
          ...r,
          etatLibelle: r.dateFin ? 'Terminé' : 'En cours',
        }));
        fin();
      },
      (error) => {
        this.responsables = [];
        this.errorMessage = this.incidentService.getErrorMessage(error, 'Chargement des responsables impossible');
        fin();
      }
    );
  }

  choisirOnglet(onglet: Onglet): void {
    this.onglet = onglet;
    this.successMessage = '';
  }

  nouveau(): void {
    if (this.onglet === 'profils') {
      this.ouvrirProfil();
    } else {
      this.ouvrirResponsable();
    }
  }

 
  ouvrirProfil(profil?: any): void {
    this.formError = '';
    this.successMessage = '';
    this.profilEnEdition = profil || null;
    this.profilForm = profil
      ? { matricule: profil.matricule, profil: profil.profil, droitReouverture: profil.droitReouverture, actif: profil.actif }
      : { matricule: '', profil: 'D', droitReouverture: 'N', actif: 'O' };
    this.showProfilForm = true;
  }

  fermerProfil(): void {
    this.showProfilForm = false;
    this.profilEnEdition = null;
  }

  enregistrerProfil(): void {
    this.formError = '';
    const matricule = this.profilForm.matricule.trim();
    if (!matricule) {
      this.formError = 'Le matricule est obligatoire.';
      return;
    }
    if (matricule.length > 20) {
      this.formError = 'Le matricule ne peut pas dépasser 20 caractères.';
      return;
    }
    if (!this.profilEnEdition && this.profils.some((p) => p.matricule === matricule)) {
      this.formError = 'Ce matricule a déjà un profil : modifiez-le depuis la liste.';
      return;
    }
     if (matricule === this.monMatricule && (this.profilForm.profil !== 'R' || this.profilForm.actif !== 'O')) {
      this.formError = 'Vous ne pouvez pas retirer votre propre profil de responsable ni le désactiver.';
      return;
    }

    const corps = {
      matricule,
      profil: this.profilForm.profil,
      droitReouverture: this.profilForm.droitReouverture,
      actif: this.profilForm.actif,
    };
    const requete: Observable<any> = this.profilEnEdition
      ? this.administrationService.modifierProfil(matricule, corps)
      : this.administrationService.creerProfil(corps);

    this.saving = true;
    requete.subscribe(
      () => {
        this.saving = false;
        this.fermerProfil();
        this.successMessage = this.profilEnEdition ? 'Profil modifié.' : 'Profil créé.';
        this.charger();
      },
      (error) => {
        this.saving = false;
        this.formError = this.incidentService.getErrorMessage(error, 'Enregistrement du profil impossible');
      }
    );
  }

  
  ouvrirResponsable(): void {
    this.formError = '';
    this.successMessage = '';
    this.responsableForm = { idApplication: '', matricule: '' };
    this.showResponsableForm = true;
  }

  fermerResponsable(): void {
    this.showResponsableForm = false;
  }

  enregistrerResponsable(): void {
    this.formError = '';
    const { idApplication, matricule } = this.responsableForm;
    if (!idApplication || !matricule) {
      this.formError = 'Choisissez l\'application et le responsable.';
      return;
    }
    if (this.responsables.some((r) => r.application && r.application.idApplication === idApplication && r.matricule === matricule && !r.dateFin)) {
      this.formError = 'Cet agent est déjà responsable de cette application.';
      return;
    }
    this.saving = true;
    this.administrationService.creerResponsable(idApplication, matricule).subscribe(
      () => {
        this.saving = false;
        this.fermerResponsable();
        this.successMessage = 'Responsabilité enregistrée.';
        this.charger();
      },
      (error) => {
        this.saving = false;
        this.formError = this.incidentService.getErrorMessage(error, 'Enregistrement de la responsabilité impossible');
      }
    );
  }

  voirResponsable(responsable: any): void {
    this.formError = '';
    this.responsableSelectionne = responsable;
  }

  fermerDetailResponsable(): void {
    this.responsableSelectionne = null;
  }

  terminerResponsable(responsable: any): void {
    if (!responsable || responsable.dateFin) {
      return;
    }
    this.saving = true;
    this.formError = '';
    this.administrationService.terminerResponsable(responsable.application.idApplication, responsable.matricule).subscribe(
      () => {
        this.saving = false;
        this.fermerDetailResponsable();
        this.successMessage = 'Responsabilité terminée : elle reste dans l\'historique.';
        this.charger();
      },
      (error) => {
        this.saving = false;
        this.formError = this.incidentService.getErrorMessage(error, 'Opération impossible');
      }
    );
  }
}