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
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

import { Subject, takeUntil } from 'rxjs';
import { Task, TaskFilter } from '../tasks.types';
import { TasksService } from '../tasks.service';

@Component({
    selector: 'tasks-list',
    standalone: true,
    templateUrl: './list.component.html',
    styleUrls: ['./list.component.scss'],
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterLink,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatChipsModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatTooltipModule,
        MatSlideToggleModule,
    ],
})
export class ListComponent implements OnInit, OnDestroy {
    displayedColumns: string[] = [
        'id',
        'texto',
        'tipo',
        'obligatoria',
        'banco',
        'estado',
        'acciones',
    ];
    dataSource = new MatTableDataSource<Task>([]);

    filter: TaskFilter = {
        search: '',
        tipo: 'todos',
        obligatoria: 'todas',
        estado: 'todas',
    };

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _tasksService: TasksService,
        private _changeDetectorRef: ChangeDetectorRef,
        private _router: Router
    ) {}

    ngOnInit(): void {
        this._loadData();

        this._tasksService.tasks$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((tasks) => {
                this.dataSource.data = tasks;
                if (this.paginator) {
                    this.dataSource.paginator = this.paginator;
                }
                if (this.sort) {
                    this.dataSource.sort = this.sort;
                }
                this._applyFilterPredicate();
                this._changeDetectorRef.markForCheck();
            });
    }

    private _loadData(): void {
        this._tasksService
            .getTasks(this.filter)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe();
    }

    private _applyFilterPredicate(): void {
        const f = { ...this.filter };
        this.dataSource.filterPredicate = (item: Task) => {
            const term = (f.search || '').toLowerCase();

            const matchesText =
                !term ||
                item.texto.toLowerCase().includes(term) ||
                item.id_pregunta.toString().includes(term);

            const matchesTipo =
                !f.tipo || f.tipo === 'todos' || item.tipo === f.tipo;

            const matchesObl =
                !f.obligatoria ||
                f.obligatoria === 'todas' ||
                item.obligatoria === (f.obligatoria === 'si');

            const matchesEstado =
                !f.estado ||
                f.estado === 'todas' ||
                (f.estado === 'activa'
                    ? item.id_status === 1
                    : item.id_status !== 1);

            return matchesText && matchesTipo && matchesObl && matchesEstado;
        };

        this.dataSource.filter = Math.random().toString();
    }

    onSearchChange(value: string): void {
        this.filter.search = value;
        this._applyFilterPredicate();
    }

    onTipoChange(value: any): void {
        this.filter.tipo = value;
        this._applyFilterPredicate();
    }

    onObligatoriaChange(value: any): void {
        this.filter.obligatoria = value;
        this._applyFilterPredicate();
    }

    onEstadoChange(value: any): void {
        this.filter.estado = value;
        this._applyFilterPredicate();
    }

    crearPregunta(): void {
        this._router.navigate(['./tasks', 'new']);
    }

    editarPregunta(row: Task): void {
        this._router.navigate(['./tasks', row.id_pregunta]);
    }

    eliminarPregunta(row: Task): void {
        if (!confirm('¿Eliminar esta pregunta del banco?')) {
            return;
        }

        this._tasksService
            .deleteTask(row.id_pregunta)
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((isDeleted) => {
                if (!isDeleted) {
                    return;
                }
                this._loadData();
            });
    }

    trackById(_index: number, item: Task): number {
        return item.id_pregunta;
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }
}
