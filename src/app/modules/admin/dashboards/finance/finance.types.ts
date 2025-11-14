/* eslint-disable */

export interface Status {
    id_status: number;
    nombre: string;
    descripcion?: string | null;
    created_at?: string;
    updated_at?: string;
}

export interface Entidad {
    id_entidad: number;
    nombre: string;
    NIT?: string | null;
    logo_url?: string | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

export interface Usuario {
    id_usuario: number;
    nombre: string;
    correo: string;
    contrasena_hash?: string;
    activo: 0 | 1;
    fecha_creacion?: string;
    ultimo_login?: string | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

/**
 * Relación Usuario – Entidad (tabla UsuarioEntidad)
 * Por ahora solo la usamos para enriquecer el listado.
 */
export interface UsuarioEntidad {
    id_usuario_entidad: number;
    id_usuario: number;
    id_entidad: number;
    id_cargo?: number | null;
    id_rol?: number | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

/**
 * Modelo de usuario listo para mostrar en la UI
 * (mezcla Usuario + Entidad + Status).
 */
export interface UsuarioUI extends Usuario {
    entidadNombre?: string;
    statusNombre?: string;
    estadoTexto?: 'ACTIVO' | 'INACTIVO';
}

/**
 * Métricas rápidas para las tarjetas superiores.
 */
export interface UsuariosMetrics {
    totalUsuarios: number;
    usuariosActivos: number;
    usuariosInactivos: number;
}
