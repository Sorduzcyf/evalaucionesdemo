/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { ContactsComponent } from 'app/modules/admin/apps/contacts/contacts.component';
import { ContactsService } from 'app/modules/admin/apps/contacts/contacts.service';

export default [
    {
        path: '',
        component: ContactsComponent,
        resolve: {
            asignaciones: () => inject(ContactsService).getAsignaciones(),
            usuarios: () => inject(ContactsService).getUsuarios(),
            evaluaciones: () => inject(ContactsService).getEvaluaciones(),
            statuses: () => inject(ContactsService).getStatuses(),
        },
    },
] as Routes;
