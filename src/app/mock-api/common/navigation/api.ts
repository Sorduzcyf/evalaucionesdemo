/* eslint-disable */
import { Injectable } from '@angular/core';
import { FuseNavigationItem } from '@fuse/components/navigation';
import { FuseMockApiService } from '@fuse/lib/mock-api';

import {
    compactNavigation,
    defaultNavigation,
    futuristicNavigation,
    horizontalNavigation,
} from 'app/mock-api/common/navigation/data';

import { cloneDeep } from 'lodash-es';

@Injectable({ providedIn: 'root' })
export class NavigationMockApi {

    // Navegación base importada desde data.ts
    private readonly _compactNavigation: FuseNavigationItem[] = compactNavigation;
    private readonly _defaultNavigation: FuseNavigationItem[] = defaultNavigation;
    private readonly _futuristicNavigation: FuseNavigationItem[] = futuristicNavigation;
    private readonly _horizontalNavigation: FuseNavigationItem[] = horizontalNavigation;

    constructor(private _fuseMockApiService: FuseMockApiService) {
        this.registerHandlers();
    }

    // ============================================================
    // Registro de servicios Mock API
    // ============================================================
    registerHandlers(): void {

        // ------------------------------------------------------------
        // Obtener la navegación completa
        // ------------------------------------------------------------
        this._fuseMockApiService.onGet('api/common/navigation').reply(() => {

            // Completar navegación compacta con defaultNavigation
            this._compactNavigation.forEach((compactItem) => {
                this._defaultNavigation.forEach((defaultItem) => {
                    if (compactItem.id === defaultItem.id) {
                        compactItem.children = cloneDeep(defaultItem.children);
                    }
                });
            });

            // Completar navegación futurista
            this._futuristicNavigation.forEach((futuristicItem) => {
                this._defaultNavigation.forEach((defaultItem) => {
                    if (futuristicItem.id === defaultItem.id) {
                        futuristicItem.children = cloneDeep(defaultItem.children);
                    }
                });
            });

            // Completar navegación horizontal
            this._horizontalNavigation.forEach((horizontalItem) => {
                this._defaultNavigation.forEach((defaultItem) => {
                    if (horizontalItem.id === defaultItem.id) {
                        horizontalItem.children = cloneDeep(defaultItem.children);
                    }
                });
            });

            // Respuesta final
            return [
                200,
                {
                    compact: cloneDeep(this._compactNavigation),
                    default: cloneDeep(this._defaultNavigation),
                    futuristic: cloneDeep(this._futuristicNavigation),
                    horizontal: cloneDeep(this._horizontalNavigation),
                },
            ];
        });
    }
}
