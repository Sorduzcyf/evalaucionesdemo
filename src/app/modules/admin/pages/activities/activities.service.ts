/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap } from 'rxjs/operators';

import {
    Rol,
    Permiso,
    RolPermiso,
    RolesPermisosMetrics,
} from './activities.types';

@Injectable({
    providedIn: 'root',
})
export class ActivitiesService {
    /**
     * 👉 Cambia esta URL cuando tengas tu DataSnap publicado
     *    Ejemplo: http://localhost:8080/datasnap/rest/evaluaciones360
     */
    private _apiBaseUrl =
        'http://localhost:8080/datasnap/rest/evaluaciones360';

    // Estado en memoria
    private _roles = new BehaviorSubject<Rol[]>([]);
    private _permisos = new BehaviorSubject<Permiso[]>([]);
    private _rolesPermisos = new BehaviorSubject<RolPermiso[]>([]);

    roles$ = this._roles.asObservable();
    permisos$ = this._permisos.asObservable();
    rolesPermisos$ = this._rolesPermisos.asObservable();

    constructor(private _httpClient: HttpClient) {}

    // ---------------------------------------------------------------------
    // Mocks temporales (puedes eliminarlos cuando conectes DataSnap)
    // ---------------------------------------------------------------------

    private _mockRoles: Rol[] = [
        {
            id_rol: 1,
            nombre_rol: 'Administrador',
            descripcion: 'Acceso total al sistema',
            id_status: 1,
        },
        {
            id_rol: 2,
            nombre_rol: 'Líder de Talento Humano',
            descripcion: 'Configura evaluaciones y revisa resultados',
            id_status: 1,
        },
        {
            id_rol: 3,
            nombre_rol: 'Jefe Inmediato',
            descripcion: 'Evalúa a sus colaboradores',
            id_status: 1,
        },
        {
            id_rol: 4,
            nombre_rol: 'Evaluado',
            descripcion: 'Responde sus evaluaciones 360',
            id_status: 1,
        },
    ];

    private _mockPermisos: Permiso[] = [
        {
            id_permiso: 1,
            nombre: 'CONFIGURAR_EVALUACIONES',
            descripcion: 'Crear, editar y cerrar evaluaciones',
            id_status: 1,
        },
        {
            id_permiso: 2,
            nombre: 'VER_RESULTADOS',
            descripcion: 'Acceso a reportes y consolidados',
            id_status: 1,
        },
        {
            id_permiso: 3,
            nombre: 'GESTIONAR_USUARIOS',
            descripcion: 'Crear y gestionar usuarios del sistema',
            id_status: 1,
        },
        {
            id_permiso: 4,
            nombre: 'RESPONDER_EVALUACION',
            descripcion: 'Diligenciar formularios de evaluación',
            id_status: 1,
        },
    ];

    private _mockRolPermiso: RolPermiso[] = [
        { id_rol_permiso: 1, id_rol: 1, id_permiso: 1, id_status: 1 },
        { id_rol_permiso: 2, id_rol: 1, id_permiso: 2, id_status: 1 },
        { id_rol_permiso: 3, id_rol: 1, id_permiso: 3, id_status: 1 },
        { id_rol_permiso: 4, id_rol: 2, id_permiso: 1, id_status: 1 },
        { id_rol_permiso: 5, id_rol: 2, id_permiso: 2, id_status: 1 },
        { id_rol_permiso: 6, id_rol: 3, id_permiso: 2, id_status: 1 },
        { id_rol_permiso: 7, id_rol: 4, id_permiso: 4, id_status: 1 },
    ];

    // ---------------------------------------------------------------------
    // Carga inicial (para resolvers)
    // ---------------------------------------------------------------------

    getRoles(): Observable<Rol[]> {
        // 👉 Cuando conectes DataSnap:
        // return this._httpClient
        //   .get<Rol[]>(`${this._apiBaseUrl}/roles`)
        //   .pipe(tap((roles) => this._roles.next(roles)));

        return of(this._mockRoles).pipe(
            tap((roles) => this._roles.next(roles))
        );
    }

    getPermisos(): Observable<Permiso[]> {
        // return this._httpClient
        //   .get<Permiso[]>(`${this._apiBaseUrl}/permisos`)
        //   .pipe(tap((permisos) => this._permisos.next(permisos)));

        return of(this._mockPermisos).pipe(
            tap((permisos) => this._permisos.next(permisos))
        );
    }

    getRolesPermisos(): Observable<RolPermiso[]> {
        // return this._httpClient
        //   .get<RolPermiso[]>(`${this._apiBaseUrl}/roles-permisos`)
        //   .pipe(tap((rp) => this._rolesPermisos.next(rp)));

        return of(this._mockRolPermiso).pipe(
            tap((rp) => this._rolesPermisos.next(rp))
        );
    }

