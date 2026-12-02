import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { IncidentService } from '../../services/incident.service';
import { StatistiqueService } from '../../services/statistique.service';

interface LigneApplication {
  nom: string;
  total: number;
  nouveaux: number;
  enCours: number;
  resolus: number;
  clotures: number;
  autres: number;
  taux: number;
}

@Component({
  selector: 'app-stats-applications',
  templateUrl: './stats-applications.component.html',
  styleUrls: ['./stats-applications.component.scss'],
})
export class StatsApplicationsComponent implements OnInit {
  lignes: LigneApplication[] = [];
  totaux: LigneApplication = this.ligneVide('Total');
  chargement = false;
  erreur = '';
  currentPage = 1;
  pageSize = 5;

  constructor(
    private incidentService: IncidentService,
    private statistiqueService: StatistiqueService
  ) {}

  ngOnInit(): void {
    this.charger();
  }

  charger(): void {
    this.chargement = true;
    this.erreur = '';
    this.currentPage = 1;
    this.incidentService.getApplications().subscribe(
      (applications) => {
        const liste = applications || [];
        if (!liste.length) {
          this.lignes = [];
          this.totaux = this.ligneVide('Total');
          this.currentPage = 1;
          this.chargement = false;
          return;
        }
        forkJoin(
          liste.map((application: any) =>
            this.statistiqueService.parApplication(application.idApplication).pipe(
              map((stats: any) => this.versLigne(application.nom, stats)),
              catchError(() => of(null))
            )
          )
        ).subscribe((resultats: any[]) => {
          this.lignes = resultats.filter((ligne) => ligne !== null).sort((a, b) => b.total - a.total);
          this.totaux = this.sommer(this.lignes);
          this.currentPage = Math.min(this.currentPage, this.pageCount);
          if (this.lignes.length < liste.length) {
            this.erreur = 'Certaines applications n\'ont pas pu être chargées.';
          }
          this.chargement = false;
        });
      },
      (error) => {
        this.lignes = [];
        this.chargement = false;
        this.erreur = this.incidentService.getErrorMessage(error, 'Chargement des applications impossible');
      }
    );
  }

  get lignesPagees(): LigneApplication[] {
    const debut = (this.currentPage - 1) * this.pageSize;
    return this.lignes.slice(debut, debut + this.pageSize);
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.lignes.length / this.pageSize));
  }

  get pageNumbers(): number[] {
    const visibleCount = Math.min(3, this.pageCount);
    const firstPage = Math.min(
      Math.max(1, this.currentPage - 1),
      this.pageCount - visibleCount + 1
    );
    return Array.from({ length: visibleCount }, (_, index) => firstPage + index);
  }

  setPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.pageCount);
  }

  changePageSize(size: number): void {
    this.pageSize = Number(size);
    this.currentPage = 1;
  }

  private versLigne(nom: string, stats: any): LigneApplication {
    const total = stats.totalIncidents || 0;
    const nouveaux = stats.incidentsNouveaux || 0;
    const enCours = stats.incidentsEnCours || 0;
    const resolus = stats.incidentsResolus || 0;
    const clotures = stats.incidentsClotures || 0;
    return {
      nom,
      total,
      nouveaux,
      enCours,
      resolus,
      clotures,
      autres: Math.max(0, total - nouveaux - enCours - resolus - clotures),
      taux: stats.tauxResolution || 0,
    };
  }

  private sommer(lignes: LigneApplication[]): LigneApplication {
    const somme = this.ligneVide('Total');
    lignes.forEach((l) => {
      somme.total += l.total;
      somme.nouveaux += l.nouveaux;
      somme.enCours += l.enCours;
      somme.resolus += l.resolus;
      somme.clotures += l.clotures;
      somme.autres += l.autres;
    });
    somme.taux = somme.total ? Math.round(((somme.resolus + somme.clotures) / somme.total) * 1000) / 10 : 0;
    return somme;
  }

  private ligneVide(nom: string): LigneApplication {
    return { nom, total: 0, nouveaux: 0, enCours: 0, resolus: 0, clotures: 0, autres: 0, taux: 0 };
  }
}