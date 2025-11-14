/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { FinanceComponent } from 'app/modules/admin/dashboards/finance/finance.component';
import { FinanceService } from 'app/modules/admin/dashboards/finance/finance.service';

export default [
    {
        path: '',
        component: FinanceComponent,
        // Resolver simple para precargar usuarios
        resolve: {
            usuarios: () => inject(FinanceService).getUsuarios(),
        },
    },
] as Routes;
