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

  it('hides the demo account switch when simple login is disabled', () => {
    fixture = TestBed.createComponent(DemoSwitchComponent);
    fixture.detectChanges();

    const demoSwitch: HTMLElement | null = fixture.nativeElement.querySelector('.demo-switch');
    expect(demoSwitch).toBeNull();
  });

  it('does not use a saved demo account when simple login is disabled', () => {
    localStorage.setItem('demo_matricule', 'R001');

    fixture = TestBed.createComponent(DemoSwitchComponent);
    fixture.detectChanges();

    const demoSwitch: HTMLElement | null = fixture.nativeElement.querySelector('.demo-switch');
    expect(demoSwitch).toBeNull();
  });
});
