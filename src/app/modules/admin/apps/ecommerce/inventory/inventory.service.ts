/* eslint-disable */
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import {
    InventoryBrand,
    InventoryCategory,
    InventoryProduct,
    InventoryTag,
    InventoryVendor,
} from './inventory.types';

@Injectable({
    providedIn: 'root',
})
export class InventoryService {
    /**
     * poner la URL de DataSnap
     *    Ejemplo:
     *    http://localhost:8080/datasnap/rest/evaluaciones360
     */
    private _apiBaseUrl = 'http://localhost:8080/datasnap/rest/evaluaciones360';

    // --------------------------------------------------------------------------------
    //  STATE EN MEMORIA
    // --------------------------------------------------------------------------------
    private _brands = new BehaviorSubject<InventoryBrand[]>([]);
    private _categories = new BehaviorSubject<InventoryCategory[]>([]);
    private _products = new BehaviorSubject<InventoryProduct[]>([]);
    private _tags = new BehaviorSubject<InventoryTag[]>([]);
    private _vendors = new BehaviorSubject<InventoryVendor[]>([]);

    // Observables públicos
    brands$ = this._brands.asObservable();
    categories$ = this._categories.asObservable();
    products$ = this._products.asObservable();
    tags$ = this._tags.asObservable();
    vendors$ = this._vendors.asObservable();

    constructor(private _httpClient: HttpClient) {}

    // --------------------------------------------------------------------------------
    //  MOCKS PARA DESARROLLO (quedan listos para cambiar a DataSnap)
    // --------------------------------------------------------------------------------

    private _mockBrands: InventoryBrand[] = [
        { id: 1, nombre: 'Fondo de Empleados XYZ', descripcion: 'Entidad principal', activo: true },
        { id: 2, nombre: 'Cooperativa ABC', descripcion: 'Entidad aliada', activo: true },
    ];

    private _mockCategories: InventoryCategory[] = [
        { id: 1, nombre: 'Liderazgo', descripcion: 'Competencias de liderazgo', activo: true },
        { id: 2, nombre: 'Trabajo en equipo', descripcion: 'Colaboración y comunicación', activo: true },
        { id: 3, nombre: 'Servicio al Cliente', descripcion: 'Orientación al usuario', activo: true },
    ];

    private _mockTags: InventoryTag[] = [
        { id: 1, nombre: 'Obligatoria', color: 'red' },
        { id: 2, nombre: 'Directivo', color: 'emerald' },
        { id: 3, nombre: 'Operativo', color: 'sky' },
    ];

    private _mockVendors: InventoryVendor[] = [
        { id: 1, nombre: 'Talento Humano', contacto: 'Coordinador TH', correo: 'th@entidad.com' },
        { id: 2, nombre: 'Gestión Humana', contacto: 'Líder GH', correo: 'gh@entidad.com' },
    ];

    private _mockProducts: InventoryProduct[] = [
        {
            id: 1,
            codigo: 'COMP-001',
            nombre: 'Liderazgo Estratégico',
            descripcion: 'Define la visión, comunica objetivos y alinea al equipo.',
            idBrand: 1,
            idCategory: 1,
            idVendor: 1,
            nivel: 'Estratégico',
            peso: 25,
            estado: 'ACTIVO',
            tags: [1, 2],
            fechaCreacion: '2025-01-15',
        },
        {
            id: 2,
            codigo: 'COMP-002',
            nombre: 'Trabajo Colaborativo',
            descripcion: 'Promueve la cooperación y el logro de metas comunes.',
            idBrand: 1,
            idCategory: 2,
            idVendor: 2,
            nivel: 'Táctico',
            peso: 20,
            estado: 'ACTIVO',
            tags: [1, 3],
            fechaCreacion: '2025-02-01',
        },
        {
            id: 3,
            codigo: 'COMP-003',
            nombre: 'Orientación al Servicio',
            descripcion: 'Garantiza una experiencia positiva para los asociados.',
            idBrand: 2,
            idCategory: 3,
            idVendor: 1,
            nivel: 'Operativo',
            peso: 15,
            estado: 'INACTIVO',
            tags: [3],
            fechaCreacion: '2025-02-20',
        },
    ];

    // --------------------------------------------------------------------------------
    //  MÉTODOS QUE USAN LOS RESOLVERS (y el componente)
    //  AHORA: mocks → LUEGO: reemplazas por llamadas HttpClient a DataSnap
    // --------------------------------------------------------------------------------

