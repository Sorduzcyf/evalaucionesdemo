/* eslint-disable */

export interface TipoEvaluacion {
    id_tipoevaluacion: number;
    nombre: string;
    descripcion?: string | null;
    id_status: number;
    status_nombre?: string;
    created_at?: string;
    updated_at?: string;
}

/**
 * Filtro básico para la grilla de Tipos de Evaluación
 */
export interface TipoEvaluacionFilter {
    search?: string;
    status?: 'TODOS' | 'ACTIVO' | 'INACTIVO';
    page: number;
    size: number;
}

/**
 * Respuesta paginada genérica
 */
export interface PagedResponse<T> {
    items: T[];
    total: number;
}
