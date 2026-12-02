import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataTableComponent } from './data-table.component';
import { FilterMenuComponent } from '../filter-menu/filter-menu.component';

describe('DataTableComponent', () => {
  let component: DataTableComponent;
  let fixture: ComponentFixture<DataTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommonModule, FormsModule],
      declarations: [DataTableComponent, FilterMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DataTableComponent);
    component = fixture.componentInstance;
  });

  it('should read status and priority values from both nested and flat API payloads', () => {
    const row = {
      statut: 'EN COURS',
      priorite: 'GRAVE',
      statutObj: { libelle: 'NOUVEAU' },
      prioriteObj: { libelle: 'Moyenne' },
    };

    expect(component.getCellValue(row, { key: 'statut.libelle', label: 'STATUT', type: 'status' })).toBe('EN COURS');
    expect(component.getCellValue(row, { key: 'priorite.libelle', label: 'PRIORITÉ', type: 'priority' })).toBe('GRAVE');
    expect(component.getCellValue(row, { key: 'statutObj.libelle', label: 'STATUT', type: 'status' })).toBe('NOUVEAU');
    expect(component.getCellValue(row, { key: 'prioriteObj.libelle', label: 'PRIORITÉ', type: 'priority' })).toBe('Moyenne');
  });

  it('should map grave priority to red and in-progress status to blue', () => {
    expect(component.getBadgeClass({ key: 'priorite', label: 'PRIORITÉ', type: 'priority' }, 'grave')).toBe('badge-critical');
    expect(component.getBadgeClass({ key: 'statut', label: 'STATUT', type: 'status' }, 'EN COURS')).toBe('badge-progress');
  });
});
