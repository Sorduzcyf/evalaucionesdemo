/* eslint-disable */
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class AcademyService {
    // Servicio mínimo de compatibilidad.
    // Si en algún punto otra parte del template llama a AcademyService,
    // no se romperá la aplicación.

    getSomething(): Observable<boolean> {
        return of(true);
    }
}
