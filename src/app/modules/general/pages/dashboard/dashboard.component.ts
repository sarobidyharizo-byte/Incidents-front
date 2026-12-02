import { Component, OnInit } from '@angular/core';
import { IncidentService } from '../../services/incident.service';

interface ChartPoint {
  x: number;
  y: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  stats: any = {
    totalIncidents: 0,
    incidentsNouveaux: 0,
    incidentsEnCours: 0,
    incidentsResolus: 0,
    parPriorite: {},
    parMois: {},
    parApplication: {},
  };
  loading = true;
  apiError = '';

  constructor(private incidentService: IncidentService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.apiError = '';
    this.incidentService.getDashboardStats().subscribe(
      (response) => {
        this.stats = { ...this.stats, ...response };
        this.loading = false;
      },
      (error) => {
        this.apiError = this.incidentService.getErrorMessage(error, 'Chargement du tableau de bord impossible');
        this.loading = false;
      }
    );
}

  get priorityItems(): Array<{ label: string; value: number; color: string }> {
    const entries = Object.entries(this.stats.parPriorite || {});
    const colors = ['#ff4d4f', '#ff8a00', '#ffc107', '#10c98a'];
    return entries.map(([label, value], index) => ({
      label,
      value: Number(value),
      color: colors[index % colors.length],
    }));
  }

  get priorityRing(): string {
    const total = this.priorityItems.reduce((sum, item) => sum + item.value, 0);
    if (!total) {
      return 'conic-gradient(#e8eef7 0deg 360deg)';
    }

    let current = 0;
    const ranges = this.priorityItems.map((item) => {
      const start = current;
      current += (item.value / total) * 360;
      return `${item.color} ${start}deg ${current}deg`;
    });
    return `conic-gradient(${ranges.join(', ')})`;
  }

  get monthEntries(): Array<{ label: string; value: number }> {
    return Object.entries(this.stats.parMois || {})
      .map(([label, value]) => ({ label, value: Number(value) }))
      .slice(-6);
  }

  get chartPoints(): ChartPoint[] {
    const values = this.monthEntries.map((entry) => entry.value);
    if (!values.length) {
      return [];
    }
    const max = Math.max(...values, 40);
    const stepX = values.length > 1 ? 400 / (values.length - 1) : 200;
    return values.map((value, index) => ({
      x: index * stepX,
      y: 200 - (value / max) * 200,
    }));
  }

  get chartLinePoints(): string {
    return this.chartPoints.map((point) => `${point.x},${point.y}`).join(' ');
  }

  get chartAreaPoints(): string {
    if (!this.chartPoints.length) {
      return '';
    }
    const first = this.chartPoints[0];
    const last = this.chartPoints[this.chartPoints.length - 1];
    return `${first.x},200 ${this.chartLinePoints} ${last.x},200`;
  }

  get applicationItems(): Array<{ label: string; value: number; width: number }> {
    const entries = Object.entries(this.stats.parApplication || {})
      .map(([label, value]) => ({ label, value: Number(value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const max = Math.max(...entries.map((item) => item.value), 1);
    return entries.map((item) => ({ ...item, width: (item.value / max) * 100 }));
  }

}
