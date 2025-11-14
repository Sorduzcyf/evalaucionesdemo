/* eslint-disable */
import { Routes } from '@angular/router';

import { AcademyComponent } from './academy.component';
import { AcademyListComponent } from './list/list.component';
import { EvaluationDetailsComponent } from './details/details.component';

// Rutas del módulo Academy adaptado a Evaluaciones 360°
export default [
    {
        path: '',
        component: AcademyComponent,
        children: [
            // Lista de evaluaciones
            {
                path: '',
                pathMatch: 'full',
                component: AcademyListComponent,
            },
            // Constructor 360° (detalle)
            {
                path: ':id',
                component: EvaluationDetailsComponent,
            },
        ],
    },
] as Routes;
