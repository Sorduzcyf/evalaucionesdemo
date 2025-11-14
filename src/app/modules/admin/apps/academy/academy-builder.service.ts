/* eslint-disable */
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
    EvaluationEstado,
    EvaluationModel,
    EvaluationSection,
    EvaluationSummary,
    CompetenciaItem,
    PreguntasPorSeccion,
    AsignacionDemoItem,
} from './academy-builder.types';

@Injectable({
    providedIn: 'root',
})
export class EvaluationBuilderService {
    // ---------------------------------------------------------------------
    // CONFIGURACIÓN PARA DATASNAP (AJUSTA ESTO CUANDO TENGAS EL BACKEND)
    // ---------------------------------------------------------------------
    private _baseUrl = 'http://localhost:8082/datasnap/rest'; // TODO: cámbialo

    // ---------------------------------------------------------------------
    // MOCKS – MIENTRAS TANTO (REEMPLAZABLES POR HTTP)
    // ---------------------------------------------------------------------
    private _evaluations$ = new BehaviorSubject<EvaluationSummary[]>([
        {
            id: 1,
            nombre: 'Evaluación 360° Directivos 2025',
            entidad: 'Cooperativa Demo',
            tipoEvaluacion: '360° por competencias',
            fechaInicio: '2025-01-15',
            fechaCierre: '2025-02-15',
            estado: EvaluationEstado.Activa,
            estadoTexto: 'Activa',
            totalEvaluados: 25,
            totalEvaluadores: 120,
        },
        {
            id: 2,
            nombre: 'Clima laboral - Sede principal',
            entidad: 'Cooperativa Demo',
            tipoEvaluacion: 'Clima laboral',
            fechaInicio: '2025-03-01',
            fechaCierre: '2025-03-31',
            estado: EvaluationEstado.Borrador,
            estadoTexto: 'Borrador',
            totalEvaluados: 80,
            totalEvaluadores: 80,
        },
    ]);

    private _evaluation$ = new BehaviorSubject<EvaluationModel | null>(null);

    evaluations$ = this._evaluations$.asObservable();
    evaluation$ = this._evaluation$.asObservable();

    constructor(private _http: HttpClient) {}

    // ---------------------------------------------------------------------
    // LISTA DE EVALUACIONES
    // ---------------------------------------------------------------------
    getEvaluations(): Observable<EvaluationSummary[]> {
        // ➜ Versión mock:
        return this.evaluations$;

        // ➜ Cuando tengas DataSnap:
        // return this._http.get<EvaluationSummary[]>(
        //    `${this._baseUrl}/TEvaluaciones/GetEvaluaciones`
        // );
    }

    // ---------------------------------------------------------------------
    // DETALLE DE EVALUACIÓN POR ID
    // ---------------------------------------------------------------------
    getEvaluationById(id: number): Observable<EvaluationModel> {
        // Demo: construimos un modelo a partir del ID
        const sections: EvaluationSection[] = [
            {
                order: 0,
                title: 'Datos generales',
                subtitle: 'Nombre, fechas, anonimato',
                content: '<p>Configura los datos básicos de la evaluación.</p>',
            },
            {
                order: 1,
                title: 'Competencias',
                subtitle: 'Selecciona competencias y pesos',
                content:
                    '<p>Define las competencias que se evaluarán y su peso.</p>',
            },
            {
                order: 2,
                title: 'Preguntas',
                subtitle: 'Banco y estructura de preguntas',
                content:
                    '<p>Asocia preguntas por competencia y sección.</p>',
            },
            {
                order: 3,
                title: 'Asignación',
                subtitle: 'Evaluadores y evaluados',
                content:
                    '<p>Configura quién evalúa a quién y en qué rol.</p>',
            },
            {
                order: 4,
                title: 'Confirmación',
                subtitle: 'Resumen y creación',
                content:
                    '<p>Revisa el resumen antes de crear la evaluación.</p>',
            },
        ];

        const demo: EvaluationModel = {
            id,
            title:
                id === 2
                    ? 'Clima laboral - Sede principal'
                    : 'Evaluación 360° Directivos 2025',
            description:
                id === 2
                    ? 'Encuesta de clima laboral con resultados anónimos.'
                    : 'Evaluación 360° basada en competencias para directivos.',
            entidad: 'Cooperativa Demo',
            fechaInicio: '2025-01-15',
            fechaCierre: '2025-02-15',
            anonima: true,
            totalSteps: sections.length,
            progress: {
                currentStep: 0,
            },
            sections,
        };

        return of(demo).pipe(
            tap((e) => {
                this._evaluation$.next(e);
            })
        );

        // ➜ Versión DataSnap (ejemplo):
        // return this._http
        //   .get<EvaluationModel>(`${this._baseUrl}/TEvaluaciones/GetById/${id}`)
        //   .pipe(tap(e => this._evaluation$.next(e)));
    }

    // ---------------------------------------------------------------------
    // ACTUALIZAR EL PASO ACTUAL (DEMO)
    // ---------------------------------------------------------------------
    updateStep(step: number): void {
        const current = this._evaluation$.value;
        if (!current) {
            return;
        }
        const updated: EvaluationModel = {
            ...current,
            progress: { currentStep: step },
        };
        this._evaluation$.next(updated);
    }

    // ---------------------------------------------------------------------
    // MOCKS DE COMPETENCIAS, PREGUNTAS, ASIGNACIÓN
    // ---------------------------------------------------------------------
    getCompetenciasMock(): CompetenciaItem[] {
        return [
            { id: 1, nombre: 'Liderazgo' },
            { id: 2, nombre: 'Trabajo en equipo' },
            { id: 3, nombre: 'Comunicación' },
            { id: 4, nombre: 'Orientación al resultado' },
        ];
    }

    getPreguntasMock(): PreguntasPorSeccion[] {
        return [
            {
                id: 1,
                titulo: 'Liderazgo',
                preguntas: [
                    {
                        id: 101,
                        texto: 'Demuestra iniciativa para resolver problemas.',
                    },
                    {
                        id: 102,
                        texto: 'Motiva al equipo para alcanzar las metas.',
                    },
                ],
            },
            {
                id: 2,
                titulo: 'Trabajo en equipo',
                preguntas: [
                    {
                        id: 201,
                        texto: 'Colabora activamente con otros miembros del equipo.',
                    },
                    {
                        id: 202,
                        texto: 'Respeta las opiniones de los demás.',
                    },
                ],
            },
        ];
    }

    getAsignacionDemoMock(): AsignacionDemoItem[] {
        return [
            { evaluado: 'Jefes de área', rol: 'Jefe directo', cantidad: 5 },
            { evaluado: 'Jefes de área', rol: 'Colaboradores', cantidad: 25 },
            { evaluado: 'Jefes de área', rol: 'Pares', cantidad: 15 },
        ];
    }
}
