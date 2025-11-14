/* eslint-disable */

export interface Status {
    id_status: number;
    nombre: string;
    descripcion?: string;
}

export interface UsuarioBasic {
    id_usuario: number;
    nombre: string;
    correo: string;
}

export interface EvaluacionBasic {
    id_evaluacion: number;
    nombre: string;
    descripcion?: string;
}

export interface AsignacionEvaluado {
    id_asignacionevaluado: number;
    id_evaluado: number;
    id_status: number;
    created_at: string;
    updated_at: string;
}

export interface AsignacionEvaluacion {
    id_asignacion: number;
    id_asignacionevaluado: number;
    id_evaluador: number;
    fecha_asignacion: string;
    id_status: number;
    created_at: string;
    updated_at: string;
}

/**
 * Vista combinada para la tabla
 */
export interface AsignacionVista {
    id_asignacion: number;
    evaluado: UsuarioBasic;
    evaluador: UsuarioBasic;
    evaluacion?: EvaluacionBasic | null;
    rol_relacion?: string;
    fecha_asignacion: string;
    estado: Status;
}

/**
 * Payload para crear / actualizar desde Angular
 */
export interface AsignacionPayload {
    id_asignacion?: number;
    id_asignacionevaluado: number;
    id_evaluador: number;
    id_evaluacion?: number | null;
    id_status: number;
}
