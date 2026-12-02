import { Component, OnInit } from '@angular/core';
import { NotificationDto, NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notifications',
  template: `
    <div class="card">
      <div class="card-body">
        <div class="notif-head">
          <h4 class="notif-titre">Notifications</h4>
          <div class="notif-actions">
            <button type="button" [class.actif]="!seulementNonLues" (click)="seulementNonLues = false">Toutes</button>
            <button type="button" [class.actif]="seulementNonLues" (click)="seulementNonLues = true">Non lues</button>
            <button type="button" (click)="charger()">Actualiser</button>
          </div>
        </div>

        <p class="notif-info" *ngIf="chargement">Chargement…</p>
        <p class="notif-info erreur" *ngIf="erreur">{{ erreur }}</p>
        <p class="notif-info" *ngIf="!chargement && !erreur && affichees.length === 0">Aucune notification.</p>

        <ul class="notif-liste">
          <li *ngFor="let n of affichees" class="notif-item" [class.non-lue]="n.lue === 'N'" (click)="marquerLue(n)">
            <div class="notif-ligne">
              <span class="notif-tag" [attr.data-evt]="n.evenement">{{ libelle(n.evenement) }}</span>
              <span class="notif-date">{{ n.dateEnvoi | date: 'dd/MM/yyyy HH:mm' }}</span>
            </div>
            <div class="notif-message">{{ n.incident?.objet || libelle(n.evenement) }}</div>
            <div class="notif-incident" *ngIf="n.incident">
              Incident {{ n.incident.numeroIncident || n.incident.idIncident }}
            </div>
          </li>
        </ul>
      </div>
    </div>
  `,
  styles: [
    `
      .notif-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
      .notif-titre { margin: 0; }
      .notif-actions { display: flex; gap: 6px; }
      .notif-actions button {
        padding: 6px 12px; border: 1px solid #ccc; border-radius: 6px;
        background: #fff; color: #333; cursor: pointer;
      }
      .notif-actions button.actif { background: #103373; border-color: #103373; color: #fff; }
      .notif-info { margin: 16px 0; color: #666; }
      .notif-info.erreur { color: #d92d20; }
      .notif-liste { list-style: none; margin: 16px 0 0; padding: 0; }
      .notif-item {
        padding: 12px 14px; margin-bottom: 8px; border: 1px solid #e3e6ea;
        border-radius: 8px; cursor: pointer; background: #fff;
      }
      .notif-item:hover { border-color: #103373; }
      .notif-item.non-lue { background: #eef3ff; border-left: 4px solid #103373; }
      .notif-item.non-lue .notif-message { font-weight: 600; }
      .notif-ligne { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
      .notif-tag { padding: 2px 8px; border-radius: 10px; font-size: 12px; font-weight: 600; background: #e5e7eb; }
      .notif-tag[data-evt='DECLARATION'] { background: #dbe6ff; }
      .notif-tag[data-evt='AFFECTATION'] { background: #fde9c0; }
      .notif-tag[data-evt='RESOLUTION'] { background: #cdeed7; }
      .notif-tag[data-evt='CLOTURE'] { background: #d9dce1; }
      .notif-date, .notif-incident { font-size: 12px; color: #666; }
      .notif-incident { margin-top: 4px; }
    `,
  ],
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationDto[] = [];
  seulementNonLues = false;
  chargement = false;
  erreur = '';

  private libelles: { [evenement: string]: string } = {
    DECLARATION: 'Nouvel incident',
    AFFECTATION: 'Affectation',
    RESOLUTION: 'Résolution',
    CLOTURE: 'Clôture',
    COMMENTAIRE: 'Commentaire',
    REOUVERTURE: 'Réouverture',
  };

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.charger();
  }

  get affichees(): NotificationDto[] {
    return this.seulementNonLues ? this.notifications.filter((n) => n.lue === 'N') : this.notifications;
  }

  libelle(evenement: string): string {
    return this.libelles[evenement] || evenement;
  }

  charger(): void {
    this.chargement = true;
    this.erreur = '';
    this.notificationService.lister().subscribe(
      (liste) => {
        this.notifications = liste || [];
        this.chargement = false;
      },
      () => {
        this.erreur = 'Impossible de charger les notifications (le backend est-il lancé ?).';
        this.chargement = false;
      }
    );
    this.notificationService.rafraichirCompteur();
  }

  
  marquerLue(n: NotificationDto): void {
    if (n.lue !== 'N') {
      return;
    }
    this.notificationService.marquerLue(n.idNotification).subscribe(
      () => (n.lue = 'O'),
      () => (this.erreur = 'Impossible de marquer la notification comme lue.')
    );
  }
}