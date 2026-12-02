import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { GeneralRoutingModule } from './general-routing.module';
import { GeneralComponent } from './general.component';
import { DocumentationComponent } from './pages/documentation/documentation.component';
import { PageVideComponent } from './pages/page-vide/page-vide.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { IncidentsComponent } from './pages/incidents/incidents.component';
import { HistoriqueComponent } from './pages/historique/historique.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { FooterComponent } from './components/footer/footer.component';
import { NavbarComponent } from './components/navbar/navbar.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { OperationsComponent } from './pages/operations/operations.component';
import { AccessDeniedComponent } from './pages/access-denied/access-denied.component';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { LoaderComponent } from './components/loader/loader.component';
import { FilterMenuComponent } from './components/filter-menu/filter-menu.component';
import { NotificationsComponent } from './pages/notification/notification.component';
import { ConnaissancesComponent } from './pages/connaissances/connaissances/connaissances.component';
import { PiecesJointesComponent } from './pages/pieceJointe/pieceJointe.component';
import { CommentairesComponent } from './components/commentaires/commentaires.component';
import { SolutionDeclarantComponent } from './components/solution-declarant/solution-declarant.component';
import { RecurrencesComponent } from './pages/recurrences/recurrences.component';
import { AdministrationComponent } from './pages/administration/administration.component';
import { StatsApplicationsComponent } from './components/stats-applications/stats-applications.component';
import { ReouvertureComponent } from './components/reouverture/reouverture.component';
import { RechercheComponent } from './components/recherche/recherche.component';
import { ModificationIncidentComponent } from './components/modification-incident/modification-incident.component';
import { DemoSwitchComponent } from './components/demo-switch/demo-switch.component';

@NgModule({
  declarations: [
    GeneralComponent,
    LoaderComponent,
    AdministrationComponent,
    RechercheComponent,
    ModificationIncidentComponent,
    ReouvertureComponent,
    StatsApplicationsComponent,
    FilterMenuComponent,
    SolutionDeclarantComponent,
    RecurrencesComponent,
    DocumentationComponent,
    CommentairesComponent,
    PiecesJointesComponent,
    NotificationsComponent,
    ConnaissancesComponent,
    PageVideComponent,
    DashboardComponent,
    IncidentsComponent,
    HistoriqueComponent,
    PageHeaderComponent,
    DataTableComponent,
    FooterComponent,
    NavbarComponent,
    SidebarComponent,
    DemoSwitchComponent,
    OperationsComponent,
    AccessDeniedComponent,
  ],
  imports: [CommonModule, FormsModule, GeneralRoutingModule],
  exports: [FooterComponent, NavbarComponent, SidebarComponent],
})
export class GeneralModule {}
