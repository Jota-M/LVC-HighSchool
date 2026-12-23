// types/pdcTypes.ts

export interface PdcMomentos {
  practica: string;
  teoria: string;
  valoracion: string;
  produccion: string;
}

export interface PdcBloque {
  titulo: string;
  contenidos: string[];
  momentos: PdcMomentos;
  recursos: string;
  periodos: string;
}

export interface PdcCriterios {
  SER: string[];
  SABER: string[];
  HACER: string[];
}

export interface PdcAdaptacionSignificativa {
  contenido: string;
  necesidad: string;
  adaptacion: string;
  criterio: string;
}

export interface PdcContenido {
  objetivo_holistico_nivel?: string | null;
  objetivo_aprendizaje: string;
  bloques: PdcBloque[];
  criterios: PdcCriterios;
  adaptaciones_generales: string | null;
  adaptaciones_significativas: PdcAdaptacionSignificativa[] | null;
}

export type PdcEstado = 'BORRADOR' | 'FINALIZADO';
export type PdcAlcanceRegenerar = 'TODO' | 'CRITERIOS' | 'SEMANA';

export interface PdcResumen {
  id: number;
  docente_id: number;
  periodo_academico_id: number;
  grado_materia_id: number;
  nivel: string;
  numero: number;
  trimestre: number;
  fecha_inicio: string;
  fecha_fin: string;
  semanas: number;
  contenidos_input: string;
  estado: PdcEstado;
  version: number;
  puede_deshacer: boolean;
  creado_en: string;
  actualizado_en: string;
  grado_nombre: string;
  nivel_nombre: string;
  materia_nombre: string;
  periodo_nombre: string;
}

export interface PdcDetalle extends PdcResumen {
  prompt_adicional: string | null;
  con_adaptaciones_generales: boolean;
  con_adaptaciones_significativas: boolean;
  contenido: PdcContenido;
  schema_version: number;
  docente_nombres: string;
  docente_apellidos: string;
}

export interface PdcCuota {
  limite: number;
  usadas: number;
  restantes: number;
  reinicia_el: string;
}

export interface PdcOpcionDocente {
  grado_materia_id: number;
  periodo_academico_id: number;
  grado_id: number;
  grado_nombre: string;
  grado_orden: number;
  nivel_nombre: string;
  nivel_codigo: string;
  materia_id: number;
  materia_nombre: string;
  materia_codigo: string;
  periodo_nombre: string;
  periodo_activo: boolean;
}

export interface PdcEstudianteAdaptacion {
  estudiante: string;
  dificultad: string;
  nivel?: string;
}

export interface CrearPdcPayload {
  numero: number;
  trimestre: number;
  periodo_academico_id: number;
  grado_materia_id: number;
  fecha_inicio: string;
  fecha_fin: string;
  semanas: number;
  contenidos: string;
  prompt_adicional?: string | null;
  adaptaciones_generales: boolean;
  adaptaciones_significativas: boolean;
  estudiantes_adaptaciones?: PdcEstudianteAdaptacion[];
}
