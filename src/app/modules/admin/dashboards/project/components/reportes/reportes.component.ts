import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ProjectService } from '../../project.service';

@Component({
    selector: 'app-reportes',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './reportes.component.html'
})
export class ReportesComponent implements OnInit {

    evaluaciones: any[] = [];
    usuarios: any[] = [];
    competencias: any[] = [];
    resultados: any[] = [];

    form: FormGroup;

    constructor(
        private fb: FormBuilder,
        private service: ProjectService
    ) {
        this.form = this.fb.group({
            id_evaluacion: [null],
            id_usuario_evaluado: [null],
            id_competencia: [null]
        });
    }

    ngOnInit(): void {
        this.loadData();
    }

    loadData(): void {
        this.service.getEvaluaciones().subscribe(r => this.evaluaciones = r);
        this.service.getUsuarios().subscribe(u => this.usuarios = u);
        this.service.getCompetencias().subscribe(c => this.competencias = c);
        this.loadReport();
    }

    loadReport(): void {
        const filter = this.form.value;
        this.service.getConsolidado(filter).subscribe(res => {
            this.resultados = res;
        });
    }

    limpiarFiltros(): void {
        this.form.reset();
        this.loadReport();
    }

    // ============================================================
    // 🔍 Métodos auxiliares para mostrar nombres en el HTML
    // ============================================================

    getEvaluacionNombre(id: number): string {
        const evalItem = this.evaluaciones?.find((e: any) => e.id_evaluacion === id);
        return evalItem ? evalItem.nombre : '';
    }

    getUsuarioNombre(id: number): string {
        const usuario = this.usuarios?.find((u: any) => u.id_usuario === id);
        return usuario ? usuario.nombre : '';
    }

    getCompetenciaNombre(id: number): string {
        const comp = this.competencias?.find((c: any) => c.id_competencia === id);
        return comp ? comp.nombre : '';
    }
}
