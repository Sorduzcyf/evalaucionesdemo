/* eslint-disable */
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';

import { MatSidenavModule } from '@angular/material/sidenav';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';



import { Subject, takeUntil } from 'rxjs';

import {
    EvaluationModel,
    EvaluationSection,
    PreguntasPorSeccion,
    CompetenciaItem,
    AsignacionDemoItem,
} from '../academy-builder.types';
import { EvaluationBuilderService } from '../academy-builder.service';

@Component({
    selector: 'evaluation-details',
    standalone: true,
    templateUrl: './details.component.html',
    styleUrls: ['./details.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterLink,
        MatSidenavModule,
        MatIconModule,
        MatButtonModule,
        MatProgressBarModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        MatChipsModule,
        MatExpansionModule,
        MatCardModule,
        FormsModule,
        ReactiveFormsModule,
    ],
})
export class EvaluationDetailsComponent implements OnInit, OnDestroy {
    // Datos de la evaluación
    evaluation: EvaluationModel | null = null;
    sections: EvaluationSection[] = [];

    // Formularios simples para el demo
    evaluationForm = {
        nombre: '',
        entidad: '',
        fechaInicio: '',
        fechaCierre: '',
        anonima: true,
    };

    // Paso actual
    currentStep = 0;

    // Listas auxiliares (mock por ahora, luego DataSnap)
    competenciasDisponibles: CompetenciaItem[] = [];
    selectedCompetenciasIds: number[] = [];

    sectionsPreguntas: PreguntasPorSeccion[] = [];
    asignacionDemo: AsignacionDemoItem[] = [];

    // Layout del drawer (podrías luego enlazar con mediaWatcher)
    drawerMode: 'side' | 'over' = 'side';
    drawerOpened = true;

    // Para desuscribir
    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _builderService: EvaluationBuilderService,
        private _route: ActivatedRoute,
        private _cdr: ChangeDetectorRef
    ) {}

    // Valor numérico de la barra de progreso
    get progressValue(): number {
        if (!this.sections || this.sections.length === 0) {
            return 0;
        }
        return ((this.currentStep + 1) / this.sections.length) * 100;
    }

    // -------------------------------------------------------------------------
    // CICLO DE VIDA
    // -------------------------------------------------------------------------
    ngOnInit(): void {
        // 1. Tomar el ID de la ruta
        const idFromRoute = Number(
            this._route.snapshot.paramMap.get('id') ?? 1
        );

        // 2. Obtener la evaluación simulada desde el servicio
        this._builderService
            .getEvaluationById(idFromRoute)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((evalData) => {
                this.evaluation = evalData;
                this.sections = evalData.sections;

                // Llenar formulario de demo
                this.evaluationForm.nombre = evalData.title;
                this.evaluationForm.entidad = evalData.entidad ?? '';
                this.evaluationForm.fechaInicio =
                    evalData.fechaInicio ?? '';
                this.evaluationForm.fechaCierre =
                    evalData.fechaCierre ?? '';
                this.evaluationForm.anonima = !!evalData.anonima;

                // Datos de apoyo (mock)
                this.competenciasDisponibles =
                    this._builderService.getCompetenciasMock();
                this.sectionsPreguntas =
                    this._builderService.getPreguntasMock();
                this.asignacionDemo =
                    this._builderService.getAsignacionDemoMock();

                this._cdr.markForCheck();
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    // -------------------------------------------------------------------------
    // NAVEGACIÓN ENTRE PASOS
    // -------------------------------------------------------------------------
    goToStep(step: number): void {
        if (!this.sections || step < 0 || step >= this.sections.length) {
            return;
        }
        this.currentStep = step;
        this._builderService.updateStep(step);
        this._cdr.markForCheck();
    }

    goToPreviousStep(): void {
        if (this.currentStep === 0) {
            return;
        }
        this.goToStep(this.currentStep - 1);
    }

    goToNextStep(): void {
        if (!this.sections) {
            return;
        }
        if (this.currentStep >= this.sections.length - 1) {
            return;
        }
        this.goToStep(this.currentStep + 1);
    }

    // -------------------------------------------------------------------------
    // ACCIONES DEMO
    // -------------------------------------------------------------------------
    guardarEvaluacionDemo(): void {
        console.log('🎯 Datos a enviar a DataSnap (demo):', {
            evaluationForm: this.evaluationForm,
            selectedCompetenciasIds: this.selectedCompetenciasIds,
            sectionsPreguntas: this.sectionsPreguntas,
            asignacionDemo: this.asignacionDemo,
        });

        // Aquí, más adelante:
        // this._builderService.guardarEvaluacion(this.evaluationForm, ...)
        //   .subscribe(...)
    }
}
