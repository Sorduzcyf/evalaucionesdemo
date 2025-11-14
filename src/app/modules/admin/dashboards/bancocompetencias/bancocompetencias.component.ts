/* eslint-disable */
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

import { Subject, takeUntil } from 'rxjs';
import {
    BankCompetencia,
    BankStats,
    CryptoService,
} from './bancocompetencias.service';

@Component({
    selector: 'bancocompetencias',
    standalone: true,
    templateUrl: './bancocompetencias.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatChipsModule,
        MatTooltipModule,
        MatTableModule,
        MatMenuModule,
        MatSlideToggleModule,
        MatPaginatorModule,
    ],
})
export class CryptoComponent implements OnInit, OnDestroy {
    // Datos
    competencias: BankCompetencia[] = [];
    filtered: BankCompetencia[] = [];
    stats: BankStats | null = null;

    // Filtros UI
    searchTerm = '';
    filtroEntidad: string | 'all' = 'all';
    filtroNivel: string | 'all' = 'all';
    filtroEstado: 'all' | 'ACTIVO' | 'INACTIVO' = 'all';
    soloBanco = true;

    // Paginación sencilla (front)
    pageSize = 10;
    pageIndex = 0;
    pagedData: BankCompetencia[] = [];

    // Listas derivadas para selects
    entidades: string[] = [];
    niveles: string[] = [];

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _service: CryptoService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // ------------------------------------------------------------------------
    // Ciclo de vida
    // ------------------------------------------------------------------------
    ngOnInit(): void {
        this._service
            .loadBank()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe();

        this._service.competencias$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((competencias) => {
                this.competencias = competencias ?? [];
                // Entidades y niveles únicos para los filtros
                this.entidades = Array.from(
                    new Set(this.competencias.map((c) => c.entidad))
                ).sort();
                this.niveles = Array.from(
                    new Set(this.competencias.map((c) => c.nivel))
                ).sort();

                this._aplicarFiltros();
                this._changeDetectorRef.markForCheck();
            });

        this._service.stats$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((stats) => {
                this.stats = stats;
                this._changeDetectorRef.markForCheck();
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // ------------------------------------------------------------------------
    // Filtros y paginación
    // ------------------------------------------------------------------------
    onSearch(term: string): void {
        this.searchTerm = term.toLowerCase();
        this._aplicarFiltros();
    }

    onEntidadChange(value: string | 'all'): void {
        this.filtroEntidad = value;
        this._aplicarFiltros();
    }

    onNivelChange(value: string | 'all'): void {
        this.filtroNivel = value;
        this._aplicarFiltros();
    }

    onEstadoChange(value: 'all' | 'ACTIVO' | 'INACTIVO'): void {
        this.filtroEstado = value;
        this._aplicarFiltros();
    }

    onSoloBancoToggle(checked: boolean): void {
        this.soloBanco = checked;
        this._aplicarFiltros();
    }

    onPage(event: PageEvent): void {
        this.pageSize = event.pageSize;
        this.pageIndex = event.pageIndex;
        this._actualizarPaginacion();
    }

    private _aplicarFiltros(): void {
        const term = this.searchTerm;
        const entidad = this.filtroEntidad;
        const nivel = this.filtroNivel;
        const estado = this.filtroEstado;
        const soloBanco = this.soloBanco;

        this.filtered = this.competencias.filter((c) => {
            const matchTerm =
                !term ||
                c.nombre.toLowerCase().includes(term) ||
                c.categoria.toLowerCase().includes(term) ||
                c.tipo_evaluacion.toLowerCase().includes(term);

            const matchEntidad =
                entidad === 'all' || c.entidad === entidad;
            const matchNivel = nivel === 'all' || c.nivel === nivel;
            const matchEstado =
                estado === 'all' || c.estado === estado;
            const matchBanco = !soloBanco || c.banco;

            return (
                matchTerm &&
                matchEntidad &&
                matchNivel &&
                matchEstado &&
                matchBanco
            );
        });

        this.pageIndex = 0;
        this._actualizarPaginacion();
    }

    private _actualizarPaginacion(): void {
        const start = this.pageIndex * this.pageSize;
        const end = start + this.pageSize;
        this.pagedData = this.filtered.slice(start, end);
    }

    // ------------------------------------------------------------------------
    // Acciones (por ahora solo mock / console.log)
    // ------------------------------------------------------------------------
    crearDesdeCero(): void {
        console.log('TODO: abrir wizard para crear competencia en banco');
    }

    importarDesdeEntidad(): void {
        console.log(
            'TODO: abrir selector para importar competencias existentes de una entidad'
        );
    }

    verDetalle(item: BankCompetencia): void {
        console.log('Ver detalle competencia', item);
    }

    editar(item: BankCompetencia): void {
        console.log('Editar competencia', item);
    }

    alternarEstado(item: BankCompetencia): void {
        this._service
            .toggleEstado(item.id_competencia)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe();
    }

    eliminar(item: BankCompetencia): void {
        if (
            !confirm(
                `¿Eliminar la competencia "${item.nombre}" del banco? Esta acción no afecta evaluaciones históricas.`
            )
        ) {
            return;
        }

        this._service
            .deleteFromBank(item.id_competencia)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe();
    }

    // Helpers UI
    getChipColor(estado: 'ACTIVO' | 'INACTIVO'): string {
        return estado === 'ACTIVO' ? 'bg-emerald-500' : 'bg-gray-500';
    }
}
