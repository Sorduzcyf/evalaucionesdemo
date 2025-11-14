import {
    ChangeDetectionStrategy,
    Component,
    OnInit,
    ViewEncapsulation,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApexOptions, NgApexchartsModule } from 'ng-apexcharts';
import analyticsData from './analytics-data.json';

@Component({
    selector: 'analytics',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatButtonToggleModule,
        MatTooltipModule,
        NgApexchartsModule,
    ],
    templateUrl: './analytics.component.html',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnalyticsComponent implements OnInit {
    // 🔹 Datos generales
    data: any;
    resumen: any = {
        total_evaluaciones: 0,
        evaluadores_activos: 0,
        evaluados_activos: 0,
        total_competencias: 0,
    };

    // 🔹 Gráficos
    chartEvolucion: ApexOptions;
    chartCompetencias: ApexOptions;
    chartParticipacion: ApexOptions;
    chartPromediosArea: ApexOptions;

    /**
     * Carga de datos
     */
    ngOnInit(): void {
        this.data = analyticsData;

        // Totales para tarjetas superiores
        this.resumen = {
            total_evaluaciones: this.data.evaluaciones.length,
            evaluadores_activos: 120,
            evaluados_activos: 95,
            total_competencias: this.data.competencias.length,
        };

        this._prepareCharts();
    }

    // ---------------------------------------------------------------------------------
    // @ Private methods
    // ---------------------------------------------------------------------------------
    private _prepareCharts(): void {
        // 1️⃣ Evolución mensual de evaluaciones
        this.chartEvolucion = {
            chart: {
                type: 'area',
                height: 350,
                toolbar: { show: false },
                fontFamily: 'inherit',
            },
            colors: ['#2563eb'],
            dataLabels: { enabled: false },
            stroke: { curve: 'smooth', width: 3 },
            series: [
                {
                    name: 'Evaluaciones Completadas',
                    data: this.data.evaluaciones.map((e: any) => e.total),
                },
            ],
            xaxis: {
                categories: this.data.evaluaciones.map((e: any) => e.nombre),
                labels: { style: { colors: '#CBD5E1' } },
            },
            tooltip: { theme: 'dark' },
            fill: {
                gradient: {
                    shadeIntensity: 0.3,
                    opacityFrom: 0.7,
                    opacityTo: 0.2,
                },
            },
        };

        // 2️⃣ Competencias (barras)
        this.chartCompetencias = {
            chart: {
                type: 'bar',
                height: 300,
                toolbar: { show: false },
                fontFamily: 'inherit',
            },
            colors: ['#22c55e'],
            series: [
                {
                    name: 'Puntaje promedio',
                    data: this.data.competencias.map((c: any) => c.puntaje),
                },
            ],
            xaxis: {
                categories: this.data.competencias.map((c: any) => c.nombre),
                labels: { style: { colors: '#CBD5E1' } },
            },
            yaxis: {
                min: 50,
                max: 100,
                tickAmount: 5,
                labels: { style: { colors: '#CBD5E1' } },
            },
            plotOptions: {
                bar: { borderRadius: 5, columnWidth: '45%' },
            },
            tooltip: { theme: 'dark' },
        };

        // 3️⃣ Participación (doughnut)
        this.chartParticipacion = {
            chart: {
                type: 'donut',
                height: 280,
                sparkline: { enabled: true },
                fontFamily: 'inherit',
            },
            labels: this.data.participacion.map((p: any) => p.area),
            series: this.data.participacion.map((p: any) => p.porcentaje),
            colors: ['#3b82f6', '#8b5cf6', '#facc15', '#10b981', '#f87171', '#6366f1'],
            plotOptions: {
                pie: {
                    donut: { size: '70%' },
                },
            },
            tooltip: { theme: 'dark', y: { formatter: (val) => `${val}%` } },
        };

        // 4️⃣ Promedio por área (radar)
        this.chartPromediosArea = {
            chart: {
                type: 'radar',
                height: 350,
                fontFamily: 'inherit',
                toolbar: { show: false },
            },
            colors: ['#f59e0b'],
            series: [
                {
                    name: 'Promedio Global',
                    data: this.data.promedios_area.map((a: any) => a.promedio),
                },
            ],
            xaxis: {
                categories: this.data.promedios_area.map((a: any) => a.area),
                labels: { style: { colors: '#CBD5E1' } },
            },
            yaxis: {
                min: 60,
                max: 100,
                tickAmount: 4,
                labels: { style: { colors: '#CBD5E1' } },
            },
            tooltip: { theme: 'dark' },
        };
    }
}
