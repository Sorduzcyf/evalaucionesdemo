/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
    BehaviorSubject,
    Observable,
    of,
    map,
    tap,
    delay,
} from 'rxjs';
import {
    AsignacionEvaluacion,
    AsignacionEvaluado,
    AsignacionPayload,
    AsignacionVista,
    EvaluacionBasic,
    Status,
    UsuarioBasic,
} from './contacts.types';

@Injectable({
    providedIn: 'root',
})
export class ContactsService {
    /**
     * 👉 Cuando tengas tu DataSnap REST:
     * ej:  http://localhost:8080/datasnap/rest/evaluaciones360
     */
    private readonly _apiBaseUrl =
        'http://localhost:8080/datasnap/rest/evaluaciones360';

    // ====== STATE EN MEMORIA (mocks) ======
    private _usuarios = new BehaviorSubject<UsuarioBasic[]>([]);
    private _evaluaciones = new BehaviorSubject<EvaluacionBasic[]>([]);
    private _statuses = new BehaviorSubject<Status[]>([]);
    private _asignacionesEvaluado = new BehaviorSubject<AsignacionEvaluado[]>([]);
    private _asignaciones = new BehaviorSubject<AsignacionEvaluacion[]>([]);
    private _asignacionesVista = new BehaviorSubject<AsignacionVista[]>([]);

    usuarios$ = this._usuarios.asObservable();
    evaluaciones$ = this._evaluaciones.asObservable();
    statuses$ = this._statuses.asObservable();
    asignaciones$ = this._asignacionesVista.asObservable();

    constructor(private _httpClient: HttpClient) {
        this._cargarMocksIniciales();
    }

    // --------------------------------------------------------------------
    // MOCKS – quítalos cuando conectes a DataSnap
    // --------------------------------------------------------------------
    private _cargarMocksIniciales(): void {
        const statuses: Status[] = [
            { id_status: 1, nombre: 'Activo', descripcion: 'Asignación vigente' },
            {
                id_status: 2,
                nombre: 'Finalizado',
                descripcion: 'Proceso de evaluación finalizado',
            },
            {
                id_status: 3,
                nombre: 'Suspendido',
                descripcion: 'Asignación pausada',
            },
        ];

        const usuarios: UsuarioBasic[] = [
            { id_usuario: 1, nombre: 'Ana Pérez', correo: 'ana@empresa.com' },
            { id_usuario: 2, nombre: 'Carlos López', correo: 'carlos@empresa.com' },
            { id_usuario: 3, nombre: 'Sofía Torres', correo: 'sofia@empresa.com' },
            { id_usuario: 4, nombre: 'Julián Díaz', correo: 'julian@empresa.com' },
        ];

        const evaluaciones: EvaluacionBasic[] = [
            {
                id_evaluacion: 1,
                nombre: 'Evaluación 360 Directivos 2025',
                descripcion: 'Directivos y mandos altos',
            },
            {
                id_evaluacion: 2,
                nombre: 'Evaluación 360 Operativa 2025',
                descripcion: 'Talento operativo y administrativo',
            },
        ];

        const asignEval: AsignacionEvaluado[] = [
            {
                id_asignacionevaluado: 1,
                id_evaluado: 1,
                id_status: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            },
            {
                id_asignacionevaluado: 2,
                id_evaluado: 2,
                id_status: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            },
        ];

        const asignaciones: AsignacionEvaluacion[] = [
            {
                id_asignacion: 1,
                id_asignacionevaluado: 1,
                id_evaluador: 3,
                fecha_asignacion: new Date().toISOString(),
                id_status: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            },
            {
                id_asignacion: 2,
                id_asignacionevaluado: 1,
                id_evaluador: 4,
                fecha_asignacion: new Date().toISOString(),
                id_status: 1,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            },
            {
                id_asignacion: 3,
                id_asignacionevaluado: 2,
                id_evaluador: 3,
                fecha_asignacion: new Date().toISOString(),
                id_status: 2,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            },
        ];

        this._statuses.next(statuses);
        this._usuarios.next(usuarios);
        this._evaluaciones.next(evaluaciones);
        this._asignacionesEvaluado.next(asignEval);
        this._asignaciones.next(asignaciones);
        this._recalcularVista();
    }

