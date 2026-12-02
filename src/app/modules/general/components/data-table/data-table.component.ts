import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';

export interface DataTableColumn {
  key: string;
  label: string;
  type?: 'date' | 'status' | 'urgency' | 'priority' | 'action' | 'actions' | 'view' | 'text';
  fallbackKey?: string;
  actionLabel?: string;
}

export interface DataTableFilter {
  value: string;
  label: string;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
})
export class DataTableComponent implements OnChanges {
  @Input() columns: DataTableColumn[] = [];
  @Input() rows: any[] = [];
  @Input() emptyMessage = 'Aucun résultat.';
  @Input() searchPlaceholder = 'Rechercher...';
  @Input() showTools = true;
  @Input() query = '';
  @Output() queryChange = new EventEmitter<string>();
  @Input() pageSize = 5;
  @Input() pageSizeOptions = [5, 10, 25];
  @Input() filters: DataTableFilter[] = [];
  @Input() filterKey = '';
  @Input() loading = false;
  @Input() selectedFilter = '';
  @Output() selectedFilterChange = new EventEmitter<string>();
  @Output() rowAction = new EventEmitter<any>();
  @Output() rowView = new EventEmitter<any>();
  @Output() rowTreat = new EventEmitter<any>();

  currentPage = 1;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.query || changes.selectedFilter || changes.rows) {
      this.currentPage = 1;
    }
  }

  get filteredRows(): any[] {
    const term = this.query.trim().toLocaleLowerCase();
    return (this.rows || []).filter((row) => {
      const filterValue = this.filterKey ? this.getCellValue(row, { key: this.filterKey, label: 'Filtre', type: 'text' }) : null;
      const filterMatches = !this.selectedFilter ||
        String(filterValue ?? '').toLocaleUpperCase() === this.selectedFilter.toLocaleUpperCase() ||
        String(this.getFallbackFilterValue(row) ?? '').toLocaleUpperCase() === this.selectedFilter.toLocaleUpperCase();
      const searchMatches = !term || this.columns.some((column) => {
        const value = this.getCellValue(row, column);
        return value != null && String(value).toLocaleLowerCase().includes(term);
      });
      return filterMatches && searchMatches;
    });
  }

  get pageRows(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredRows.slice(start, start + this.pageSize);
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredRows.length / this.pageSize));
  }

  get pageNumbers(): number[] {
    const visibleCount = Math.min(3, this.pageCount);
    const currentPage = Math.min(this.currentPage, this.pageCount);
    const firstPage = Math.min(
      Math.max(1, currentPage - 1),
      this.pageCount - visibleCount + 1
    );
    return Array.from({ length: visibleCount }, (_, index) => firstPage + index);
  }

  getCellValue(row: any, column: DataTableColumn): any {
    const directValue = column.key ? this.readPath(row, column.key) : null;
    if (directValue != null && String(directValue).trim() !== '') {
      return directValue;
    }

    if (column.fallbackKey) {
      const fallbackValue = this.readPath(row, column.fallbackKey);
      if (fallbackValue != null && String(fallbackValue).trim() !== '') {
        return fallbackValue;
      }
    }

    if (row && column.key && column.key.includes('.')) {
      const rootKey = column.key.split('.')[0];
      const rootValue = row[rootKey];
      if (rootValue != null && typeof rootValue !== 'object') {
        return rootValue;
      }
      if (rootValue && typeof rootValue === 'object') {
        return this.resolveObjectLabel(rootValue);
      }
    }

    if (row && typeof row === 'object') {
      const targetKey = (column.key || '').split('.').pop() || column.key || '';
      const directMatch = Object.entries(row).find(([key]) =>
        key.toLocaleLowerCase() === targetKey.toLocaleLowerCase() || key.toLocaleLowerCase() === (column.key || '').toLocaleLowerCase()
      );
      if (directMatch && directMatch[1] != null && String(directMatch[1]).trim() !== '') {
        return typeof directMatch[1] === 'object' ? this.resolveObjectLabel(directMatch[1]) : directMatch[1];
      }
    }

    return null;
  }
  
  display(row: any, column: DataTableColumn): string {
  const value = this.getCellValue(row, column);
  return value == null || String(value).trim() === '' ? '—' : String(value);
}

