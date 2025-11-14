import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { ProjectComponent } from 'app/modules/admin/dashboards/project/project.component';
import { ProjectService } from 'app/modules/admin/dashboards/project/project.service';

// Importación de los componentes standalone del CRUD
import { EvalCrudComponent } from './components/evaluaciones-crud/eval-crud.component';
import { UsuariosCrudComponent } from './components/usuarios-crud/usuarios-crud.component';
import { CompCrudComponent } from './components/competencias-crud/comp-crud.component';
import { AsignacionComponent } from './components/asignacion/asignacion.component';
import { ReportesComponent } from './components/reportes/reportes.component';

// 🔹 Nuevo componente para Preguntas
import { PregCrudComponent } from './components/preguntas-crud/preg-crud.component';

export default [
    {
        path: '',
        component: ProjectComponent,
        resolve: {
            data: () => inject(ProjectService).getData(),
        },
        children: [
            { path: 'evaluaciones', component: EvalCrudComponent },
            { path: 'usuarios', component: UsuariosCrudComponent },
            { path: 'competencias', component: CompCrudComponent },
            { path: 'asignaciones', component: AsignacionComponent },
            { path: 'reportes', component: ReportesComponent },
            { path: 'preguntas', component: PregCrudComponent },
            { path: '', redirectTo: 'evaluaciones', pathMatch: 'full' }
        ]
    },
] as Routes;
