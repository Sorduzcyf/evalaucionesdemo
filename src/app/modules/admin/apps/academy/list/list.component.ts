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
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';

import { Subject, takeUntil } from 'rxjs';

import {
    EvaluationSummary,
    EvaluationEstado,
} from '../academy-builder.types';
import { EvaluationBuilderService } from '../academy-builder.service';

@Component({
    selector: 'academy-list',
    standalone: true,
    templateUrl: './list.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterLink,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatChipsModule,
    ],
})
export class AcademyListComponent implements OnInit, OnDestroy {
    evaluations: EvaluationSummary[] = [];
    estados = EvaluationEstado;

    private _unsubscribeAll: Subject<any> = new Subject<any>();

    constructor(
        private _builderService: EvaluationBuilderService,
        private _cdr: ChangeDetectorRef
    ) {}

    ngOnInit(): void {
        this._builderService
            .getEvaluations()
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((list) => {
                this.evaluations = list;
                this._cdr.markForCheck();
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next(null);
        this._unsubscribeAll.complete();
    }

    getChipColor(estado: EvaluationEstado): 'primary' | 'accent' | 'warn' {
        switch (estado) {
            case EvaluationEstado.Borrador:
                return 'accent';
            case EvaluationEstado.Activa:
                return 'primary';
            case EvaluationEstado.Cerrada:
                return 'warn';
            default:
                return 'accent';
        }
    }
}
