import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';

export interface FilterMenuOption {
  value: string;
  label: string;
}

let nextFilterMenuId = 0;

@Component({
  selector: 'app-filter-menu',
  templateUrl: './filter-menu.component.html',
  styleUrls: ['./filter-menu.component.scss'],
})
export class FilterMenuComponent {
  @ViewChild('filterToggle') filterToggle!: ElementRef<HTMLButtonElement>;
  @Input() options: FilterMenuOption[] = [];
  @Input() value = '';
  @Input() allLabel = 'Tous';
  @Input() ariaLabel = 'Filtrer';
  @Output() valueChange = new EventEmitter<string>();

  readonly panelId = `filter-menu-${nextFilterMenuId++}`;
  isOpen = false;

  constructor(private elementRef: ElementRef<HTMLElement>) {}

  toggle(): void {
    this.isOpen = !this.isOpen;
  }

  select(value: string): void {
    this.valueChange.emit(value);
    this.isOpen = false;
    this.filterToggle.nativeElement.focus();
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.isOpen = false;
    }
  }

  @HostListener('keydown.escape', ['$event'])
  closeOnEscape(event: KeyboardEvent): void {
    if (this.isOpen) {
      event.preventDefault();
      this.isOpen = false;
      this.filterToggle.nativeElement.focus();
    }
  }
}
