/* eslint-disable */

/**
 * ENTIDAD → equivalente a empresa/cliente
 */
export interface InventoryBrand {
    id: number;
    nombre: string;
    descripcion?: string;
    activo: boolean;
}

/**
 * CATEGORÍA/DIMENSIÓN → eje de competencia
 */
export interface InventoryCategory {
    id: number;
    nombre: string;
    descripcion?: string;
    activo: boolean;
}

/**
 * TAG → etiqueta visual (Obligatoria, Directivo, etc.)
 */
export interface InventoryTag {
    id: number;
    nombre: string;
    color: string; // tailwind / hex / nombre
}

/**
 * VENDOR → área responsable (Talento Humano, Dirección, etc.)
 */
export interface InventoryVendor {
    id: number;
    nombre: string;
    contacto?: string;
    correo?: string;
}

/**
 * PRODUCT → aquí lo usamos como "COMPETENCIA"
 */
export interface InventoryProduct {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string;

    // Relaciones
    idBrand: number;      // Entidad
    idCategory: number;   // Dimensión / categoría
    idVendor: number;     // Área responsable

    // Metadatos de competencia
    nivel?: string;       // Estratégico / Táctico / Operativo
    peso?: number;        // Peso porcentual
    estado: 'ACTIVO' | 'INACTIVO';

    tags: number[];       // Ids de InventoryTag

    fechaCreacion?: string;
    fechaActualizacion?: string;
}
