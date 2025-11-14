/* eslint-disable */

export interface Rol {
    id_rol: number;
    nombre_rol: string;
    descripcion?: string | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

export interface Permiso {
    id_permiso: number;
    nombre: string;
    descripcion?: string | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

export interface RolPermiso {
    id_rol_permiso: number;
    id_rol: number;
    id_permiso: number;
    id_status: number;
}

export interface RolesPermisosMetrics {
    totalRoles: number;
    totalPermisos: number;
    rolesActivos: number;
    permisosActivos: number;
}
