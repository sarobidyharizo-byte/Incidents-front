import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
})
export class PageHeaderComponent {
  @Input() heading = '';
  @Input() subtitle = '';
  @Input() searchable = true;
  @Input() refreshable = true;
  @Input() searchLabel = 'Rechercher';
  @Input() loading = false;
  @Input() searchQuery = '';
  @Input() actionLabel = '';
  @Input() actionIcon = 'bi-plus-lg';
  @Output() actionClick = new EventEmitter<void>();
  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();

  onSearch(value: string): void {
    this.searchQuery = value;
    this.searchQueryChange.emit(value);
  }
}