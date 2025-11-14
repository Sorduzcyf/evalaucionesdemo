import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
    selector: 'app-eval-crud',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, FormsModule],
    templateUrl: './eval-crud.component.html'
})
export class EvalCrudComponent implements OnInit {

    evaluaciones: any[] = [];
    competencias: any[] = [];
    preguntas: any[] = [];
    tiposEvaluacion: any[] = []; // ✅ Nuevo catálogo
    form: FormGroup;
    editing: boolean = false;
    selectedId: number | null = null;

    constructor(
        private fb: FormBuilder,
        private service: ProjectService
    ) {
        this.form = this.fb.group({
            nombre: ['', Validators.required],
            descripcion: [''],
            id_tipoevaluacion: [null, Validators.required], // ✅ campo nuevo
            fecha_inicio: [''],
            fecha_cierre: [''],
            anonimato: [false]
        });
    }

    ngOnInit(): void {
        this.getData();
        this.loadCompetenciasYPreguntas();
        this.loadTiposEvaluacion(); // ✅ Carga catálogo
    }

    // ============================================================
    // Cargar evaluaciones existentes
    // ============================================================
    getData(): void {
        this.service.getEvaluaciones().subscribe(r => {
            this.evaluaciones = r;
        });
    }

    // ============================================================
    // Cargar competencias y preguntas
    // ============================================================
    loadCompetenciasYPreguntas(): void {
        this.service.getCompetencias().subscribe(c => this.competencias = c);
        this.service.getPreguntas().subscribe(p => {
            this.preguntas = p.map((x: any) => ({ ...x, seleccionada: false }));
        });
    }

    // ============================================================
    // Cargar tipos de evaluación
    // ============================================================
    loadTiposEvaluacion(): void {
        this.service.getTiposEvaluacion().subscribe(t => this.tiposEvaluacion = t);
    }

    // ============================================================
    // Crear nueva evaluación con preguntas asociadas
    // ============================================================
    create(): void {
        if (this.form.invalid) {
            alert('Por favor complete los campos requeridos');
            return;
        }

        const body = {
            id_entidad: 1, // 🔧 Puedes reemplazar por la entidad activa del usuario logueado
            ...this.form.value,
            preguntas: this.preguntas
                .filter(p => p.seleccionada)
                .map(p => p.id_pregunta)
        };

        this.service.createEvaluacion(body).subscribe(() => {
            alert('✅ Evaluación creada correctamente');
            this.form.reset();
            this.getData();
            this.loadCompetenciasYPreguntas();
        });
    }

    // ============================================================
    // Editar evaluación existente
    // ============================================================
    edit(item: any): void {
        this.editing = true;
        this.selectedId = item.id_evaluacion;
        this.form.patchValue(item);
    }

    // ============================================================
    // Actualizar evaluación con preguntas seleccionadas
    // ============================================================
    update(): void {
        if (!this.selectedId) return;

        const body = {
            ...this.form.value,
            preguntas: this.preguntas
                .filter(p => p.seleccionada)
                .map(p => p.id_pregunta)
        };

        this.service.updateEvaluacion(this.selectedId, body).subscribe(() => {
            alert('✅ Evaluación actualizada');
            this.editing = false;
            this.selectedId = null;
            this.form.reset();
            this.getData();
            this.loadCompetenciasYPreguntas();
        });
    }

    // ============================================================
    // Eliminar evaluación
    // ============================================================
    delete(id: number): void {
        if (confirm('¿Seguro que deseas eliminar esta evaluación?')) {
            this.service.deleteEvaluacion(id).subscribe(() => {
                alert('🗑️ Evaluación eliminada');
                this.getData();
            });
        }
    }

    // ============================================================
    // Cancelar edición
    // ============================================================
    cancel(): void {
        this.editing = false;
        this.selectedId = null;
        this.form.reset();
        this.loadCompetenciasYPreguntas();
    }

    // ============================================================
    // Filtrar preguntas por competencia
    // ============================================================
    getPreguntasByCompetencia(id_competencia: number): any[] {
        return this.preguntas.filter(p => p.id_competencia === id_competencia);
    }
}
