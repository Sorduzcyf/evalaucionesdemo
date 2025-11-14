/* eslint-disable */
import { FuseNavigationItem } from '@fuse/components/navigation';

export const defaultNavigation: FuseNavigationItem[] = [

    // =====================================================
    // 1. DASHBOARD PRINCIPAL – FUNCIONAL Y EXISTENTE
    // =====================================================
    {
        id: 'dashboards',
        title: 'Inicio',
        subtitle: 'Resumen general del sistema',
        type: 'group',
        icon: 'heroicons_outline:home',
        children: [
            {
                id: 'dashboards.project',
                title: 'Panel General',
                type: 'basic',
                icon: 'heroicons_outline:clipboard-document-check',
                link: '/dashboards/project', // Panel General
            },
            {
                id: 'dashboards.analytics',
                title: 'Indicadores',
                type: 'basic',
                icon: 'heroicons_outline:chart-pie',
                link: '/dashboards/analytics', // Indicadores
            },
            {
                id: 'admin.usuarios',
                title: 'Perfil',
                type: 'basic',
                icon: 'heroicons_outline:user-circle',
                link: '/pages/perfil', // Perfil
            },
        ],
    },

    // =======================
    // 2. PARAMETRIZACIÓN
    // =======================
    {
        id: 'parametrizacion',
        title: 'Parametrización',
        subtitle: 'Competencias, preguntas y tipos',
        type: 'group',
        icon: 'heroicons_outline:adjustments-horizontal',

        children: [
            {
                id: 'params.competencias',
                title: 'Competencias',
                type: 'basic',
                icon: 'heroicons_outline:academic-cap',
                link: '/apps/ecommerce/inventory', // Competencias
            },
            {
                id: 'params.banco',
                title: 'Banco de Competencias',
                type: 'basic',
                icon: 'heroicons_outline:view-columns',
                link: '/dashboards/bancocompetencias', // Banco de Competencias
            },
            {
                id: 'params.preguntas',
                title: 'Preguntas',
                type: 'basic',
                icon: 'heroicons_outline:check-circle',
                link: '/apps/tasks', // Preguntas
            },
            {
                id: 'params.tipos',
                title: 'Tipos de Evaluación',
                type: 'basic',
                icon: 'heroicons_outline:clipboard-document-list',
                link: '/apps/notes', // Tipos de Evaluación
            }
        ],
    },

    // ======================
    // 3. VALORACIÓN DE COMPETENCIAS 360°
    // ======================
    {
        id: 'valoracion360',
        title: 'Valoración 360°',
        subtitle: 'Evaluaciones y asignaciones',
        type: 'group',
        icon: 'heroicons_outline:clipboard-document-check',

        children: [
        {
            id: '360.evaluaciones',
            title: 'Evaluaciones',
            type: 'basic',
            icon: 'heroicons_outline:clipboard',
            link:  '/apps/academy', // EVALUACIONES

        },
        {
            id: '360.asignaciones',
            title: 'Asignaciones',
            type: 'basic',
            icon: 'heroicons_outline:user-group',
            link: '/apps/contacts', // ASIGNACIONES

        },
        {
            id: '360.reportes',
            title: 'Reportes 360°',
            type: 'basic',
            icon: 'heroicons_outline:chart-bar',
            link: '/dashboards/analytics', // REPORTES 360

        },

        ],
    },

    // =====================
    // 4. ADMINISTRACIÓN
    // =====================
    {
        id: 'administracion',
        title: 'Administración',
        subtitle: 'Usuarios, roles y cargos',
        type: 'group',
        icon: 'heroicons_outline:user-group',

        children: [
            {
                id: 'admin.usuarios',
                title: 'Usuarios',
                type: 'basic',
                icon: 'heroicons_outline:user-circle',
                link: '/dashboards/finance', // USUARIOS
            },
            {
                id: 'admin.roles',
                title: 'Roles y Permisos',
                type: 'basic',
                icon: 'heroicons_outline:lock-closed',
                link: '/pages/activities', // ROLES Y PERMISOS
            },
            {
                id: 'admin.cargos',
                title: 'Cargos de la Entidad',
                type: 'basic',
                icon: 'heroicons_outline:briefcase',
                link: '/pages/maintenance', // CARGOS DE LA ENTIDAD
            },
        ],
    },
];

// =====================================================
// NAVEGACIONES SECUNDARIAS (REQUERIDO POR FUSE)
// =====================================================
export const compactNavigation: FuseNavigationItem[] = [
    {
        id: 'dashboards',
        title: 'Inicio',
        tooltip: 'Inicio',
        type: 'aside',
        icon: 'heroicons_outline:home',
        children: [],
    },
    {
        id: 'valoracion360',
        title: '360°',
        tooltip: 'Valoración 360°',
        type: 'aside',
        icon: 'heroicons_outline:clipboard-document-check',
        children: [],
    },
    {
        id: 'reportes',
        title: 'Reportes',
        tooltip: 'Reportes',
        type: 'aside',
        icon: 'heroicons_outline:chart-pie',
        children: [],
    },
];

export const futuristicNavigation: FuseNavigationItem[] = [
    { id: 'dashboards', title: 'INICIO', type: 'group', children: [] },
    { id: 'valoracion360', title: '360°', type: 'group', children: [] },
    { id: 'reportes', title: 'REPORTES', type: 'group', children: [] },
];

export const horizontalNavigation: FuseNavigationItem[] = [
    {
        id: 'dashboards',
        title: 'Inicio',
        type: 'group',
        icon: 'heroicons_outline:home',
        children: [],
    },
    {
        id: 'valoracion360',
        title: 'Valoración 360°',
        type: 'group',
        icon: 'heroicons_outline:clipboard-document-check',
        children: [],
    },
    {
        id: 'reportes',
        title: 'Reportes',
        type: 'group',
        icon: 'heroicons_outline:chart-pie',
        children: [],
    },
];
