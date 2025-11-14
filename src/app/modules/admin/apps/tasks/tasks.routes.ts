/* eslint-disable */
import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { TasksComponent } from './tasks.component';
import { ListComponent } from './list/list.component';
import { DetailsComponent } from './details/details.component';
import { TasksService } from './tasks.service';

export default [
    {
        path: '',
        component: TasksComponent,
        children: [
            {
                path: '',
                component: ListComponent,
                resolve: {
                    tasks: () => inject(TasksService).getTasks(),
                },
            },
            {
                path: 'new',
                component: DetailsComponent,
            },
            {
                path: ':id',
                component: DetailsComponent,
            },
        ],
    },
] as Routes;
