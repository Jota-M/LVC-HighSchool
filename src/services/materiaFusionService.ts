// services/materiaFusionService.ts
import api from '@/lib/api';

export interface MateriaGradoFusion {
  grado_materia_id: number;
  materia_id: number;
  materia_codigo: string;
  materia_nombre: string;
  materia_color: string | null;
  campo_titulo: string;
  campo_orden: number;
  es_oficial_sie: boolean;
  nombre_oficial: string | null;
  orden_oficial: number;
  es_componente_externo: boolean;
}

export interface FusionComponente {
  id?: number;
  origen_gm_id: number;
  origen_materia_id?: number;
  origen_codigo?: string;
  origen_nombre?: string;
  porcentaje: number;
}

export interface FusionRegla {
  destino_gm_id: number;
  destino_materia_id: number;
  destino_codigo: string;
  destino_nombre: string;
  componentes: FusionComponente[];
  suma_porcentaje: number;
}

export interface FusionPorGradoResponse {
  periodo: { id: number; nombre: string; codigo?: string; activo: boolean };
  grado: {
    id: number;
    nombre: string;
    codigo?: string;
    orden: number;
    nivel_id: number;
    nivel_codigo?: string;
    nivel_nombre: string;
    nivel_tipo: 'inicial' | 'primaria' | 'secundaria';
  };
  materiasGrado: MateriaGradoFusion[];
  fusiones: FusionRegla[];
}

export interface GuardarReglaFusionDTO {
  periodo_academico_id: number;
  grado_id: number;
  grado_materia_destino_id: number;
  componentes: Array<{ grado_materia_origen_id: number; porcentaje: number }>;
  aplicar_a_nivel?: boolean;
}

export interface EliminarReglaFusionDTO {
  periodo_academico_id: number;
  grado_id: number;
  grado_materia_destino_id: number;
  aplicar_a_nivel?: boolean;
}

export const getFusionesPorGrado = async (
  gradoId: number,
  periodoAcademicoId?: number
): Promise<FusionPorGradoResponse> => {
  const params: Record<string, string> = { grado_id: String(gradoId) };
  if (periodoAcademicoId) params.periodo_academico_id = String(periodoAcademicoId);
  const { data } = await api.get('/materia-fusion', { params });
  return data.data;
};

export const guardarReglaFusion = async (payload: GuardarReglaFusionDTO) => {
  const { data } = await api.put('/materia-fusion/regla', payload);
  return data;
};

export const eliminarReglaFusion = async (payload: EliminarReglaFusionDTO) => {
  const { data } = await api.delete('/materia-fusion/regla', { data: payload });
  return data;
};

export default {
  getFusionesPorGrado,
  guardarReglaFusion,
  eliminarReglaFusion,
};
