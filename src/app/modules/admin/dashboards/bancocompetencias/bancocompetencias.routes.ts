/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { CryptoComponent } from 'app/modules/admin/dashboards/bancocompetencias/bancocompetencias.component';
import { CryptoService } from 'app/modules/admin/dashboards/bancocompetencias/bancocompetencias.service';

export default [
    {
        path: '',
        component: CryptoComponent,
        resolve: {

            competencias: () => inject(CryptoService).loadBank(),
        },
    },
] as Routes;
