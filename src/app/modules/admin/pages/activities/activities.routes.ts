/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { ActivitiesComponent } from './activities.component';
import { ActivitiesService } from './activities.service';

export default [
    {
        path: '',
        component: ActivitiesComponent,
        resolve: {
            roles: () => inject(ActivitiesService).getRoles(),
            permisos: () => inject(ActivitiesService).getPermisos(),
            rolesPermisos: () => inject(ActivitiesService).getRolesPermisos(),
        },
    },
] as Routes;

