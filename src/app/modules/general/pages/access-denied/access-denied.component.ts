import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-access-denied',
  template: `
    <div class="main-content">
      <section class="access-panel">
        <i class="fa" [ngClass]="profileError ? 'fa-exclamation-triangle' : 'fa-lock'" aria-hidden="true"></i>
        <h3>{{ profileError ? 'Profil indisponible' : 'Accès non autorisé' }}</h3>
        <p *ngIf="profileError">
          Impossible de vérifier votre profil auprès du serveur. Réessayez après avoir vérifié la connexion à l’API.
        </p>
        <p *ngIf="!profileError">Votre profil ne dispose pas des droits nécessaires pour accéder à cette page.</p>
        <a routerLink="/general/dashboard">Retour à l’accueil</a>
      </section>
    </div>
  `,
  styles: [`
    .main-content { padding: 18px; background: #eef3f8; }
    .access-panel { padding: 42px 24px; border: 1px solid #dfe5ef; background: #fff; color: #445a7a; text-align: center; }
    .access-panel > i { color: #123c78; font-size: 32px; }
    .access-panel h3 { margin: 14px 0 8px; color: #123c78; font-weight: 800; }
    .access-panel p { margin: 0 auto 18px; max-width: 520px; }
    .access-panel a { color: #123c78; font-weight: 700; }
  `],
})
export class AccessDeniedComponent {
  profileError: boolean;

  constructor(route: ActivatedRoute) {
    this.profileError = route.snapshot.queryParamMap.get('erreur') === 'profil';
  }
}