    // --------------------------------------------------------------------
    // Helpers de combinación para la tabla
    // --------------------------------------------------------------------
    private _recalcularVista(): void {
        const usuarios = this._usuarios.value;
        const evaluaciones = this._evaluaciones.value;
        const statuses = this._statuses.value;
        const asignEval = this._asignacionesEvaluado.value;
        const asignaciones = this._asignaciones.value;

        const vista: AsignacionVista[] = asignaciones.map((a) => {
            const evaluadoRel = asignEval.find(
                (ae) => ae.id_asignacionevaluado === a.id_asignacionevaluado
            );
            const evaluado =
                usuarios.find((u) => u.id_usuario === evaluadoRel?.id_evaluado) ??
                usuarios[0];

            const evaluador =
                usuarios.find((u) => u.id_usuario === a.id_evaluador) ??
                usuarios[0];

            const estado =
                statuses.find((s) => s.id_status === a.id_status) ?? statuses[0];

            // Para simplificar: siempre usamos la primera evaluación
            const evaluacion = evaluaciones[0] ?? null;

            return {
                id_asignacion: a.id_asignacion,
                evaluado,
                evaluador,
                evaluacion,
                rol_relacion: 'Jefe directo',
                fecha_asignacion: a.fecha_asignacion,
                estado,
            };
        });

        this._asignacionesVista.next(vista);
    }

    // --------------------------------------------------------------------
    // API pública simulada – luego se reemplaza por DataSnap
    // --------------------------------------------------------------------

    /**
     * Cargar todas las asignaciones
     */
    getAsignaciones(): Observable<AsignacionVista[]> {
        // 👉 Con DataSnap sería algo tipo:
        // return this._httpClient
        //   .get<AsignacionVista[]>(`${this._apiBaseUrl}/asignaciones`)
        //   .pipe(tap(lista => this._asignacionesVista.next(lista)));
        return this.asignaciones$.pipe(delay(200));
    }

    getUsuarios(): Observable<UsuarioBasic[]> {
        // return this._httpClient.get<UsuarioBasic[]>(`${this._apiBaseUrl}/usuarios`);
        return this.usuarios$.pipe(delay(100));
    }

    getEvaluaciones(): Observable<EvaluacionBasic[]> {
        // return this._httpClient.get<EvaluacionBasic[]>(`${this._apiBaseUrl}/evaluaciones`);
        return this.evaluaciones$.pipe(delay(100));
    }

    getStatuses(): Observable<Status[]> {
        return this.statuses$.pipe(delay(50));
    }

    /**
     * Crear o actualizar una asignación
     */
    saveAsignacion(payload: AsignacionPayload): Observable<AsignacionVista> {
        const now = new Date().toISOString();
        const asignaciones = [...this._asignaciones.value];

        let asign: AsignacionEvaluacion;
        if (payload.id_asignacion) {
            const idx = asignaciones.findIndex(
                (a) => a.id_asignacion === payload.id_asignacion
            );
            if (idx >= 0) {
                asign = {
                    ...asignaciones[idx],
                    id_evaluador: payload.id_evaluador,
                    id_status: payload.id_status,
                    updated_at: now,
                };
                asignaciones[idx] = asign;
            } else {
                asign = {
                    id_asignacion: payload.id_asignacion,
                    id_asignacionevaluado: payload.id_asignacionevaluado,
                    id_evaluador: payload.id_evaluador,
                    fecha_asignacion: now,
                    id_status: payload.id_status,
                    created_at: now,
                    updated_at: now,
                };
                asignaciones.push(asign);
            }
        } else {
            const newId =
                asignaciones.length > 0
                    ? Math.max(...asignaciones.map((a) => a.id_asignacion)) + 1
                    : 1;

            asign = {
                id_asignacion: newId,
                id_asignacionevaluado: payload.id_asignacionevaluado,
                id_evaluador: payload.id_evaluador,
                fecha_asignacion: now,
                id_status: payload.id_status,
                created_at: now,
                updated_at: now,
            };
            asignaciones.push(asign);
        }

        this._asignaciones.next(asignaciones);
        this._recalcularVista();

        const vista = this._asignacionesVista.value.find(
            (v) => v.id_asignacion === asign.id_asignacion
        )!;
        return of(vista).pipe(delay(150));
    }

    deleteAsignacion(id_asignacion: number): Observable<boolean> {
        const asignaciones = this._asignaciones.value.filter(
            (a) => a.id_asignacion !== id_asignacion
        );
        this._asignaciones.next(asignaciones);
        this._recalcularVista();
        return of(true).pipe(delay(150));
    }
}
