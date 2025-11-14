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
import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';

import { Subject, takeUntil } from 'rxjs';
import {
    AsignacionPayload,
    AsignacionVista,
    EvaluacionBasic,
    Status,
    UsuarioBasic,
} from './contacts.types';
import { ContactsService } from './contacts.service';

@Component({
    selector: 'contacts-asignaciones',
    standalone: true,
    templateUrl: './contacts.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatChipsModule,
        MatTooltipModule,
        MatSlideToggleModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatDividerModule,
    ],
})
export class ContactsComponent implements OnInit, OnDestroy {
    // Tabla
    displayedColumns: string[] = [
        'evaluacion',
        'evaluado',
        'evaluador',
        'rol',
        'fecha',
        'estado',
        'acciones',
    ];
    dataSource = new MatTableDataSource<AsignacionVista>([]);

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    // Catálogos
    usuarios: UsuarioBasic[] = [];
    evaluaciones: EvaluacionBasic[] = [];
    statuses: Status[] = [];

    // Filtros
    filtroTexto = '';
    filtroEvaluacion: number | 'all' = 'all';
    filtroEstado: number | 'all' = 'all';

    // Formulario de edición / creación
    panelAbierto = false;
    modoEdicion = false;
    form!: FormGroup;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _contactsService: ContactsService,
        private _fb: FormBuilder,
        private _cdr: ChangeDetectorRef
    ) {}

    // --------------------------------------------------------------------
    // Ciclo de vida
    // --------------------------------------------------------------------

    ngOnInit(): void {
        this._crearFormulario();

        this._contactsService.asignaciones$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((lista) => {
                this.dataSource.data = lista;
                if (this.paginator) {
                    this.dataSource.paginator = this.paginator;
                }
                if (this.sort) {
                    this.dataSource.sort = this.sort;
                }
                this._aplicarFiltros();
                this._cdr.markForCheck();
            });

        this._contactsService.usuarios$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((usuarios) => {
                this.usuarios = usuarios;
                this._cdr.markForCheck();
            });

        this._contactsService.evaluaciones$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((evaluaciones) => {
                this.evaluaciones = evaluaciones;
                this._cdr.markForCheck();
            });

        this._contactsService.statuses$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((statuses) => {
                this.statuses = statuses;
                this._cdr.markForCheck();
            });

        // Disparar carga inicial desde el resolver o directamente
        this._contactsService.getAsignaciones().subscribe();
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // --------------------------------------------------------------------
    // Formulario
    // --------------------------------------------------------------------

    private _crearFormulario(): void {
        this.form = this._fb.group({
            id_asignacion: [null],
            id_asignacionevaluado: [1, Validators.required], // por simplicidad
            id_evaluador: [null, Validators.required],
            id_evaluacion: [null],
            id_status: [1, Validators.required],
            fecha_asignacion: [new Date()],
        });
    }

    abrirPanelNueva(): void {
        this.modoEdicion = false;
        this.form.reset({
            id_asignacion: null,
            id_asignacionevaluado: 1,
            id_evaluador: null,
            id_evaluacion: this.evaluaciones[0]?.id_evaluacion ?? null,
            id_status: this.statuses[0]?.id_status ?? 1,
            fecha_asignacion: new Date(),
        });
        this.panelAbierto = true;
    }

    editarAsignacion(row: AsignacionVista): void {
        this.modoEdicion = true;
        this.form.patchValue({
            id_asignacion: row.id_asignacion,
            id_asignacionevaluado: 1, // en un escenario real deberías mapearlo
            id_evaluador: row.evaluador.id_usuario,
            id_evaluacion: row.evaluacion?.id_evaluacion ?? null,
            id_status: row.estado.id_status,
            fecha_asignacion: new Date(row.fecha_asignacion),
        });
        this.panelAbierto = true;
    }

    cerrarPanel(): void {
        this.panelAbierto = false;
    }

    guardar(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const v = this.form.value;
        const payload: AsignacionPayload = {
            id_asignacion: v.id_asignacion ?? undefined,
            id_asignacionevaluado: v.id_asignacionevaluado,
            id_evaluador: v.id_evaluador,
            id_evaluacion: v.id_evaluacion,
            id_status: v.id_status,
        };

        this._contactsService.saveAsignacion(payload).subscribe(() => {
            this.panelAbierto = false;
        });
    }

    eliminar(row: AsignacionVista): void {
        if (
            !confirm(
                `¿Seguro que deseas eliminar la asignación de ${row.evaluado.nombre}?`
            )
        ) {
            return;
        }

        this._contactsService.deleteAsignacion(row.id_asignacion).subscribe();
    }

    // --------------------------------------------------------------------
    // Filtros
    // --------------------------------------------------------------------

    onFiltroTexto(valor: string): void {
        this.filtroTexto = valor.toLowerCase();
        this._aplicarFiltros();
    }

    onFiltroEvaluacion(valor: number | 'all'): void {
        this.filtroEvaluacion = valor;
        this._aplicarFiltros();
    }

    onFiltroEstado(valor: number | 'all'): void {
        this.filtroEstado = valor;
        this._aplicarFiltros();
    }

    private _aplicarFiltros(): void {
        const texto = this.filtroTexto;
        const evalFilter = this.filtroEvaluacion;
        const estFilter = this.filtroEstado;

        this.dataSource.filterPredicate = (
            row: AsignacionVista,
            _filter: string
        ): boolean => {
            const matchesTexto =
                !texto ||
                row.evaluado.nombre.toLowerCase().includes(texto) ||
                row.evaluador.nombre.toLowerCase().includes(texto) ||
                row.evaluacion?.nombre.toLowerCase().includes(texto) ||
                (row.rol_relacion ?? '').toLowerCase().includes(texto);

            const matchesEval =
                evalFilter === 'all' ||
                row.evaluacion?.id_evaluacion === evalFilter;

            const matchesEstado =
                estFilter === 'all' || row.estado.id_status === estFilter;

            return matchesTexto && matchesEval && matchesEstado;
        };

        this.dataSource.filter = Math.random().toString();
    }

    // Helpers de UI
    getEstadoChipColor(id_status: number): string {
        switch (id_status) {
            case 1:
                return 'bg-emerald-500 text-white';
            case 2:
                return 'bg-sky-500 text-white';
            case 3:
                return 'bg-amber-500 text-white';
            default:
                return 'bg-gray-400 text-white';
        }
    }

    trackById(_index: number, item: AsignacionVista): number {
        return item.id_asignacion;
    }
}
