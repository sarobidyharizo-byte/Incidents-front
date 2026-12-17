import { Component } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-demo-switch',
  template: `
    <div class="demo-switch" *ngIf="afficher">
      <div class="demo-titre">
        <i class="now-ui-icons users_single-02" aria-hidden="true"></i>
        <p>Compte démo</p>
      </div>
      <select
        (change)="changer($any($event.target).value)"
        aria-label="Changer de compte de démonstration"
      >
        <option value="" disabled>Choisir un compte</option>
        <option
          *ngFor="let compte of comptes"
          [value]="compte.matricule"
          [selected]="compte.matricule === courant"
        >{{ compte.libelle }}</option>
      </select>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        flex: 0 0 auto;
      }
      .demo-switch {
        margin: 10px 15px 0;
        padding: 8px;
        border-radius: 4px;
        color: #fff;
        transition: background-color 0.3s ease;
      }
      .demo-switch:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }
      .demo-titre {
        display: flex;
        align-items: center;
        min-height: 30px;
        text-transform: uppercase;
      }
      .demo-titre i {
        flex: 0 0 34px;
        margin-right: 12px;
        color: rgba(255, 255, 255, 0.8);
        font-size: 20px;
        line-height: 30px;
        text-align: center;
      }
      .demo-titre p {
        margin: 0;
        font-size: 0.8em;
        font-weight: bold;
        line-height: 30px;
        opacity: 0;
        white-space: nowrap;
        transition: opacity 0.3s ease;
      }
      select {
        display: none;
        width: 100%;
        margin-top: 6px;
        padding: 6px;
        border: 1px solid rgba(255, 255, 255, 0.45);
        border-radius: 4px;
        color: #fff;
        background: #103373;
        font: inherit;
        font-size: 12px;
      }
      option {
        color: #103373;
        background: #fff;
      }
      :host-context(.nav-open) .demo-titre p {
        opacity: 1;
      }
      :host-context(.nav-open) select {
        display: block;
      }
    `,
  ],
})
export class DemoSwitchComponent {
  afficher = !environment.production && environment.LOGIN_SIMPLE;

  // ADAPTER : matricules de votre jeu de données (voir seed-demo.js) et page d'accueil de chaque profil
  comptes = [
    { matricule: 'R001', libelle: 'Responsable (R001)', accueil: '/general/dashboard' },
    { matricule: 'S001', libelle: 'Agent support (S001)', accueil: '/general/support' },
    { matricule: 'S002', libelle: 'Agent support (S002)', accueil: '/general/support' },
    { matricule: 'D001', libelle: 'Déclarant (D001)', accueil: '/general/incidents' },
    { matricule: 'D002', libelle: 'Déclarant (D002)', accueil: '/general/incidents' },
    { matricule: 'D003', libelle: 'Déclarant (D003)', accueil: '/general/incidents' },
  ];

  courant = localStorage.getItem('demo_matricule') || environment.LOCAL_DEV_MATRICULE || '';

  changer(matricule: string): void {
    const compte = this.comptes.filter((c) => c.matricule === matricule)[0];
    if (!compte) {
      return;
    }
    sessionStorage.removeItem('user');
    localStorage.setItem('demo_matricule', matricule);
    sessionStorage.setItem('matricule_simple', matricule);
    window.location.assign(compte.accueil);
  }
}