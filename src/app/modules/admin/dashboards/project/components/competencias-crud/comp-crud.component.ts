import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
    selector: 'app-comp-crud',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './comp-crud.component.html'
})
export class CompCrudComponent implements OnInit {

    competencias: any[] = [];
    form: FormGroup;
    editing: boolean = false;
    selectedId: number | null = null;

    constructor(
        private fb: FormBuilder,
        private service: ProjectService
    ) {
        this.form = this.fb.group({
            id_entidad: [1, Validators.required],   // entidad por defecto
            nombre: ['', Validators.required],
            banco: [false],
            id_status: [1]
        });
    }

    ngOnInit(): void {
        this.getCompetencias();
    }

    getCompetencias(): void {
        this.service.getCompetencias().subscribe(r => {
            this.competencias = r;
        });
    }

    create(): void {
        if (this.form.invalid) return;

        this.service.createCompetencia(this.form.value).subscribe(() => {
            this.form.reset({ id_entidad: 1, banco: false, id_status: 1 });
            this.getCompetencias();
        });
    }

    edit(item: any): void {
        this.editing = true;
        this.selectedId = item.id_competencia;

        this.form.patchValue({
            id_entidad: item.id_entidad,
            nombre: item.nombre,
            banco: item.banco,
            id_status: item.id_status
        });
    }

    update(): void {
        if (!this.selectedId) return;

        this.service.updateCompetencia(this.selectedId, this.form.value)
            .subscribe(() => {
                this.editing = false;
                this.selectedId = null;
                this.form.reset({ id_entidad: 1, banco: false, id_status: 1 });
                this.getCompetencias();
            });
    }

    delete(id: number): void {
        this.service.deleteCompetencia(id).subscribe(() => {
            this.getCompetencias();
        });
    }

    cancel(): void {
        this.editing = false;
        this.selectedId = null;
        this.form.reset({ id_entidad: 1, banco: false, id_status: 1 });
    }
}
