import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { IncidentService } from '../../services/incident.service';
import { NotificationService } from '../../services/notification.service';

declare interface RouteInfo {
  path: string;
  title: string;
  icon: string;
  class: string;
  profiles: string[];
}
export const ROUTES: RouteInfo[] = [
  {
    path: '/general/dashboard',
    title: 'Dashboard',
    icon: 'business_chart-bar-32',
    class: '',
    profiles: ['R', 'S'],
  },
  {
    path: '/general/incidents',
    title: 'Incidents',
    icon: 'files_paper',
    class: '',
    profiles: ['D'],
  },
  {
    path: '/general/historique',
    title: 'Historique',
    icon: 'ui-1_calendar-60',
    class: '',
    profiles: ['D', 'S', 'R'],
  },
  {
    path: '/general/support',
    title: 'Espace Agent Support',
    icon: 'design_bullet-list-67',
    class: '',
    profiles: ['S'],
  },
  {
    path: '/general/supervision',
    title: 'Supervision',
    icon: 'business_chart-bar-32',
    class: '',
    profiles: ['R'],
  },
  {
    path: '/general/connaissances',
    title: 'Base de connaissances',
    icon: 'education_agenda-bookmark',
    class: '',
    profiles: ['S', 'R'],
  },
  {
    path: '/general/notifications',
    title: 'Notifications',
    icon: 'ui-1_bell-53',
    class: '',
    profiles: ['D', 'S', 'R'],
  },
  {
    path: '/general/recurrences',
    title: 'Récurrences',
    icon: 'arrows-1_refresh-69',
    class: '',
    profiles: ['S', 'R'],
  },
  {
    path: '/general/administration',
    title: 'Administration',
    icon: 'ui-1_settings-gear-63',
    class: '',
    profiles: ['R'],
  },
  {
    path: '/general/recherche',
    title: 'Recherche',
    icon: 'ui-1_zoom-bold',
    class: '',
    profiles: ['D', 'S', 'R'],
  },
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit, OnDestroy {
  menuItems: any[] = [];
  @Input() config: any = null;
  profileError = false;

  nonLues = 0;
  private nonLuesSub: Subscription | null = null;

  constructor(
    private accountService: AccountService,
    private incidentService: IncidentService,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    const matricule = this.accountService.getMatricule();
    if (!matricule) {
      this.profileError = true;
      return;
    }

    this.nonLuesSub = this.notificationService.nonLues$.subscribe((n) => (this.nonLues = n));
    this.notificationService.demarrerSurveillance();

    this.incidentService.getProfile(matricule).subscribe(
      (profile) => {
        this.menuItems = profile?.actif === 'O'
          ? ROUTES.filter((menuItem) => menuItem.profiles.includes(profile.profil))
          : [];
        this.profileError = profile?.actif !== 'O';
      },
      () => {
        this.menuItems = [];
        this.profileError = true;
      }
    );
  }

  ngOnDestroy(): void {
    if (this.nonLuesSub) {
      this.nonLuesSub.unsubscribe();
    }
    this.notificationService.arreterSurveillance();
  }
}