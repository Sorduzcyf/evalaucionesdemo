/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import {
    Entidad,
    Usuario,
    UsuarioEntidad,
    UsuarioUI,
    UsuariosMetrics,
} from './finance.types';

@Injectable({
    providedIn: 'root',
})
export class FinanceService {
    /**
     * configurarDataSnap
     * Ejemplo:
     *  private _apiBaseUrl = 'http://localhost:8080/datasnap/rest/evaluaciones360';
     */
    private _apiBaseUrl = 'http://localhost:8080/datasnap/rest/evaluaciones360';

    // Estado en memoria
    private _usuarios = new BehaviorSubject<UsuarioUI[]>([]);
    usuarios$ = this._usuarios.asObservable();

    constructor(private _httpClient: HttpClient) {}

    // =====================================================================
    // MOCKS de ejemplo (puedes borrarlos cuando conectes DataSnap)
    // =====================================================================

    private _mockEntidades: Entidad[] = [
        {
            id_entidad: 1,
            nombre: 'Cooperativa Andina',
            NIT: '900123456-1',
            logo_url: '',
            id_status: 1,
        },
        {
            id_entidad: 2,
            nombre: 'Fondo Empleados XYZ',
            NIT: '800987654-3',
            logo_url: '',
            id_status: 1,
        },
    ];

    private _mockUsuarios: Usuario[] = [
        {
            id_usuario: 1,
            nombre: 'Juan Pérez',
            correo: 'juan.perez@empresa.com',
            activo: 1,
            id_status: 1,
            fecha_creacion: '2024-01-10 09:00:00',
            ultimo_login: '2025-01-12 08:30:00',
            created_at: '2024-01-10 09:00:00',
            updated_at: '2025-01-12 08:30:00',
        },
        {
            id_usuario: 2,
            nombre: 'María Gómez',
            correo: 'maria.gomez@empresa.com',
            activo: 1,
            id_status: 1,
            fecha_creacion: '2024-02-01 10:15:00',
            ultimo_login: '2025-01-10 16:20:00',
        },
        {
            id_usuario: 3,
            nombre: 'Carlos Rodríguez',
            correo: 'carlos.rodriguez@empresa.com',
            activo: 0,
            id_status: 1,
            fecha_creacion: '2023-11-20 14:40:00',
            ultimo_login: null,
        },
    ];

    private _mockUsuarioEntidad: UsuarioEntidad[] = [
        {
            id_usuario_entidad: 1,
            id_usuario: 1,
            id_entidad: 1,
            id_status: 1,
        },
        {
            id_usuario_entidad: 2,
            id_usuario: 2,
            id_entidad: 1,
            id_status: 1,
        },
        {
            id_usuario_entidad: 3,
            id_usuario: 3,
            id_entidad: 2,
            id_status: 1,
        },
    ];

    // =====================================================================
    // Métodos públicos
    // =====================================================================

    /**
     * Carga usuarios desde el backend (por ahora MOCK) y los deja en el BehaviorSubject.
     */
    getUsuarios(): Observable<UsuarioUI[]> {
        // 👉 Ejemplo real con DataSnap:
        // return this._httpClient
        //   .get<UsuarioUI[]>(`${this._apiBaseUrl}/usuarios`)
        //   .pipe(tap((usuarios) => this._usuarios.next(usuarios)));

        const usuariosUI: UsuarioUI[] = this._mockUsuarios.map((u) => {
            const relacion = this._mockUsuarioEntidad.find(
                (rel) => rel.id_usuario === u.id_usuario
            );
            const entidad = this._mockEntidades.find(
                (e) => e.id_entidad === relacion?.id_entidad
            );

            return {
                ...u,
                entidadNombre: entidad?.nombre ?? 'Sin entidad',
                statusNombre: u.activo ? 'ACTIVO' : 'INACTIVO',
                estadoTexto: u.activo ? 'ACTIVO' : 'INACTIVO',
            };
        });

        return of(usuariosUI).pipe(
            tap((lista) => this._usuarios.next(lista))
        );
    }

    /**
     * Devuelve las entidades (para combos/filtros).
     */
    getEntidades(): Observable<Entidad[]> {
        // Ejemplo real:
        // return this._httpClient.get<Entidad[]>(`${this._apiBaseUrl}/entidades`);

        return of(this._mockEntidades);
    }

    /**
     * Calcula métricas a partir de una lista de usuarios.
     */
    calcularMetrics(usuarios: UsuarioUI[]): UsuariosMetrics {
        const totalUsuarios = usuarios.length;
        const usuariosActivos = usuarios.filter((u) => u.activo === 1).length;
        const usuariosInactivos = totalUsuarios - usuariosActivos;

        return {
            totalUsuarios,
            usuariosActivos,
            usuariosInactivos,
        };
    }

    /**
     * CRUD de ejemplo (para conectar luego con DataSnap).
     */

    crearUsuario(payload: Partial<Usuario>): Observable<UsuarioUI> {
        // Aquí iría un POST real
        const nuevo: UsuarioUI = {
            id_usuario: Date.now(),
            nombre: payload.nombre ?? 'Nuevo usuario',
            correo: payload.correo ?? 'nuevo@correo.com',
            activo: payload.activo ?? 1,
            id_status: payload.id_status ?? 1,
            fecha_creacion: new Date().toISOString(),
            entidadNombre: 'Cooperativa Andina',
            statusNombre: 'ACTIVO',
            estadoTexto: 'ACTIVO',
        };

        const actual = [...this._usuarios.value, nuevo];
        this._usuarios.next(actual);

        return of(nuevo);
    }

    actualizarUsuario(id_usuario: number, payload: Partial<Usuario>): Observable<UsuarioUI | null> {
        const lista = this._usuarios.value.map((u) =>
            u.id_usuario === id_usuario ? { ...u, ...payload } : u
        );
        this._usuarios.next(lista);

        const actualizado = lista.find((u) => u.id_usuario === id_usuario) ?? null;
        return of(actualizado);
    }

    eliminarUsuario(id_usuario: number): Observable<boolean> {
        const lista = this._usuarios.value.filter(
            (u) => u.id_usuario !== id_usuario
        );
        this._usuarios.next(lista);
        return of(true);
    }
}
