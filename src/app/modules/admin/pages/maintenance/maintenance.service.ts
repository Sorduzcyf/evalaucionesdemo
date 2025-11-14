/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { CargoUI, CargosMetrics, Entidad } from './maintenance.types';

@Injectable({
    providedIn: 'root',
})
export class MaintenanceService {
    /**
     * 👉 URL base de tu DataSnap (ajústala cuando tengas el backend listo)
     * Ejemplo: http://localhost:8080/datasnap/rest/evaluaciones360
     */
    private _apiBaseUrl =
        'http://localhost:8080/datasnap/rest/evaluaciones360';

    // Estado en memoria
    private _cargos = new BehaviorSubject<CargoUI[]>([]);
    private _entidades = new BehaviorSubject<Entidad[]>([]);

    cargos$ = this._cargos.asObservable();
    entidades$ = this._entidades.asObservable();

    // ===== MOCKS TEMPORALES (quitas esto cuando conectes DataSnap) =====
    private _mockEntidades: Entidad[] = [
        {
            id_entidad: 1,
            nombre: 'Fondo de Empleados ACME',
            NIT: '900.123.456-7',
            logo_url: null,
            id_status: 1,
        },
        {
            id_entidad: 2,
            nombre: 'Cooperativa Futuro',
            NIT: '800.987.654-3',
            logo_url: null,
            id_status: 1,
        },
    ];

    private _mockCargos: CargoUI[] = [
        {
            id_cargo: 1,
            nombre: 'Gerente General',
            id_status: 1,
            id_entidad: 1,
            entidadNombre: 'Fondo de Empleados ACME',
            estadoTexto: 'ACTIVO',
            created_at: '2024-01-10 08:30:00',
        },
        {
            id_cargo: 2,
            nombre: 'Analista de Talento Humano',
            id_status: 1,
            id_entidad: 1,
            entidadNombre: 'Fondo de Empleados ACME',
            estadoTexto: 'ACTIVO',
            created_at: '2024-03-05 09:15:00',
        },
        {
            id_cargo: 3,
            nombre: 'Auxiliar Administrativo',
            id_status: 0,
            id_entidad: 2,
            entidadNombre: 'Cooperativa Futuro',
            estadoTexto: 'INACTIVO',
            created_at: '2023-09-20 11:00:00',
        },
    ];
    // ==================================================================

    constructor(private _httpClient: HttpClient) {}

    // ------------------------------------------------------------------
    // CARGA DE ENTIDADES
    // ------------------------------------------------------------------
    getEntidades(): Observable<Entidad[]> {
        // 👉 Versión real (cuando tengas DataSnap):
        /*
        return this._httpClient
            .get<Entidad[]>(`${this._apiBaseUrl}/entidades`)
            .pipe(
                tap((entidades) => this._entidades.next(entidades))
            );
        */

        // 👉 Versión mock:
        return of(this._mockEntidades).pipe(
            tap((entidades) => this._entidades.next(entidades))
        );
    }

    // ------------------------------------------------------------------
    // CARGA DE CARGOS
    // ------------------------------------------------------------------
    getCargos(): Observable<CargoUI[]> {
        // 👉 Versión real:
        /*
        return this._httpClient
            .get<CargoUI[]>(`${this._apiBaseUrl}/cargos`)
            .pipe(
                tap((cargos) => {
                    const mapped = cargos.map((c) => ({
                        ...c,
                        estadoTexto: c.id_status === 1 ? 'ACTIVO' : 'INACTIVO',
                    }));
                    this._cargos.next(mapped);
                })
            );
        */

        // 👉 Versión mock:
        return of(this._mockCargos).pipe(
            tap((cargos) => this._cargos.next(cargos))
        );
    }

    // ------------------------------------------------------------------
    // MÉTRICAS
    // ------------------------------------------------------------------
    calcularMetrics(cargos: CargoUI[]): CargosMetrics {
        const total = cargos.length;
        const activos = cargos.filter((c) => c.id_status === 1).length;
        const inactivos = total - activos;

        return {
            totalCargos: total,
            cargosActivos: activos,
            cargosInactivos: inactivos,
        };
    }

    // ------------------------------------------------------------------
    // CRUD – CARGOS (mock; luego cambias a HttpClient)
    // ------------------------------------------------------------------

    crearCargo(payload: Partial<CargoUI>): Observable<CargoUI> {
        const current = this._cargos.value;

        const newId =
            current.length > 0
                ? Math.max(...current.map((c) => c.id_cargo)) + 1
                : 1;

        const entidadNombre =
            payload.id_entidad != null
                ? this._entidades.value.find(
                      (e) => e.id_entidad === payload.id_entidad
                  )?.nombre ?? null
                : null;

        const nuevo: CargoUI = {
            id_cargo: newId,
            nombre: payload.nombre ?? 'Nuevo cargo',
            id_status: payload.id_status ?? 1,
            id_entidad: payload.id_entidad ?? null,
            entidadNombre,
            estadoTexto:
                (payload.id_status ?? 1) === 1 ? 'ACTIVO' : 'INACTIVO',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        const updated = [...current, nuevo];
        this._cargos.next(updated);

        return of(nuevo);
    }

    actualizarCargo(
        id_cargo: number,
        changes: Partial<CargoUI>
    ): Observable<CargoUI | null> {
        const current = this._cargos.value;
        const index = current.findIndex((c) => c.id_cargo === id_cargo);

        if (index === -1) {
            return of(null);
        }

        let entidadNombre = current[index].entidadNombre ?? null;

        if (changes.id_entidad != null) {
            entidadNombre =
                this._entidades.value.find(
                    (e) => e.id_entidad === changes.id_entidad
                )?.nombre ?? null;
        }

        const updatedCargo: CargoUI = {
            ...current[index],
            ...changes,
            entidadNombre,
            estadoTexto:
                (changes.id_status ?? current[index].id_status) === 1
                    ? 'ACTIVO'
                    : 'INACTIVO',
            updated_at: new Date().toISOString(),
        };

        const updated = [...current];
        updated[index] = updatedCargo;
        this._cargos.next(updated);

        return of(updatedCargo);
    }

    eliminarCargo(id_cargo: number): Observable<boolean> {
        const current = this._cargos.value;
        const updated = current.filter((c) => c.id_cargo !== id_cargo);

        this._cargos.next(updated);
        return of(true);
    }
}