    // ---------------------------------------------------------------------
    // CRUD Roles
    // ---------------------------------------------------------------------

    crearRol(payload: Partial<Rol>): Observable<Rol> {
        // return this._httpClient.post<Rol>(`${this._apiBaseUrl}/roles`, payload).pipe(
        //   tap((nuevo) => this._roles.next([...this._roles.value, nuevo]))
        // );

        const nuevo: Rol = {
            id_rol: Date.now(),
            nombre_rol: payload.nombre_rol ?? 'Nuevo rol',
            descripcion: payload.descripcion ?? null,
            id_status: payload.id_status ?? 1,
        };
        this._roles.next([...this._roles.value, nuevo]);
        return of(nuevo);
    }

    actualizarRol(id_rol: number, payload: Partial<Rol>): Observable<Rol> {
        // return this._httpClient
        //   .put<Rol>(`${this._apiBaseUrl}/roles/${id_rol}`, payload)
        //   .pipe(
        //     tap((actualizado) => {
        //       const list = this._roles.value.map((r) =>
        //         r.id_rol === id_rol ? actualizado : r
        //       );
        //       this._roles.next(list);
        //     })
        //   );

        const list = this._roles.value.map((r) =>
            r.id_rol === id_rol ? { ...r, ...payload } : r
        );
        const actualizado = list.find((r) => r.id_rol === id_rol)!;
        this._roles.next(list);
        return of(actualizado);
    }

    eliminarRol(id_rol: number): Observable<boolean> {
        // return this._httpClient
        //   .delete(`${this._apiBaseUrl}/roles/${id_rol}`)
        //   .pipe(
        //     map(() => true),
        //     tap(() => {
        //       this._roles.next(this._roles.value.filter((r) => r.id_rol !== id_rol));
        //       this._rolesPermisos.next(
        //         this._rolesPermisos.value.filter((rp) => rp.id_rol !== id_rol)
        //       );
        //     })
        //   );

        this._roles.next(this._roles.value.filter((r) => r.id_rol !== id_rol));
        this._rolesPermisos.next(
            this._rolesPermisos.value.filter((rp) => rp.id_rol !== id_rol)
        );
        return of(true);
    }

    // ---------------------------------------------------------------------
    // CRUD Permisos
    // ---------------------------------------------------------------------

    crearPermiso(payload: Partial<Permiso>): Observable<Permiso> {
        const nuevo: Permiso = {
            id_permiso: Date.now(),
            nombre: payload.nombre ?? 'NUEVO_PERMISO',
            descripcion: payload.descripcion ?? null,
            id_status: payload.id_status ?? 1,
        };
        this._permisos.next([...this._permisos.value, nuevo]);
        return of(nuevo);
    }

    actualizarPermiso(
        id_permiso: number,
        payload: Partial<Permiso>
    ): Observable<Permiso> {
        const list = this._permisos.value.map((p) =>
            p.id_permiso === id_permiso ? { ...p, ...payload } : p
        );
        const actualizado = list.find((p) => p.id_permiso === id_permiso)!;
        this._permisos.next(list);
        return of(actualizado);
    }

    eliminarPermiso(id_permiso: number): Observable<boolean> {
        this._permisos.next(
            this._permisos.value.filter((p) => p.id_permiso !== id_permiso)
        );
        this._rolesPermisos.next(
            this._rolesPermisos.value.filter(
                (rp) => rp.id_permiso !== id_permiso
            )
        );
        return of(true);
    }

    // ---------------------------------------------------------------------
    // Asignación Rol-Permiso
    // ---------------------------------------------------------------------

    togglePermisoForRol(
        id_rol: number,
        id_permiso: number
    ): Observable<RolPermiso[]> {
        const current = [...this._rolesPermisos.value];
        const index = current.findIndex(
            (rp) => rp.id_rol === id_rol && rp.id_permiso === id_permiso
        );

        if (index >= 0) {
            current.splice(index, 1);
        } else {
            current.push({
                id_rol_permiso: Date.now(),
                id_rol,
                id_permiso,
                id_status: 1,
            });
        }

        this._rolesPermisos.next(current);
        return of(current);
    }

    // ---------------------------------------------------------------------
    // Métricas
    // ---------------------------------------------------------------------

    calcularMetrics(
        roles: Rol[],
        permisos: Permiso[]
    ): RolesPermisosMetrics {
        return {
            totalRoles: roles.length,
            totalPermisos: permisos.length,
            rolesActivos: roles.filter((r) => r.id_status === 1).length,
            permisosActivos: permisos.filter((p) => p.id_status === 1).length,
        };
    }
}
