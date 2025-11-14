/* eslint-disable */

// Estados posibles de una evaluación
export enum EvaluationEstado {
    Borrador = 'BORRADOR',
    Activa = 'ACTIVA',
    Cerrada = 'CERRADA',
}

// Vista de lista
export interface EvaluationSummary {
    id: number;
    nombre: string;
    entidad: string;
    tipoEvaluacion: string;
    fechaInicio: string;
    fechaCierre: string;
    estado: EvaluationEstado;
    estadoTexto: string;
    totalEvaluados: number;
    totalEvaluadores: number;
}

// Sección/paso del constructor
export interface EvaluationSection {
    order: number;
    title: string;
    subtitle: string;
    content: string;
}

// Modelo completo de evaluación (detalle)
export interface EvaluationModel {
    id: number;
    title: string;
    description: string;
    entidad?: string;
    fechaInicio?: string;
    fechaCierre?: string;
    anonima?: boolean;
    totalSteps: number;
    progress: {
        currentStep: number;
    };
    sections: EvaluationSection[];
}

// Competencias (mock)
export interface CompetenciaItem {
    id: number;
    nombre: string;
}

// Preguntas agrupadas por sección
export interface PreguntaItem {
    id: number;
    texto: string;
}

export interface PreguntasPorSeccion {
    id: number;
    titulo: string;
    preguntas: PreguntaItem[];
}

// Asignación demo
export interface AsignacionDemoItem {
    evaluado: string;
    rol: string;
    cantidad: number;
}
