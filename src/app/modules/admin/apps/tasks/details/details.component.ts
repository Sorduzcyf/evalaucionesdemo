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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';

import { Subject, switchMap, takeUntil } from 'rxjs';
import { TasksService } from '../tasks.service';
import { Task, TipoPregunta } from '../tasks.types';

@Component({
    selector: 'tasks-details',
    standalone: true,
    templateUrl: './details.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterLink,
        ReactiveFormsModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatCheckboxModule,
        MatCardModule,
    ],
})
export class DetailsComponent implements OnInit, OnDestroy {
    form!: FormGroup;
    isNew = true;
    private _unsubscribeAll = new Subject<void>();

    get opciones(): FormArray {
        return this.form.get('opciones') as FormArray;
    }

    constructor(
        private _fb: FormBuilder,
        private _route: ActivatedRoute,
        private _router: Router,
        private _tasksService: TasksService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this.form = this._fb.group({
            id_pregunta: [0],
            texto: ['', [Validators.required, Validators.maxLength(500)]],
            tipo: ['cerrada' as TipoPregunta, Validators.required],
            obligatoria: [true],
            banco: [true],
            opciones: this._fb.array([]),
        });

        this._route.paramMap
            .pipe(
                switchMap((params) => {
                    const id = Number(params.get('id'));
                    if (!id) {
                        this.isNew = true;
                        this._changeDetectorRef.markForCheck();
                        return [];
                    }
                    this.isNew = false;
                    return this._tasksService.getTaskById(id);
                }),
                takeUntil(this._unsubscribeAll)
            )
            .subscribe((task) => {
                if (!task) return;
                this._loadTask(task);
                this._changeDetectorRef.markForCheck();
            });
    }

    private _loadTask(task: Task): void {
        this.form.patchValue({
            id_pregunta: task.id_pregunta,
            texto: task.texto,
            tipo: task.tipo,
            obligatoria: task.obligatoria,
            banco: task.banco,
        });
        this.opciones.clear();
        (task.opciones || []).forEach((o) => {
            this.opciones.push(
                this._fb.group({
                    id_opcion: [o.id_opcion],
                    texto_opcion: [o.texto_opcion, Validators.required],
                    valor_numerico: [o.valor_numerico],
                })
            );
        });
    }

    addOption(): void {
        this.opciones.push(
            this._fb.group({
                id_opcion: [0],
                texto_opcion: ['', Validators.required],
                valor_numerico: [null],
            })
        );
    }

    removeOption(index: number): void {
        this.opciones.removeAt(index);
    }

    save(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        const value = this.form.getRawValue();

        const payload: Partial<Task> = {
            id_pregunta: value.id_pregunta,
            texto: value.texto,
            tipo: value.tipo,
            obligatoria: value.obligatoria,
            banco: value.banco,
            opciones: value.opciones,
        };

        const obs = this.isNew
            ? this._tasksService.createTask(payload)
            : this._tasksService.updateTask(value.id_pregunta, payload);

        obs.pipe(takeUntil(this._unsubscribeAll)).subscribe(() => {
            this._router.navigate(['../'], { relativeTo: this._route });
        });
    }

    cancelar(): void {
        this._router.navigate(['../'], { relativeTo: this._route });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }
}
