/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

/**
 * Modelo principal de una competencia en el banco
 */
export interface BankCompetencia {
    id_competencia: number;
    nombre: string;
    entidad: string;
    tipo_evaluacion: string;
    nivel: 'Estratégico' | 'Táctico' | 'Operativo' | 'Otro';
    categoria: string;
    banco: boolean;        // 1 = pertenece al banco
    estado: 'ACTIVO' | 'INACTIVO';
    preguntas_vinculadas: number;
    fecha_creacion: string;
}

/**
 * Estadísticas resumidas para las cards del dashboard
 */
export interface BankStats {
    total: number;
    activas: number;
    inactivas: number;
    promedioPreguntas: number;
}

@Injectable({
    providedIn: 'root',
})
export class CryptoService {
    /**
     * 👉 Cambia ESTA URL cuando tengas tu DataSnap en Delphi
     * ej: http://localhost:8080/datasnap/rest/bancoCompetencias
     */
    private _apiBaseUrl =
        'http://localhost:8080/datasnap/rest/bancoCompetencias';

    // Estado en memoria
    private _competencias = new BehaviorSubject<BankCompetencia[]>([]);
    private _stats = new BehaviorSubject<BankStats | null>(null);

    // Observables públicos
    competencias$ = this._competencias.asObservable();
    stats$ = this._stats.asObservable();

    constructor(private _httpClient: HttpClient) {}

    // =====================================================================
    //  MODO MOCK – mientras conectas DataSnap
    // =====================================================================

    private _mockData: BankCompetencia[] = [
        {
            id_competencia: 1,
            nombre: 'Liderazgo Estratégico',
            entidad: 'Fondo Empleados ACME',
            tipo_evaluacion: '360° Directivos',
            nivel: 'Estratégico',
            categoria: 'Liderazgo',
            banco: true,
            estado: 'ACTIVO',
            preguntas_vinculadas: 8,
            fecha_creacion: '2025-01-10',
        },
        {
            id_competencia: 2,
            nombre: 'Trabajo en Equipo',
            entidad: 'Fondo Empleados ACME',
            tipo_evaluacion: 'Clima Laboral',
            nivel: 'Operativo',
            categoria: 'Comportamental',
            banco: true,
            estado: 'ACTIVO',
            preguntas_vinculadas: 12,
            fecha_creacion: '2025-02-05',
        },
        {
            id_competencia: 3,
            nombre: 'Orientación al Servicio',
            entidad: 'Cooperativa Solidaria',
            tipo_evaluacion: '360° Operativos',
            nivel: 'Táctico',
            categoria: 'Servicio',
            banco: true,
            estado: 'INACTIVO',
            preguntas_vinculadas: 6,
            fecha_creacion: '2025-03-15',
        },
        {
            id_competencia: 4,
            nombre: 'Innovación y Mejora Continua',
            entidad: 'Cooperativa Solidaria',
            tipo_evaluacion: 'Clima e Innovación',
            nivel: 'Estratégico',
            categoria: 'Innovación',
            banco: true,
            estado: 'ACTIVO',
            preguntas_vinculadas: 10,
            fecha_creacion: '2025-03-20',
        },
    ];

    private _recalculateStats(data: BankCompetencia[]): void {
        if (!data || data.length === 0) {
            this._stats.next({
                total: 0,
                activas: 0,
                inactivas: 0,
                promedioPreguntas: 0,
            });
            return;
        }

        const total = data.length;
        const activas = data.filter((c) => c.estado === 'ACTIVO').length;
        const inactivas = total - activas;
        const promedioPreguntas =
            data.reduce((sum, c) => sum + c.preguntas_vinculadas, 0) / total;

        this._stats.next({
            total,
            activas,
            inactivas,
            promedioPreguntas: Number(promedioPreguntas.toFixed(2)),
        });
    }

    // =====================================================================
    //  OPERACIONES PRINCIPALES
    // =====================================================================

    /**
     * Carga inicial del banco de competencias.
     * Ahora: MOCK → of(this._mockData)
     * Luego: HttpClient → DataSnap REST.
     */
    loadBank(): Observable<BankCompetencia[]> {
        // 🚀 Cuando conectes con Delphi DataSnap:
        //
        // return this._httpClient
        //   .get<BankCompetencia[]>(`${this._apiBaseUrl}/list`)
        //   .pipe(
        //      tap((competencias) => {
        //          this._competencias.next(competencias);
        //          this._recalculateStats(competencias);
        //      })
        //   );

        return of(this._mockData).pipe(
            tap((competencias) => {
                this._competencias.next(competencias);
                this._recalculateStats(competencias);
            })
        );
    }

    /**
     * Añadir una competencia nueva al banco (solo front/mock).
     * Con DataSnap esto sería un POST.
     */
    addToBank(payload: Partial<BankCompetencia>): Observable<BankCompetencia> {
        const current = this._competencias.value;
        const nextId =
            current.length > 0
                ? Math.max(...current.map((c) => c.id_competencia)) + 1
                : 1;

        const created: BankCompetencia = {
            id_competencia: nextId,
            nombre: payload.nombre ?? 'Nueva Competencia',
            entidad: payload.entidad ?? 'Entidad por definir',
            tipo_evaluacion: payload.tipo_evaluacion ?? 'Sin tipo',
            nivel: (payload.nivel as any) ?? 'Operativo',
            categoria: payload.categoria ?? 'General',
            banco: true,
            estado: payload.estado ?? 'ACTIVO',
            preguntas_vinculadas: payload.preguntas_vinculadas ?? 0,
            fecha_creacion: new Date().toISOString().substring(0, 10),
        };

        const updated = [...current, created];
        this._competencias.next(updated);
        this._recalculateStats(updated);

        // En real: return this._httpClient.post<BankCompetencia>(...)
        return of(created);
    }

    /**
     * Actualizar datos (mock).
     * En DataSnap: PUT/PATCH.
     */
    updateCompetencia(
        id: number,
        changes: Partial<BankCompetencia>
    ): Observable<BankCompetencia | null> {
        const current = this._competencias.value;
        const index = current.findIndex((c) => c.id_competencia === id);
        if (index === -1) {
            return of(null);
        }

        const updatedItem = { ...current[index], ...changes };
        const updated = [...current];
        updated[index] = updatedItem;

        this._competencias.next(updated);
        this._recalculateStats(updated);

        // En real: return this._httpClient.put<BankCompetencia>(...)
        return of(updatedItem);
    }

    /**
     * Cambiar estado ACTIVO/INACTIVO (mock).
     */
    toggleEstado(id: number): Observable<BankCompetencia | null> {
        const item = this._competencias.value.find(
            (c) => c.id_competencia === id
        );
        if (!item) {
            return of(null);
        }
        const nuevoEstado = item.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
        return this.updateCompetencia(id, { estado: nuevoEstado });
    }

    /**
     * Eliminar del banco (mock).
     * En DataSnap: DELETE.
     */
    deleteFromBank(id: number): Observable<boolean> {
        const current = this._competencias.value;
        const updated = current.filter((c) => c.id_competencia !== id);
        this._competencias.next(updated);
        this._recalculateStats(updated);

        // En real: return this._httpClient.delete<boolean>(...)
        return of(true);
    }
}
