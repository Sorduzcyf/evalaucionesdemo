import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
  selector: 'app-preg-crud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './preg-crud.component.html'
})
export class PregCrudComponent implements OnInit {
  preguntas: any[] = [];
  competencias: any[] = [];
  form: FormGroup;
  editing = false;
  selectedId: number | null = null;

  constructor(private fb: FormBuilder, private service: ProjectService) {
    this.form = this.fb.group({
      texto_pregunta: ['', Validators.required],
      id_competencia: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.service.getPreguntas().subscribe(r => this.preguntas = r);
    this.service.getCompetencias().subscribe(c => this.competencias = c);
  }

  create(): void {
    if (this.form.invalid) return;
    this.service.createPregunta(this.form.value).subscribe(() => {
      this.form.reset();
      this.loadData();
    });
  }

  edit(item: any): void {
    this.editing = true;
    this.selectedId = item.id_pregunta;
    this.form.patchValue(item);
  }

  update(): void {
    if (!this.selectedId) return;
    this.service.updatePregunta(this.selectedId, this.form.value).subscribe(() => {
      this.editing = false;
      this.selectedId = null;
      this.form.reset();
      this.loadData();
    });
  }

  delete(id: number): void {
    this.service.deletePregunta(id).subscribe(() => this.loadData());
  }

  cancel(): void {
    this.editing = false;
    this.selectedId = null;
    this.form.reset();
  }
  getNombreCompetencia(id_competencia: number): string {
  const comp = this.competencias.find(c => c.id_competencia === id_competencia);
  return comp ? comp.nombre : '';
}

}
