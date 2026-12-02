import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { DemoSwitchComponent } from './demo-switch.component';

describe('DemoSwitchComponent', () => {
  let fixture: ComponentFixture<DemoSwitchComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      declarations: [DemoSwitchComponent],
      imports: [CommonModule, FormsModule],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('selects the configured default account instead of the first option', () => {
    fixture = TestBed.createComponent(DemoSwitchComponent);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select.value).toBe('S001');
  });

  it('selects the account saved for the demo session', () => {
    localStorage.setItem('demo_matricule', 'R001');

    fixture = TestBed.createComponent(DemoSwitchComponent);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select.value).toBe('R001');
  });
});
