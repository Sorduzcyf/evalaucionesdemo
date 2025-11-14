/* eslint-disable */

export interface Status {
    id_status: number;
    nombre: string;
    descripcion?: string;
}

export type TipoPregunta = 'abierta' | 'cerrada' | 'mixta';

export interface OpcionRespuesta {
    id_opcion: number;
    id_pregunta: number;
    texto_opcion: string;
    valor_numerico: number | null;
    id_status: number;
    created_at?: string;
    updated_at?: string;
}

export interface Task /* Pregunta del banco */ {
    id_pregunta: number;
    id_entidad: number;
    texto: string;
    tipo: TipoPregunta;
    obligatoria: boolean;
    banco: boolean;
    id_status: number;
    created_at?: string;
    updated_at?: string;

    // Opciones asociadas (solo aplica si tipo = cerrada/mixta)
    opciones?: OpcionRespuesta[];
}

/**
 * Filtro simple para listar preguntas
 */
export interface TaskFilter {
    search?: string;
    tipo?: TipoPregunta | 'todos';
    obligatoria?: 'todas' | 'si' | 'no';
    estado?: 'todas' | 'activa' | 'inactiva';
}

/**
 * Respuesta paginada típica
 */
export interface PagedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
}
