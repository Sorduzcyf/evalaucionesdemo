/* eslint-disable */
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';


import { Subject, takeUntil, combineLatest } from 'rxjs';

import {
    Rol,
    Permiso,
    RolPermiso,
    RolesPermisosMetrics,
} from './activities.types';
import { ActivitiesService } from './activities.service';

@Component({
    selector: 'activities',
    standalone: true,
    templateUrl: './activities.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatTabsModule,
        MatChipsModule,
        MatCheckboxModule,
        MatTooltipModule,
        MatMenuModule,
        MatSelectModule,
    ],
})
export class ActivitiesComponent implements OnInit, OnDestroy {
    // Tabs
    selectedTabIndex = 0;

    // Datos
    roles: Rol[] = [];
    permisos: Permiso[] = [];
    rolesPermisos: RolPermiso[] = [];

    // Métricas
    metrics: RolesPermisosMetrics = {
        totalRoles: 0,
        totalPermisos: 0,
        rolesActivos: 0,
        permisosActivos: 0,
    };

    // DataSource tablas
    rolesDataSource = new MatTableDataSource<Rol>([]);
    permisosDataSource = new MatTableDataSource<Permiso>([]);

    displayedRolesColumns: string[] = [
        'nombre_rol',
        'descripcion',
        'estado',
        'acciones',
    ];

    displayedPermisosColumns: string[] = [
        'nombre',
        'descripcion',
        'estado',
        'acciones',
    ];

    // Filtros
    searchRolesTerm = '';
    searchPermisosTerm = '';

    // Rol seleccionado para mapa de permisos
    selectedRolIdForMap: number | null = null;

    // Refs tabla
    @ViewChild('rolesPaginator') rolesPaginator!: MatPaginator;
    @ViewChild('rolesSort') rolesSort!: MatSort;

    @ViewChild('permisosPaginator') permisosPaginator!: MatPaginator;
    @ViewChild('permisosSort') permisosSort!: MatSort;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _activitiesService: ActivitiesService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // ---------------------------------------------------------------------
    // Ciclo de vida
    // ---------------------------------------------------------------------

