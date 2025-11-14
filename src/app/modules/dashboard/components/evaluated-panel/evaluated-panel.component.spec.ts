import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluatedPanelComponent } from './evaluated-panel.component';

describe('EvaluatedPanelComponent', () => {
  let component: EvaluatedPanelComponent;
  let fixture: ComponentFixture<EvaluatedPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EvaluatedPanelComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EvaluatedPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
