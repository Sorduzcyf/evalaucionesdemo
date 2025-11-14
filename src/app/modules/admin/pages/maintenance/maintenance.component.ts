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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatCardModule } from '@angular/material/card';
import { MatButtonToggleModule } from '@angular/material/button-toggle';

import { Subject, takeUntil } from 'rxjs';

import {
    CargoUI,
    CargosMetrics,
    Entidad,
} from './maintenance.types';
import { MaintenanceService } from './maintenance.service';

@Component({
    selector: 'maintenance',
    standalone: true,
    templateUrl: './maintenance.component.html',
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
        MatTooltipModule,
        MatMenuModule,
        MatCardModule,
        MatButtonToggleModule,
    ],
})
export class MaintenanceComponent implements OnInit, OnDestroy {
    // Datos base
    cargos: CargoUI[] = [];
    entidades: Entidad[] = [];

    // Tabla
    dataSource = new MatTableDataSource<CargoUI>([]);
    displayedColumns: string[] = [
        'nombre',
        'entidad',
        'estado',
        'created_at',
        'updated_at',
        'acciones',
    ];

    // Filtros
    selectedEntidadId: number | 'all' = 'all';
    selectedEstado: 'all' | 'ACTIVO' | 'INACTIVO' = 'all';
    searchTerm = '';

    // Métricas
    metrics: CargosMetrics = {
        totalCargos: 0,
        cargosActivos: 0,
        cargosInactivos: 0,
    };

    // Referencias tabla
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _maintenanceService: MaintenanceService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // ---------------------------------------------------------------------
    // Ciclo de vida
    // ---------------------------------------------------------------------

    ngOnInit(): void {
        // Suscripción a cargos
        this._maintenanceService.cargos$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((cargos) => {
                this.cargos = cargos;
                this._buildTable();
                this._updateMetrics();
                this._changeDetectorRef.markForCheck();
            });

        // Garantizar carga inicial
        this._maintenanceService.getCargos().subscribe();

        // Suscripción a entidades
        this._maintenanceService.entidades$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((entidades) => {
                this.entidades = entidades;
                this._changeDetectorRef.markForCheck();
            });

        this._maintenanceService.getEntidades().subscribe();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // ---------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------

    private _buildTable(): void {
        this.dataSource = new MatTableDataSource<CargoUI>([...this.cargos]);

        if (this.paginator) {
            this.dataSource.paginator = this.paginator;
        }
        if (this.sort) {
            this.dataSource.sort = this.sort;
        }

        this._applyFilters();
    }

    private _updateMetrics(): void {
        this.metrics = this._maintenanceService.calcularMetrics(this.cargos);
    }

    private _applyFilters(): void {
        const term = this.searchTerm;
        const entidadId = this.selectedEntidadId;
        const estado = this.selectedEstado;

        this.dataSource.filterPredicate = (item: CargoUI, _filter: string) => {
            const matchesSearch =
                !term ||
                item.nombre.toLowerCase().includes(term) ||
                (item.entidadNombre ?? '')
                    .toLowerCase()
                    .includes(term.toLowerCase());

            const matchesEntidad =
                entidadId === 'all' ||
                item.id_entidad === Number(entidadId);

            const matchesEstado =
                estado === 'all' ||
                item.estadoTexto === estado;

            return matchesSearch && matchesEntidad && matchesEstado;
        };

        // dispara el predicate
        this.dataSource.filter = Math.random().toString();
    }

    private _getEntidadNombre(id_entidad?: number | null): string {
        if (!id_entidad) return 'Global / Genérico';
        return (
            this.entidades.find((e) => e.id_entidad === id_entidad)?.nombre ??
            'Sin entidad'
        );
    }

    // ---------------------------------------------------------------------
    // Eventos de filtros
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

    // ---------------------------------------------------------------------
    // CRUD – Cargos
    // ---------------------------------------------------------------------

    crearCargoRapido(): void {
        this._maintenanceService
            .crearCargo({
                nombre: 'Nuevo cargo',
                id_status: 1,
                id_entidad:
                    this.selectedEntidadId === 'all'
                        ? undefined
                        : this.selectedEntidadId,
            })
            .subscribe();
    }

    cambiarEstado(cargo: CargoUI, nuevoEstado: 'ACTIVO' | 'INACTIVO'): void {
        const id_status = nuevoEstado === 'ACTIVO' ? 1 : 0;

        this._maintenanceService
            .actualizarCargo(cargo.id_cargo, { id_status })
            .subscribe();
    }

    guardarEdicionNombre(cargo: CargoUI, nuevoNombre: string): void {
        const trimmed = nuevoNombre.trim();
        if (!trimmed || trimmed === cargo.nombre) {
            return;
        }

        this._maintenanceService
            .actualizarCargo(cargo.id_cargo, { nombre: trimmed })
            .subscribe();
    }

    cambiarEntidad(cargo: CargoUI, id_entidad: number | null): void {
        this._maintenanceService
            .actualizarCargo(cargo.id_cargo, { id_entidad: id_entidad ?? undefined })
            .subscribe();
    }

    eliminarCargo(cargo: CargoUI): void {
        if (
            !confirm(
                `¿Seguro que deseas eliminar el cargo "${cargo.nombre}"? Esta acción no se puede deshacer.`
            )
        ) {
            return;
        }

        this._maintenanceService.eliminarCargo(cargo.id_cargo).subscribe();
    }

    // Utilizado por *ngFor en tablas
    trackById(index: number, item: CargoUI): number {
        return item.id_cargo ?? index;
    }

    // Etiquetas de estado
    getEstadoChipClass(cargo: CargoUI): string {
        return cargo.id_status === 1
            ? 'bg-emerald-500/10 text-emerald-500'
            : 'bg-red-500/10 text-red-500';
    }

    getEstadoTexto(cargo: CargoUI): string {
        return cargo.id_status === 1 ? 'Activo' : 'Inactivo';
    }
}