    ngOnInit(): void {
        // Nos suscribimos a roles, permisos y mapa
        combineLatest([
            this._activitiesService.roles$,
            this._activitiesService.permisos$,
            this._activitiesService.rolesPermisos$,
        ])
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(([roles, permisos, rolesPermisos]) => {
                this.roles = roles;
                this.permisos = permisos;
                this.rolesPermisos = rolesPermisos;

                this._buildTables();
                this._updateMetrics();

                // Si no hay rol seleccionado para el mapa, tomamos el primero
                if (!this.selectedRolIdForMap && this.roles.length > 0) {
                    this.selectedRolIdForMap = this.roles[0].id_rol;
                }

                this._changeDetectorRef.markForCheck();
            });

        // Garantizar carga inicial por si el resolver no se ejecuta
        this._activitiesService.getRoles().subscribe();
        this._activitiesService.getPermisos().subscribe();
        this._activitiesService.getRolesPermisos().subscribe();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // ---------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------

    private _buildTables(): void {
        this.rolesDataSource = new MatTableDataSource<Rol>([...this.roles]);
        this.permisosDataSource = new MatTableDataSource<Permiso>([
            ...this.permisos,
        ]);

        if (this.rolesPaginator) {
            this.rolesDataSource.paginator = this.rolesPaginator;
        }
        if (this.rolesSort) {
            this.rolesDataSource.sort = this.rolesSort;
        }
        if (this.permisosPaginator) {
            this.permisosDataSource.paginator = this.permisosPaginator;
        }
        if (this.permisosSort) {
            this.permisosDataSource.sort = this.permisosSort;
        }

        this._applyRolesFilter();
        this._applyPermisosFilter();
    }

    private _updateMetrics(): void {
        this.metrics = this._activitiesService.calcularMetrics(
            this.roles,
            this.permisos
        );
    }

    // ---------------------------------------------------------------------
    // Filtros Roles
    // ---------------------------------------------------------------------

    onRolesSearchChange(value: string): void {
        this.searchRolesTerm = (value || '').toLowerCase();
        this._applyRolesFilter();
    }

    private _applyRolesFilter(): void {
        const term = this.searchRolesTerm;

        this.rolesDataSource.filterPredicate = (
            item: Rol,
            _filter: string
        ) => {
            if (!term) return true;
            return (
                item.nombre_rol.toLowerCase().includes(term) ||
                (item.descripcion ?? '').toLowerCase().includes(term)
            );
        };

        // dispara el filtro
        this.rolesDataSource.filter = Math.random().toString();
    }

    // ---------------------------------------------------------------------
    // Filtros Permisos
    // ---------------------------------------------------------------------

    onPermisosSearchChange(value: string): void {
        this.searchPermisosTerm = (value || '').toLowerCase();
        this._applyPermisosFilter();
    }

    private _applyPermisosFilter(): void {
        const term = this.searchPermisosTerm;

        this.permisosDataSource.filterPredicate = (
            item: Permiso,
            _filter: string
        ) => {
            if (!term) return true;
            return (
                item.nombre.toLowerCase().includes(term) ||
                (item.descripcion ?? '').toLowerCase().includes(term)
            );
        };

        this.permisosDataSource.filter = Math.random().toString();
    }

    // ---------------------------------------------------------------------
    // Acciones Roles
    // ---------------------------------------------------------------------

    crearRol(): void {
        this._activitiesService
            .crearRol({
                nombre_rol: 'Nuevo Rol',
                descripcion: 'Descripción del nuevo rol',
                id_status: 1,
            })
            .subscribe();
    }

    editarRol(rol: Rol): void {
        this._activitiesService
            .actualizarRol(rol.id_rol, {
                nombre_rol: rol.nombre_rol + ' (editado)',
            })
            .subscribe();
    }

    eliminarRol(rol: Rol): void {
        if (
            !confirm(
                `¿Estás seguro de eliminar el rol "${rol.nombre_rol}"? Esta acción no se puede deshacer.`
            )
        ) {
            return;
        }

        this._activitiesService.eliminarRol(rol.id_rol).subscribe();
    }

    // ---------------------------------------------------------------------
    // Acciones Permisos
    // ---------------------------------------------------------------------

    crearPermiso(): void {
        this._activitiesService
            .crearPermiso({
                nombre: 'NUEVO_PERMISO',
                descripcion: 'Descripción del nuevo permiso',
                id_status: 1,
            })
            .subscribe();
    }

    editarPermiso(permiso: Permiso): void {
        this._activitiesService
            .actualizarPermiso(permiso.id_permiso, {
                nombre: permiso.nombre + '_EDIT',
            })
            .subscribe();
    }

    eliminarPermiso(permiso: Permiso): void {
        if (
            !confirm(
                `¿Eliminar el permiso "${permiso.nombre}"? Se quitará de todos los roles.`
            )
        ) {
            return;
        }

        this._activitiesService.eliminarPermiso(permiso.id_permiso).subscribe();
    }

    // ---------------------------------------------------------------------
    // Mapa Rol-Permiso
    // ---------------------------------------------------------------------

    onRolMapChange(id_rol: number): void {
        this.selectedRolIdForMap = id_rol;
    }

    isPermisoAsignadoToSelectedRol(id_permiso: number): boolean {
        if (!this.selectedRolIdForMap) return false;
        return this.rolesPermisos.some(
            (rp) =>
                rp.id_rol === this.selectedRolIdForMap &&
                rp.id_permiso === id_permiso
        );
    }

    togglePermisoForSelectedRol(id_permiso: number): void {
        if (!this.selectedRolIdForMap) return;
        this._activitiesService
            .togglePermisoForRol(this.selectedRolIdForMap, id_permiso)
            .subscribe();
    }

    // ---------------------------------------------------------------------
    // Helpers de plantilla
    // ---------------------------------------------------------------------

    getRolEstadoTexto(rol: Rol): string {
        return rol.id_status === 1 ? 'Activo' : 'Inactivo';
    }

    getPermisoEstadoTexto(permiso: Permiso): string {
        return permiso.id_status === 1 ? 'Activo' : 'Inactivo';
    }

    trackByRol(index: number, item: Rol): number {
        return item.id_rol ?? index;
    }

    trackByPermiso(index: number, item: Permiso): number {
        return item.id_permiso ?? index;
    }
}
