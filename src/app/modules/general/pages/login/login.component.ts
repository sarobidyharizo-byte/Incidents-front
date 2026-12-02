import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { IncidentService } from '../../services/incident.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-page">
      <div class="login-card">
        <img class="login-logo" src="assets/img/logocnaps.JPG" alt="CNaPS" />
        <h3 class="login-titre">Gestion des incidents</h3>
        <p class="login-sous-titre">CNaPS Madagascar</p>
        <div class="login-demo">Mode démonstration : connexion sans mot de passe</div>

        <form (ngSubmit)="seConnecter()">
          <label for="login-matricule">Matricule</label>
          <input
            id="login-matricule"
            name="matricule"
            type="text"
            class="form-control"
            autocomplete="username"
            [(ngModel)]="matricule"
            [disabled]="chargement"
          />

          <label for="login-profil">Je me connecte en tant que</label>
          <select
            id="login-profil"
            name="profil"
            class="form-control"
            [(ngModel)]="profilChoisi"
            [disabled]="chargement"
          >
            <option value="" disabled>Choisissez votre profil</option>
            <option value="D">Déclarant</option>
            <option value="S">Agent support</option>
            <option value="R">Responsable de l'application</option>
          </select>

          <div class="login-erreur" *ngIf="erreur" role="alert">{{ erreur }}</div>

          <button type="submit" class="login-bouton" [disabled]="chargement">
            {{ chargement ? 'Vérification…' : 'Se connecter' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .login-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: linear-gradient(160deg, #103373 0%, #1c4fa3 100%);
      }
      .login-card {
        width: 100%;
        max-width: 380px;
        padding: 32px 28px;
        border-radius: 12px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
        text-align: center;
      }
      .login-logo { height: 64px; margin-bottom: 12px; }
      .login-titre { margin: 0; color: #103373; font-weight: 700; }
      .login-sous-titre { margin: 4px 0 14px; color: #666; font-size: 0.9em; }
      .login-demo {
        display: inline-block;
        margin-bottom: 8px;
        padding: 4px 10px;
        border-radius: 12px;
        background: #fff4d6;
        color: #8a5a00;
        font-size: 0.78em;
        font-weight: 600;
      }
      form { text-align: left; }
      label { display: block; margin: 12px 0 4px; font-size: 0.85em; font-weight: 600; color: #333; }
      .login-erreur {
        margin-top: 14px;
        padding: 8px 12px;
        border-radius: 6px;
        background: #fdecea;
        color: #b42318;
        font-size: 0.9em;
      }
      .login-bouton {
        width: 100%;
        margin-top: 20px;
        padding: 10px;
        border: 0;
        border-radius: 6px;
        background: #103373;
        color: #fff;
        font-weight: 600;
        cursor: pointer;
      }
      .login-bouton:disabled { opacity: 0.6; cursor: default; }
    `,
  ],
})
export class LoginComponent implements OnInit {
  matricule = '';
  profilChoisi = '';
  erreur = '';
  chargement = false;

  // Page d'accueil selon le profil (même logique que ProfileGuard)
  private accueil: { [profil: string]: string } = {
    D: '/general/incidents',
    S: '/general/support',
    R: '/general/dashboard',
  };

  constructor(
    private incidentService: IncidentService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const queryParams = this.route.snapshot.queryParams;
    if (queryParams.tkn) {
      this.router.navigate(['/general'], { queryParams });
      return;
    }

    if (!environment.LOGIN_SIMPLE) {
      this.router.navigate(['/general'], {
        queryParams,
      });
      return;
    }

    // Let the simple login form start a fresh session instead of reusing
    // a portal token or matricule left in this browser session.
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('matricule_simple');
  }

  seConnecter(): void {
    const matricule = this.matricule.trim();
    if (!matricule) {
      this.erreur = 'Saisissez votre matricule.';
      return;
    }
    if (!this.profilChoisi) {
      this.erreur = 'Choisissez votre profil.';
      return;
    }

    this.chargement = true;
    this.erreur = '';

    this.incidentService.getProfile(matricule).subscribe(
      (profil) => {
        const correspond = profil && profil.actif === 'O' && profil.profil === this.profilChoisi;
        if (!correspond) {
          this.echec();
          return;
        }
        sessionStorage.removeItem('user');
        sessionStorage.setItem('matricule_simple', matricule);
        localStorage.setItem('demo_matricule', matricule);
        this.router.navigate([this.accueil[profil.profil]]);
      },
      () => this.echec()
    );
  }

  /** Même message pour « matricule inconnu » et « mauvais profil » : on ne révèle rien sur les agents. */
  private echec(): void {
    sessionStorage.removeItem('matricule_simple');
    this.chargement = false;
    this.erreur = 'Matricule ou profil incorrect.';
  }
}