/* eslint-disable */
import {
    ChangeDetectionStrategy,
    ChangeDetectorRef,
    Component,
    OnDestroy,
    OnInit,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatBadgeModule } from '@angular/material/badge';

import {
    InventoryBrand,
    InventoryCategory,
    InventoryProduct,
    InventoryTag,
    InventoryVendor,
} from '../inventory.types';
import { InventoryService } from '../inventory.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
    selector: 'inventory-list',
    standalone: true,
    templateUrl: './inventory.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatChipsModule,
        MatTooltipModule,
        MatMenuModule,
        MatBadgeModule,
    ],
})
export class InventoryListComponent implements OnInit, OnDestroy {
    // Columnas de la tabla
    displayedColumns: string[] = [
        'codigo',
        'nombre',
        'categoria',
        'entidad',
        'nivel',
        'peso',
        'estado',
        'tags',
        'acciones',
    ];
    dataSource = new MatTableDataSource<InventoryProduct>([]);

    // Filtros
    searchTerm = '';
    selectedBrand: number | 'all' = 'all';
    selectedCategory: number | 'all' = 'all';
    selectedEstado: 'all' | 'ACTIVO' | 'INACTIVO' = 'all';

    // Catálogos
    brands: InventoryBrand[] = [];
    categories: InventoryCategory[] = [];
    tags: InventoryTag[] = [];
    vendors: InventoryVendor[] = [];

    // Refs Material
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

    private _unsubscribeAll = new Subject<void>();

    constructor(
        private _inventoryService: InventoryService,
        private _changeDetectorRef: ChangeDetectorRef
    ) {}

    // --------------------------------------------------------------------------------
    //  CICLO DE VIDA
    // --------------------------------------------------------------------------------

    ngOnInit(): void {
        // Las llamadas ya se disparan por los resolvers, pero nos suscribimos
        this._inventoryService.brands$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((brands) => {
                this.brands = brands;
                this._changeDetectorRef.markForCheck();
            });

        this._inventoryService.categories$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((categories) => {
                this.categories = categories;
                this._changeDetectorRef.markForCheck();
            });

        this._inventoryService.tags$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((tags) => {
                this.tags = tags;
                this._changeDetectorRef.markForCheck();
            });

        this._inventoryService.vendors$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((vendors) => {
                this.vendors = vendors;
                this._changeDetectorRef.markForCheck();
            });

        this._inventoryService.products$
            .pipe(takeUntil(this._unsubscribeAll))
            .subscribe((products) => {
                this.dataSource.data = products;

                if (this.paginator) {
                    this.dataSource.paginator = this.paginator;
                }
                if (this.sort) {
                    this.dataSource.sort = this.sort;
                }

                this.applyFilters();
                this._changeDetectorRef.markForCheck();
            });
    }

    ngOnDestroy(): void {
        this._unsubscribeAll.next();
        this._unsubscribeAll.complete();
    }

    // --------------------------------------------------------------------------------
    //  FILTROS
    // --------------------------------------------------------------------------------

    onSearch(term: string): void {
        this.searchTerm = term.toLowerCase();
        this.applyFilters();
    }

    onBrandChange(value: number | 'all'): void {
        this.selectedBrand = value;
        this.applyFilters();
    }

    onCategoryChange(value: number | 'all'): void {
        this.selectedCategory = value;
        this.applyFilters();
    }

    onEstadoChange(value: 'all' | 'ACTIVO' | 'INACTIVO'): void {
        this.selectedEstado = value;
        this.applyFilters();
    }

    applyFilters(): void {
        const term = this.searchTerm;
        const brand = this.selectedBrand;
        const category = this.selectedCategory;
        const estado = this.selectedEstado;

        this.dataSource.filterPredicate = (
            item: InventoryProduct,
            _filter: string
        ) => {
            const matchesSearch =
                !term ||
                item.nombre.toLowerCase().includes(term) ||
                item.codigo.toLowerCase().includes(term) ||
                item.descripcion.toLowerCase().includes(term);

            const matchesBrand =
                brand === 'all' || item.idBrand === Number(brand);

            const matchesCategory =
                category === 'all' || item.idCategory === Number(category);

            const matchesEstado =
                estado === 'all' || item.estado === estado;

            return (
                matchesSearch &&
                matchesBrand &&
                matchesCategory &&
                matchesEstado
            );
        };

        // MatTable usa este cambio para evaluar el filterPredicate
        this.dataSource.filter = Math.random().toString();
    }

    // --------------------------------------------------------------------------------
    //  HELPERS DE NOMBRE
    // --------------------------------------------------------------------------------

    getBrandName(id: number): string {
        return this.brands.find((b) => b.id === id)?.nombre ?? '-';
    }

    getCategoryName(id: number): string {
        return this.categories.find((c) => c.id === id)?.nombre ?? '-';
    }

    getEstadoChipColor(estado: 'ACTIVO' | 'INACTIVO'): string {
        return estado === 'ACTIVO'
            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500 dark:text-emerald-50'
            : 'bg-red-100 text-red-700 dark:bg-red-500 dark:text-red-50';
    }

    getTagById(id: number): InventoryTag | undefined {
        return this.tags.find((t) => t.id === id);
    }

    // --------------------------------------------------------------------------------
    //  ACCIONES (luego conectas a DataSnap usando InventoryService)
    // --------------------------------------------------------------------------------

    crearCompetencia(): void {
        console.log('TODO: abrir modal para crear competencia');
        // Aquí puedes abrir un dialog / route a un formulario.
    }

    editarCompetencia(row: InventoryProduct): void {
        console.log('TODO: editar competencia', row);
    }

    eliminarCompetencia(row: InventoryProduct): void {
        if (!confirm(`¿Eliminar la competencia "${row.nombre}"?`)) {
            return;
        }

        this._inventoryService.deleteCompetencia(row.id).subscribe(() => {
            console.log('Competencia eliminada');
        });
    }

    trackById(index: number, item: InventoryProduct): number {
        return item.id ?? index;
    }
}
