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
import { FormsModule } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatRippleModule } from '@angular/material/core';

import { Subject, takeUntil } from 'rxjs';
import {
    PagedResponse,
    TipoEvaluacion,
    TipoEvaluacionFilter,
} from '../notes.types';
import { NotesService } from '../notes.service';

@Component({
    selector: 'app-tipos-evaluacion-list',
    standalone: true,
    templateUrl: './list.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        // Material
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        MatMenuModule,
        MatPaginatorModule,
        MatSelectModule,
        MatSortModule,
        MatTableModule,
        MatTooltipModule,
        MatSlideToggleModule,
        MatDialogModule,
        MatDividerModule,
        MatChipsModule,
        MatRippleModule,
    ],
})
export class ListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = [
        'id',
        'nombre',
        'descripcion',
        'estado',
        'fechas',
        'acciones',
    ];
    dataSource = new MatTableDataSource<TipoEvaluacion>([]);

    totalRegistros = 0;

    filtro: TipoEvaluacionFilter = {
        search: '',
        status: 'TODOS',
        page: 0,
        size: 10,
    };

    loading = false;

    // Formulario modal básico
    formData: Partial<TipoEvaluacion> = {
        nombre: '',
        descripcion: '',
        id_status: 1,
    };
    editingId: number | null = null;
    showFormDrawer = false;

    private _unsubscribeAll = new Subject<void>();

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    constructor(
        private _notesService: NotesService,
        private _changeDetectorRef: ChangeDetectorRef,
        private _dialog: MatDialog
    ) {}

    // =========================================================
    // Ciclo de vida
    // =========================================================
    ngOnInit(): void {
        // Suscribirse al loading
        this._notesService.loading$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((loading) => {
                this.loading = loading;
                this._changeDetectorRef.markForCheck();
            });

        // Suscribirse a cambios en la colección
        this._notesService.tipos$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((tipos) => {
                this.dataSource.data = tipos;
                if (this.paginator) {
                    this.dataSource.paginator = this.paginator;
                }
                if (this.sort) {
                    this.dataSource.sort = this.sort;
                }
                this._changeDetectorRef.markForCheck();
            });

        // Carga inicial
        this.loadData();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // =========================================================
    // Carga de datos
    // =========================================================
    loadData(): void {
        this._notesService
            .getTiposEvaluacion(this.filtro)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((resp: PagedResponse<TipoEvaluacion>) => {
                this.totalRegistros = resp.total;
                this.dataSource.data = resp.items;
                this._changeDetectorRef.markForCheck();
            });
    }

    // =========================================================
    // Filtros, búsqueda y paginación
    // =========================================================
    onSearchChange(term: string): void {
        this.filtro.search = term;
        this.filtro.page = 0;
        if (this.paginator) {
            this.paginator.firstPage();
        }
        this.loadData();
    }

    onStatusChange(status: 'TODOS' | 'ACTIVO' | 'INACTIVO'): void {
        this.filtro.status = status;
        this.filtro.page = 0;
        if (this.paginator) {
            this.paginator.firstPage();
        }
        this.loadData();
    }

    onPageChange(event: any): void {
        this.filtro.page = event.pageIndex;
        this.filtro.size = event.pageSize;
        this.loadData();
    }

    // =========================================================
    // Helpers UI
    // =========================================================
    getEstadoChip(tipo: TipoEvaluacion): {
        label: string;
        colorClass: string;
    } {
        const activo = tipo.id_status === 1;
        return {
            label: activo ? 'ACTIVO' : 'INACTIVO',
            colorClass: activo
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
        };
    }

    // =========================================================
    // Formulario lateral (crear / editar)
    // =========================================================
    abrirCrear(): void {
        this.editingId = null;
        this.formData = {
            nombre: '',
            descripcion: '',
            id_status: 1,
        };
        this.showFormDrawer = true;
    }

    abrirEditar(tipo: TipoEvaluacion): void {
        this.editingId = tipo.id_tipoevaluacion;
        this.formData = {
            nombre: tipo.nombre,
            descripcion: tipo.descripcion,
            id_status: tipo.id_status,
        };
        this.showFormDrawer = true;
    }

    cerrarDrawer(): void {
        this.showFormDrawer = false;
    }

    guardar(): void {
        const payload: Partial<TipoEvaluacion> = {
            nombre: this.formData.nombre?.trim(),
            descripcion: this.formData.descripcion?.trim(),
            id_status: this.formData.id_status ?? 1,
        };

        if (!payload.nombre) {
            return;
        }

        if (this.editingId == null) {
            // Crear
            this._notesService
                .createTipoEvaluacion(payload)
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe(() => {
                    this.loadData();
                    this.cerrarDrawer();
                });
        } else {
            // Actualizar
            this._notesService
                .updateTipoEvaluacion(this.editingId, payload)
                .pipe(takeUntil(this._unsubscribeAll))
                .subscribe(() => {
                    this.loadData();
                    this.cerrarDrawer();
                });
        }
    }

    eliminar(tipo: TipoEvaluacion): void {
        // En un escenario real usarías MatDialog de confirmación.
        if (
            !confirm(
                `¿Seguro que deseas eliminar el tipo de evaluación "${tipo.nombre}"?`
            )
        ) {
            return;
        }

        this._notesService
            .deleteTipoEvaluacion(tipo.id_tipoevaluacion)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe(() => {
                this.loadData();
            });
    }

    trackById(index: number, item: TipoEvaluacion): number {
        return item.id_tipoevaluacion ?? index;
    }
}
