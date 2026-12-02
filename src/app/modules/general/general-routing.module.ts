import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GeneralComponent } from './general.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { IncidentsComponent } from './pages/incidents/incidents.component';
import { HistoriqueComponent } from './pages/historique/historique.component';
import { OperationsComponent } from './pages/operations/operations.component';
import { AccessDeniedComponent } from './pages/access-denied/access-denied.component';
import { ProfileGuard } from './guard/profile.guard';
import { NotificationsComponent } from './pages/notification/notification.component';
import { ConnaissancesComponent } from './pages/connaissances/connaissances/connaissances.component';
import { RecurrencesComponent } from './pages/recurrences/recurrences.component';
import { AdministrationComponent } from './pages/administration/administration.component';
import { RechercheComponent } from './components/recherche/recherche.component';

const routes: Routes = [
  {
    path: '',
    component: GeneralComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['R', 'S'] },
      },
      {
        path: 'incidents',
        component: IncidentsComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['D'] },
      },
      {
        path: 'historique',
        component: HistoriqueComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['D', 'S', 'R'] },
      },
      {
        path: 'notifications',
        component: NotificationsComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['D', 'S', 'R'] },
      },
      {
        path: 'support',
        component: OperationsComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['S'], role: 'S' },
      },
      {
        path: 'supervision',
        component: OperationsComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['R'], role: 'R' },
      },
      {
        path: 'connaissances',
        component: ConnaissancesComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['S', 'R'] },
      },
      {
        path: 'recurrences',
        component: RecurrencesComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['S', 'R'] },
      },
    
      {
        path: 'administration',
        component: AdministrationComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['R'] },
      },
      {
        path: 'recherche',
        component: RechercheComponent,
        canActivate: [ProfileGuard],
        data: { profiles: ['D', 'S', 'R'] },
      },

      { path: 'acces-refuse', component: AccessDeniedComponent },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GeneralRoutingModule {}
