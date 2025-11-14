import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
    selector: 'app-asignacion',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './asignacion.component.html',
})
export class AsignacionComponent implements OnInit {

    evaluados: any[] = [];
    usuarios: any[] = [];
    asignaciones: any[] = [];

    formEval: FormGroup;      // para registrar al evaluado
    formAsign: FormGroup;     // para asignar evaluadores
    selectedEvalId: number | null = null;

    constructor(
        private fb: FormBuilder,
        private service: ProjectService
    ) {
        this.formEval = this.fb.group({
            id_evaluado: ['', Validators.required],
            id_status: [1]
        });

        this.formAsign = this.fb.group({
            id_evaluador: ['', Validators.required],
            id_status: [1]
        });
    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.service.getUsuarios().subscribe(users => {
            this.usuarios = users;
        });

        this.service.getEvaluados().subscribe(evalList => {
            this.evaluados = evalList;
        });

        this.service.getAsignaciones().subscribe(asg => {
            this.asignaciones = asg;
        });
    }

    // Crear evaluado
    createEvaluado(): void {
        if (this.formEval.invalid) return;

        this.service.createEvaluado(this.formEval.value).subscribe(() => {
            this.formEval.reset({ id_status: 1 });
            this.loadData();
        });
    }

    // Guardar quien evalúa
    asignarEvaluador(): void {
        if (this.formAsign.invalid || !this.selectedEvalId) return;

        const body = {
            id_asignacionevaluado: this.selectedEvalId,
            id_evaluador: this.formAsign.value.id_evaluador,
            id_status: 1
        };

        this.service.createAsignacion(body).subscribe(() => {
            this.formAsign.reset({ id_status: 1 });
            this.loadData();
        });
    }

    seleccionarEvaluado(id: number): void {
        this.selectedEvalId = id;
    }

    // Eliminar asignación
    deleteAsignacion(id: number): void {
        this.service.deleteAsignacion(id).subscribe(() => {
            this.loadData();
        });
    }

    // Eliminar evaluado
    deleteEvaluado(id: number): void {
        this.service.deleteEvaluado(id).subscribe(() => {
            this.loadData();
        });
    }

    // ============================================================
    // 🔍 Nuevos métodos seguros para mostrar nombres en el HTML
    // ============================================================

    getEvaluadoNombre(id: number): string {
        const evaluado = this.usuarios?.find((u: any) => u.id_usuario === id);
        return evaluado ? evaluado.nombre : '';
    }

    getEvaluadorNombre(id: number): string {
        const evaluador = this.usuarios?.find((u: any) => u.id_usuario === id);
        return evaluador ? evaluador.nombre : '';
    }
}
