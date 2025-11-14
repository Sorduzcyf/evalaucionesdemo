/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { MaintenanceComponent } from './maintenance.component';
import { MaintenanceService } from './maintenance.service';

export default [
    {
        path: '',
        component: MaintenanceComponent,
        resolve: {
            cargos: () => inject(MaintenanceService).getCargos(),
            entidades: () => inject(MaintenanceService).getEntidades(),
        },
    },
] as Routes;
