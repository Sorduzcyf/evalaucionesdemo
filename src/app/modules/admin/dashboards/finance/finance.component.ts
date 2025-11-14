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
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { FormsModule } from '@angular/forms';

import { Subject, takeUntil } from 'rxjs';

import {
    Entidad,
    UsuarioUI,
    UsuariosMetrics,
} from './finance.types';
import { FinanceService } from './finance.service';

@Component({
    selector: 'finance',
    standalone: true,
    templateUrl: './finance.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatButtonToggleModule,
        MatTooltipModule,
        MatMenuModule,
        FormsModule
    ],
})
export class FinanceComponent implements OnInit, OnDestroy {
    // Datos
    usuarios: UsuarioUI[] = [];
    entidades: Entidad[] = [];

    // DataSource para la tabla
    dataSource = new MatTableDataSource<UsuarioUI>([]);

    displayedColumns: string[] = [
        'nombre',
        'correo',
        'entidad',
        'estado',
        'fecha_creacion',
        'ultimo_login',
        'acciones',
    ];

    // Filtros
    selectedEntidadId: number | 'all' = 'all';
    selectedEstado: 'all' | 'ACTIVO' | 'INACTIVO' = 'all';
    searchTerm = '';

    // Métricas
    metrics: UsuariosMetrics = {
        totalUsuarios: 0,
        usuariosActivos: 0,
        usuariosInactivos: 0,
    };

    // Referencias tabla
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _financeService: FinanceService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // ---------------------------------------------------------------------
    // Ciclo de vida
    // ---------------------------------------------------------------------

    ngOnInit(): void {
        // Carga usuarios (el resolver ya la dispara, pero igualmente nos
        // suscribimos al BehaviorSubject para tener los cambios).
        this._financeService.usuarios$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((usuarios) => {
                this.usuarios = usuarios;
                this._buildTable();
                this._updateMetrics();
                this._changeDetectorRef.markForCheck();
            });

        // Si por alguna razón el resolver no se ejecuta,
        // garantizamos la carga inicial aquí.
        this._financeService.getUsuarios().subscribe();

        // Cargar entidades para el filtro
        this._financeService
            .getEntidades()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((entidades) => {
                this.entidades = entidades;
                this._changeDetectorRef.markForCheck();
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // ---------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------

    private _buildTable(): void {
        this.dataSource = new MatTableDataSource<UsuarioUI>([...this.usuarios]);

        if (this.paginator) {
            this.dataSource.paginator = this.paginator;
        }
        if (this.sort) {
            this.dataSource.sort = this.sort;
        }

        this._applyFilters();
    }

    private _updateMetrics(): void {
        this.metrics = this._financeService.calcularMetrics(this.usuarios);
    }

    // ---------------------------------------------------------------------
    // Filtros
    // ---------------------------------------------------------------------

    onEntidadChange(entidadId: number | 'all'): void {
        this.selectedEntidadId = entidadId;
        this._applyFilters();
    }

    onEstadoFilterChange(estado: 'all' | 'ACTIVO' | 'INACTIVO'): void {
        this.selectedEstado = estado;
        this._applyFilters();
    }

    onSearchChange(term: string): void {
        this.searchTerm = term.toLowerCase();
        this._applyFilters();
    }

    private _applyFilters(): void {
        const term = this.searchTerm;
        const entidadId = this.selectedEntidadId;
        const estado = this.selectedEstado;

        this.dataSource.filterPredicate = (item: UsuarioUI, _filter: string) => {
            const matchesSearch =
                !term ||
                item.nombre.toLowerCase().includes(term) ||
                item.correo.toLowerCase().includes(term) ||
                (item.entidadNombre ?? '').toLowerCase().includes(term);

            const matchesEntidad =
                entidadId === 'all' || item.entidadNombre === this._getEntidadNombre(entidadId);

            const matchesEstado =
                estado === 'all' ||
                item.estadoTexto === estado;

            return matchesSearch && matchesEntidad && matchesEstado;
        };

        // Disparar el filterPredicate
        this.dataSource.filter = Math.random().toString();
    }

    private _getEntidadNombre(id_entidad: number | 'all'): string {
        if (id_entidad === 'all') return 'Todas';
        return (
            this.entidades.find((e) => e.id_entidad === id_entidad)?.nombre ??
            'Sin entidad'
        );
    }

    // ---------------------------------------------------------------------
    // Acciones (CRUD – se conectan luego a DataSnap)
    // ---------------------------------------------------------------------

    crearUsuario(): void {
        // Aquí normalmente mostrarías un dialog o un formulario.
        this._financeService
            .crearUsuario({
                nombre: 'Nuevo usuario',
                correo: `nuevo${Date.now()}@demo.com`,
                activo: 1,
                id_status: 1,
            })
            .subscribe();
    }

    editarUsuario(usuario: UsuarioUI): void {
        // Placeholder: cambia solo el nombre para visualizar
        this._financeService
            .actualizarUsuario(usuario.id_usuario, {
                nombre: usuario.nombre + ' (editado)',
            })
            .subscribe();
    }

    eliminarUsuario(usuario: UsuarioUI): void {
        if (!confirm(`¿Eliminar al usuario "${usuario.nombre}"?`)) {
            return;
        }

        this._financeService.eliminarUsuario(usuario.id_usuario).subscribe();
    }

    trackById(index: number, item: UsuarioUI): number {
        return item.id_usuario ?? index;
    }
}