    getBrands(): Observable<InventoryBrand[]> {
        // Ejemplo futuro con DataSnap:
        // return this._httpClient
        //     .get<InventoryBrand[]>(`${this._apiBaseUrl}/brands`)
        //     .pipe(tap((brands) => this._brands.next(brands)));

        return of(this._mockBrands).pipe(
            tap((brands) => this._brands.next(brands))
        );
    }

    getCategories(): Observable<InventoryCategory[]> {
        // return this._httpClient
        //     .get<InventoryCategory[]>(`${this._apiBaseUrl}/categories`)
        //     .pipe(tap((categories) => this._categories.next(categories)));

        return of(this._mockCategories).pipe(
            tap((categories) => this._categories.next(categories))
        );
    }

    getTags(): Observable<InventoryTag[]> {
        // return this._httpClient
        //     .get<InventoryTag[]>(`${this._apiBaseUrl}/tags`)
        //     .pipe(tap((tags) => this._tags.next(tags)));

        return of(this._mockTags).pipe(
            tap((tags) => this._tags.next(tags))
        );
    }

    getVendors(): Observable<InventoryVendor[]> {
        // return this._httpClient
        //     .get<InventoryVendor[]>(`${this._apiBaseUrl}/vendors`)
        //     .pipe(tap((vendors) => this._vendors.next(vendors)));

        return of(this._mockVendors).pipe(
            tap((vendors) => this._vendors.next(vendors))
        );
    }

    getProducts(): Observable<InventoryProduct[]> {
        // return this._httpClient
        //     .get<InventoryProduct[]>(`${this._apiBaseUrl}/competencias`)
        //     .pipe(tap((products) => this._products.next(products)));

        return of(this._mockProducts).pipe(
            tap((products) => this._products.next(products))
        );
    }

    // --------------------------------------------------------------------------------
    //  CRUD DE COMPETENCIAS – preparados para conectar con Delphi
    // --------------------------------------------------------------------------------

    createCompetencia(payload: Partial<InventoryProduct>): Observable<InventoryProduct> {
        // Ejemplo futuro:
        // return this._httpClient
        //     .post<InventoryProduct>(`${this._apiBaseUrl}/competencias`, payload)
        //     .pipe(tap((created) => this._products.next([...this._products.value, created])));

        const newId = Math.max(...this._mockProducts.map((p) => p.id), 0) + 1;
        const created: InventoryProduct = {
            id: newId,
            codigo: payload.codigo ?? `COMP-${String(newId).padStart(3, '0')}`,
            nombre: payload.nombre ?? 'Nueva competencia',
            descripcion: payload.descripcion ?? '',
            idBrand: payload.idBrand ?? 1,
            idCategory: payload.idCategory ?? 1,
            idVendor: payload.idVendor ?? 1,
            nivel: payload.nivel ?? 'Operativo',
            peso: payload.peso ?? 10,
            estado: payload.estado ?? 'ACTIVO',
            tags: payload.tags ?? [],
            fechaCreacion: new Date().toISOString().substring(0, 10),
        };

        this._mockProducts.push(created);
        this._products.next([...this._mockProducts]);
        return of(created);
    }

    updateCompetencia(id: number, payload: Partial<InventoryProduct>): Observable<InventoryProduct> {
        // Ejemplo futuro con DataSnap:
        // return this._httpClient
        //   .put<InventoryProduct>(`${this._apiBaseUrl}/competencias/${id}`, payload)
        //   .pipe(tap((updated) => { ... }));

        const index = this._mockProducts.findIndex((p) => p.id === id);
        if (index === -1) {
            throw new Error('Competencia no encontrada');
        }

        const updated: InventoryProduct = {
            ...this._mockProducts[index],
            ...payload,
            fechaActualizacion: new Date().toISOString().substring(0, 10),
        };

        this._mockProducts[index] = updated;
        this._products.next([...this._mockProducts]);
        return of(updated);
    }

    deleteCompetencia(id: number): Observable<boolean> {
        // Futuro:
        // return this._httpClient
        //   .delete<void>(`${this._apiBaseUrl}/competencias/${id}`)
        //   .pipe(tap(() => { ... }));

        this._mockProducts = this._mockProducts.filter((p) => p.id !== id);
        this._products.next([...this._mockProducts]);
        return of(true);
    }

    // Helper
    getProductById(id: number): Observable<InventoryProduct | undefined> {
        const product = this._products.value.find((p) => p.id === id);
        return of(product);
    }
}
