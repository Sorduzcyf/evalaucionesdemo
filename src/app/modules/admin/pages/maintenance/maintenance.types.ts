/* eslint-disable */

export interface Status {
    id_status: number;
    nombre: string;
    descripcion?: string | null;
}

export interface Entidad {
    id_entidad: number;
    nombre: string;
    NIT?: string | null;
    logo_url?: string | null;
    id_status: number;
}

export interface Cargo {
    id_cargo: number;
    nombre: string;
    id_status: number;
    created_at?: string | null;
    updated_at?: string | null;
}

/**
 * Vista de cargo en el frontend. Aquí puedes añadir campos calculados
 * o relaciones con otras tablas (por ejemplo, entidad).
 */
export interface CargoUI extends Cargo {
    entidadNombre?: string | null;
    id_entidad?: number | null;
    estadoTexto?: 'ACTIVO' | 'INACTIVO';
}

/** Métricas rápidas del módulo de cargos */
export interface CargosMetrics {
    totalCargos: number;
    cargosActivos: number;
    cargosInactivos: number;
}
