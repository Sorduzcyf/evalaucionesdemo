/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { PagedResponse, TipoEvaluacion, TipoEvaluacionFilter } from './notes.types';

@Injectable({
    providedIn: 'root',
})
export class NotesService {
    /**
     *apuntar al DataSnap de Delphi.
     * Ejemplo:
     * private _baseUrl = 'http://localhost:8080/datasnap/rest/tipoevaluacion';
     */
    private _baseUrl = 'http://localhost:8080/datasnap/rest/tipoevaluacion-mock';

    // Estado en memoria
    private _tipos = new BehaviorSubject<TipoEvaluacion[]>([]);
    private _loading = new BehaviorSubject<boolean>(false);

    // Observables públicos
    tipos$ = this._tipos.asObservable();
    loading$ = this._loading.asObservable();

    // Mock local (mientras no tengas DataSnap listo)
    private _mockTipos: TipoEvaluacion[] = [
        {
            id_tipoevaluacion: 1,
            nombre: 'Evaluación 360°',
            descripcion: 'Evaluación integral por jefes, pares y colaboradores.',
            id_status: 1,
            status_nombre: 'ACTIVO',
            created_at: '2025-01-10 09:00:00',
            updated_at: '2025-01-10 09:00:00',
        },
        {
            id_tipoevaluacion: 2,
            nombre: 'Clima laboral',
            descripcion: 'Encuesta de percepción general del ambiente de trabajo.',
            id_status: 1,
            status_nombre: 'ACTIVO',
            created_at: '2025-02-03 14:22:11',
            updated_at: '2025-02-03 14:22:11',
        },
        {
            id_tipoevaluacion: 3,
            nombre: 'Desempeño anual',
            descripcion: 'Valoración formal anual de resultados vs. metas.',
            id_status: 0,
            status_nombre: 'INACTIVO',
            created_at: '2024-12-01 08:00:00',
            updated_at: '2025-01-15 17:35:00',
        },
    ];

    constructor(private _httpClient: HttpClient) {}

    // =========================================================
    // LISTAR / FILTRAR
    // =========================================================
    getTiposEvaluacion(
        filter: TipoEvaluacionFilter
    ): Observable<PagedResponse<TipoEvaluacion>> {
        this._loading.next(true);

        // 👉 Cuando tengas DataSnap:
        // return this._httpClient
        //   .post<PagedResponse<TipoEvaluacion>>(`${this._baseUrl}/list`, filter)
        //   .pipe(
        //       tap(resp => {
        //           this._tipos.next(resp.items);
        //           this._loading.next(false);
        //       })
        //   );

        // --- MOCK LOCAL ---
        const search = (filter.search || '').toLowerCase();
        const status = filter.status || 'TODOS';

        let items = [...this._mockTipos];

        if (search) {
            items = items.filter((t) =>
                (t.nombre + ' ' + (t.descripcion || '')).toLowerCase().includes(search)
            );
        }

        if (status !== 'TODOS') {
            const flag = status === 'ACTIVO' ? 1 : 0;
            items = items.filter((t) => t.id_status === flag);
        }

        const total = items.length;
        const start = filter.page * filter.size;
        const end = start + filter.size;
        const pageItems = items.slice(start, end);

        const response: PagedResponse<TipoEvaluacion> = {
            items: pageItems,
            total,
        };

        this._tipos.next(pageItems);
        this._loading.next(false);

        return of(response);
    }

    // =========================================================
    // CRUD (por ahora solo mock; luego apuntas a DataSnap)
    // =========================================================
    createTipoEvaluacion(
        data: Partial<TipoEvaluacion>
    ): Observable<TipoEvaluacion> {
        const nuevo: TipoEvaluacion = {
            id_tipoevaluacion:
                Math.max(...this._mockTipos.map((t) => t.id_tipoevaluacion)) + 1,
            nombre: data.nombre?.trim() || 'Nuevo tipo',
            descripcion: data.descripcion || '',
            id_status: data.id_status ?? 1,
            status_nombre: data.id_status === 0 ? 'INACTIVO' : 'ACTIVO',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        this._mockTipos.unshift(nuevo);
        this._tipos.next([...this._mockTipos]);

        // Aquí iría tu POST DataSnap
        // return this._httpClient.post<TipoEvaluacion>(`${this._baseUrl}/create`, data);

        return of(nuevo);
    }

    updateTipoEvaluacion(
        id: number,
        data: Partial<TipoEvaluacion>
    ): Observable<TipoEvaluacion> {
        const index = this._mockTipos.findIndex(
            (t) => t.id_tipoevaluacion === id
        );
        if (index === -1) {
            throw new Error('TipoEvaluacion no encontrado');
        }

        const current = this._mockTipos[index];
        const updated: TipoEvaluacion = {
            ...current,
            ...data,
            status_nombre:
                data.id_status === 0
                    ? 'INACTIVO'
                    : data.id_status === 1
                    ? 'ACTIVO'
                    : current.status_nombre,
            updated_at: new Date().toISOString(),
        };

        this._mockTipos[index] = updated;
        this._tipos.next([...this._mockTipos]);

        // PUT/PATCH real:
        // return this._httpClient.put<TipoEvaluacion>(`${this._baseUrl}/${id}`, data);

        return of(updated);
    }

    deleteTipoEvaluacion(id: number): Observable<boolean> {
        this._mockTipos = this._mockTipos.filter(
            (t) => t.id_tipoevaluacion !== id
        );
        this._tipos.next([...this._mockTipos]);

        // DELETE real:
        // return this._httpClient.delete(`${this._baseUrl}/${id}`).pipe(map(() => true));

        return of(true);
    }

    // Helper para obtener uno
    getTipoEvaluacionById(id: number): Observable<TipoEvaluacion | undefined> {
        const found = this._mockTipos.find(
            (t) => t.id_tipoevaluacion === id
        );
        return of(found);
    }
}
