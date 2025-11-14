/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { OpcionRespuesta, PagedResponse, Task, TaskFilter } from './tasks.types';

@Injectable({
    providedIn: 'root',
})
export class TasksService {
    /**
     * 👉 Cambia esta URL cuando tengas tu servidor DataSnap
     * Ejemplo real: http://localhost:8080/datasnap/rest/preguntas
     */
    private _apiBaseUrl =
        'http://localhost:8080/datasnap/rest/preguntas-banco-mock';

    private _tasks = new BehaviorSubject<Task[]>([]);
    tasks$ = this._tasks.asObservable();

    constructor(private _httpClient: HttpClient) {}

    //======================================================================
    // MOCK LOCAL (para que funcione sin backend)
    //======================================================================

    private _mockTasks: Task[] = [
        {
            id_pregunta: 1,
            id_entidad: 1,
            texto: '¿Cómo evalúa el liderazgo de su jefe inmediato?',
            tipo: 'cerrada',
            obligatoria: true,
            banco: true,
            id_status: 1,
            opciones: [
                { id_opcion: 1, id_pregunta: 1, texto_opcion: 'Muy bajo', valor_numerico: 1, id_status: 1 },
                { id_opcion: 2, id_pregunta: 1, texto_opion: 'Bajo', valor_numerico: 2, id_status: 1 } as any,
                { id_opcion: 3, id_pregunta: 1, texto_opcion: 'Medio', valor_numerico: 3, id_status: 1 },
                { id_opcion: 4, id_pregunta: 1, texto_opcion: 'Alto', valor_numerico: 4, id_status: 1 },
                { id_opcion: 5, id_pregunta: 1, texto_opcion: 'Muy alto', valor_numerico: 5, id_status: 1 },
            ],
        },
        {
            id_pregunta: 2,
            id_entidad: 1,
            texto: 'Mencione una fortaleza principal del área en la que trabaja.',
            tipo: 'abierta',
            obligatoria: true,
            banco: true,
            id_status: 1,
            opciones: [],
        },
    ];

    //======================================================================
    // MÉTODOS PÚBLICOS – LISTAR / CRUD
    //======================================================================

    /**
     * Carga inicial de preguntas del banco (puede usar filtros básicos).
     */
    getTasks(filter?: TaskFilter): Observable<PagedResponse<Task>> {
        // 👉 IMPLEMENTACIÓN DataSnap real:
        // return this._httpClient
        //   .get<PagedResponse<Task>>(`${this._apiBaseUrl}`, { params: ... })

        // MOCK
        const f = filter || {};
        let data = [...this._mockTasks];

        if (f.search) {
            const term = f.search.toLowerCase();
            data = data.filter((t) =>
                t.texto.toLowerCase().includes(term)
            );
        }

        if (f.tipo && f.tipo !== 'todos') {
            data = data.filter((t) => t.tipo === f.tipo);
        }

        if (f.obligatoria && f.obligatoria !== 'todas') {
            const flag = f.obligatoria === 'si';
            data = data.filter((t) => t.obligatoria === flag);
        }

        if (f.estado && f.estado !== 'todas') {
            const activo = f.estado === 'activa';
            data = data.filter((t) => (t.id_status === 1) === activo);
        }

        const resp: PagedResponse<Task> = {
            data,
            total: data.length,
            page: 1,
            pageSize: data.length,
        };

        return of(resp).pipe(
            tap((r) => this._tasks.next(r.data))
        );
    }

    /**
     * Obtiene una pregunta específica.
     */
    getTaskById(id: number): Observable<Task | undefined> {
        // DataSnap: GET /:id
        // return this._httpClient.get<Task>(`${this._apiBaseUrl}/${id}`);

        const found = this._mockTasks.find((t) => t.id_pregunta === id);
        return of(found);
    }

    /**
     * Crea una nueva pregunta del banco.
     */
    createTask(task: Partial<Task>): Observable<Task> {
        // DataSnap: POST
        // return this._httpClient.post<Task>(`${this._apiBaseUrl}`, task);

        const nextId =
            Math.max(...this._mockTasks.map((t) => t.id_pregunta)) + 1;
        const nuevo: Task = {
            id_pregunta: nextId,
            id_entidad: 1,
            texto: task.texto ?? '',
            tipo: task.tipo ?? 'cerrada',
            obligatoria: task.obligatoria ?? true,
            banco: true,
            id_status: 1,
            opciones: task.opciones ?? [],
        };
        this._mockTasks.push(nuevo);
        this._tasks.next([...this._mockTasks]);
        return of(nuevo);
    }

    /**
     * Actualiza una pregunta existente.
     */
    updateTask(id: number, task: Partial<Task>): Observable<Task> {
        // DataSnap: PUT /:id
        // return this._httpClient.put<Task>(`${this._apiBaseUrl}/${id}`, task);

        const idx = this._mockTasks.findIndex((t) => t.id_pregunta === id);
        if (idx > -1) {
            this._mockTasks[idx] = {
                ...this._mockTasks[idx],
                ...task,
            };
            this._tasks.next([...this._mockTasks]);
        }
        return of(this._mockTasks[idx]);
    }

    /**
     * Elimina (o desactiva) una pregunta.
     *
     * IMPORTANTE: ESTE ES EL MÉTODO QUE NECESITA TU COMPONENTE
     * (corrige el error `Property 'deleteTask' does not exist on type 'TasksService'`)
     */
    deleteTask(id: number): Observable<boolean> {
        // DataSnap: DELETE /:id (o PATCH para cambiar id_status)
        // return this._httpClient.delete(`${this._apiBaseUrl}/${id}`).pipe(
        //     map(() => true)
        // );

        const before = this._mockTasks.length;
        this._mockTasks = this._mockTasks.filter(
            (t) => t.id_pregunta !== id
        );
        const after = this._mockTasks.length;
        this._tasks.next([...this._mockTasks]);
        return of(after < before);
    }

    //======================================================================
    // Manejo de opciones (mock) – útil para pantalla de detalle
    //======================================================================

    addOption(questionId: number, option: Partial<OpcionRespuesta>): Observable<Task | undefined> {
        const q = this._mockTasks.find((t) => t.id_pregunta === questionId);
        if (!q) {
            return of(undefined);
        }
        const nextId =
            q.opciones && q.opciones.length
                ? Math.max(...q.opciones.map((o) => o.id_opcion)) + 1
                : 1;
        const nueva: OpcionRespuesta = {
            id_opcion: nextId,
            id_pregunta: questionId,
            texto_opcion: option.texto_opcion ?? '',
            valor_numerico: option.valor_numerico ?? null,
            id_status: 1,
        };
        q.opciones = q.opciones || [];
        q.opciones.push(nueva);
        this._tasks.next([...this._mockTasks]);
        return of(q);
    }

    removeOption(questionId: number, optionId: number): Observable<Task | undefined> {
        const q = this._mockTasks.find((t) => t.id_pregunta === questionId);
        if (!q || !q.opciones) {
            return of(q);
        }
        q.opciones = q.opciones.filter((o) => o.id_opcion !== optionId);
        this._tasks.next([...this._mockTasks]);
        return of(q);
    }
}
