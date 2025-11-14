import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EvaluatorTasksComponent } from './evaluator-tasks.component';

describe('EvaluatorTasksComponent', () => {
  let component: EvaluatorTasksComponent;
  let fixture: ComponentFixture<EvaluatorTasksComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EvaluatorTasksComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EvaluatorTasksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