isActionColumn(column: DataTableColumn): boolean {
  return column.type === 'action' || column.type === 'actions' || column.type === 'view';
}

  getBadgeClass(column: DataTableColumn, value: any): string {
    const normalized = String(value ?? '').trim().toLocaleUpperCase();

    if (column.type === 'urgency') {
      if (normalized === 'M' || normalized.includes('MAJEUR') || normalized.includes('CRIT') || normalized.includes('URG') || normalized.includes('GRAVE') || normalized.includes('TRÈS GRAVE')) return 'badge-critical';
      if (normalized === 'G' || normalized.includes('HAUT') || normalized.includes('ELEV') || normalized.includes('IMPORTANT')) return 'badge-high';
      return 'badge-low';
    }

    if (column.type === 'priority') {
      if (normalized.includes('CRIT') || normalized.includes('URG') || normalized.includes('GRAVE') || normalized.includes('TRÈS GRAVE') || normalized.includes('TRÈS-GRAVE')) return 'badge-critical';
      if (normalized.includes('HAUT') || normalized.includes('ELEV') || normalized.includes('IMPORTANT') || normalized.includes('MOY')) return 'badge-high';
      return 'badge-low';
    }

    if (normalized.includes('CLOT') || normalized.includes('RESOL') || normalized.includes('TERM') || normalized.includes('FERM')) return 'badge-done';
    if (normalized.includes('NOUVEAU') || normalized.includes('REOUVERT') || normalized.includes('REOUV') || normalized.includes('ATTENTE')) return 'badge-new';
    if (normalized.includes('COURS') || normalized.includes('AFFECT') || normalized.includes('TRAIT') || normalized.includes('TRAITEMENT')) return 'badge-progress';
    return 'badge-neutral';
  }

  setPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.pageCount);
  }

  updateSearch(): void {
    this.currentPage = 1;
    this.queryChange.emit(this.query);
    this.selectedFilterChange.emit(this.selectedFilter);
  }

  changePageSize(size: number): void {
    this.pageSize = Number(size);
    this.currentPage = 1;
  }

  private getFallbackFilterValue(row: any): any {
    if (!row || typeof row !== 'object') {
      return null;
    }

    const candidates = [
      row.statut?.codeStatut,
      row.statut?.libelle,
      row.statut,
      row.codeStatut,
      row.status,
      row.priorite?.codePriorite,
      row.priorite?.libelle,
      row.priorite,
      row.application?.nom,
      row.application?.libelle,
      row.application,
    ];

    return candidates.find((value) => value != null && String(value).trim() !== '') ?? null;
  }

  private resolveObjectLabel(value: any): any {
    if (!value || typeof value !== 'object') {
      return value ?? null;
    }

    const propertyOrder = [
      'libelle', 'label', 'designation', 'nom', 'name', 'codeStatut', 'codePriorite', 'code', 'value',
      'libelleApplication', 'nomApplication', 'appNom', 'application', 'status', 'priorite', 'statut'
    ];

    for (const key of propertyOrder) {
      if (value[key] != null && String(value[key]).trim() !== '') {
        return value[key];
      }
    }

    return Object.values(value).find((entry) => entry != null && String(entry).trim() !== '') ?? null;
  }

  private readPath(source: any, path: string): any {
    if (!path) {
      return source ?? null;
    }

    return String(path)
      .split('.')
      .filter(Boolean)
      .reduce((value, key) => {
        if (value == null) {
          return null;
        }

        if (typeof value === 'object' && Object.prototype.hasOwnProperty.call(value, key)) {
          return value[key];
        }

        if (typeof value === 'object' && key && value != null) {
          const match = Object.entries(value).find(([entryKey]) => entryKey.toLocaleLowerCase() === key.toLocaleLowerCase());
          return match ? match[1] : null;
        }

        return null;
      }, source);
  }
}
