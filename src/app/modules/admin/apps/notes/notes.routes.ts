/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { NotesComponent } from './notes.component';
import { NotesService } from './notes.service';
import { ListComponent } from './list/list.component';

export default [
    {
        path: '',
        component: NotesComponent,
        children: [
            {
                path: '',
                component: ListComponent,
                resolve: {
                    tipos: () =>
                        inject(NotesService).getTiposEvaluacion({
                            search: '',
                            status: 'TODOS',
                            page: 0,
                            size: 10,
                        }),
                },
            },
            // Aquí podrías añadir rutas de detalle / edición
        ],
    },
] as Routes;
