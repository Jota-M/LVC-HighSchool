// services/pdcService.ts
import api from '@/lib/api';
import type {
  CrearPdcPayload,
  PdcAlcanceRegenerar,
  PdcContenido,
  PdcCuota,
  PdcDetalle,
  PdcEstado,
  PdcOpcionDocente,
  PdcResumen,
} from '@/types/pdcTypes';

const BASE = '/api/docente/pdc';

export const pdcService = {
  async obtenerCuota(): Promise<PdcCuota> {
    const { data } = await api.get<{ success: boolean; data: PdcCuota }>(`${BASE}/cuota`);
    return data.data;
  },

  async obtenerOpciones(): Promise<PdcOpcionDocente[]> {
    const { data } = await api.get<{ success: boolean; data: { opciones: PdcOpcionDocente[] } }>(
      `${BASE}/opciones`
    );
    return data.data.opciones;
  },

  async siguienteNumero(params: {
    periodo_academico_id: number;
    grado_materia_id: number;
    trimestre: number;
  }): Promise<number> {
    const { data } = await api.get<{ success: boolean; data: { siguiente: number } }>(
      `${BASE}/siguiente-numero`,
      { params }
    );
    return data.data.siguiente;
  },

  async listar(params?: {
    page?: number;
    limit?: number;
    periodo_academico_id?: number;
    trimestre?: number;
    grado_materia_id?: number;
    estado?: PdcEstado | '';
    q?: string;
  }): Promise<{
    items: PdcResumen[];
    pagination: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const { data } = await api.get(`${BASE}`, { params });
    return data.data;
  },

  async obtenerPorId(id: number): Promise<PdcDetalle> {
    const { data } = await api.get<{ success: boolean; data: { pdc: PdcDetalle } }>(`${BASE}/${id}`);
    return data.data.pdc;
  },

  async crear(payload: CrearPdcPayload): Promise<PdcDetalle> {
    const { data } = await api.post<{ success: boolean; data: { pdc: PdcDetalle } }>(BASE, payload);
    return data.data.pdc;
  },

  async guardarContenido(
    id: number,
    contenido: PdcContenido,
    version: number
  ): Promise<{ version: number; actualizado_en: string }> {
    const { data } = await api.patch(`${BASE}/${id}`, { contenido, version });
    return data.data;
  },

  async actualizarMeta(
    id: number,
    meta: { numero?: number; trimestre?: number; fecha_inicio?: string; fecha_fin?: string }
  ): Promise<PdcDetalle> {
    const { data } = await api.patch(`${BASE}/${id}/meta`, meta);
    return data.data.pdc;
  },

  async regenerar(
    id: number,
    payload: {
      alcance: PdcAlcanceRegenerar;
      indice_semana?: number;
      restriccion?: string | null;
    }
  ): Promise<PdcDetalle> {
    const { data } = await api.post<{ success: boolean; data: { pdc: PdcDetalle } }>(
      `${BASE}/${id}/regenerar`,
      payload
    );
    return data.data.pdc;
  },

  async deshacer(id: number): Promise<PdcDetalle> {
    const { data } = await api.post<{ success: boolean; data: { pdc: PdcDetalle } }>(
      `${BASE}/${id}/deshacer`
    );
    return data.data.pdc;
  },

  async duplicar(id: number): Promise<PdcDetalle> {
    const { data } = await api.post<{ success: boolean; data: { pdc: PdcDetalle } }>(
      `${BASE}/${id}/duplicar`
    );
    return data.data.pdc;
  },

  async cambiarEstado(id: number, estado: PdcEstado): Promise<PdcDetalle> {
    const { data } = await api.post<{ success: boolean; data: { pdc: PdcDetalle } }>(
      `${BASE}/${id}/estado`,
      { estado }
    );
    return data.data.pdc;
  },

  async eliminar(id: number): Promise<void> {
    await api.delete(`${BASE}/${id}`);
  },

  async descargarArchivo(id: number, formato: 'pdf' | 'docx', nombreBase: string): Promise<void> {
    const response = await api.get(`${BASE}/${id}/exportar`, {
      params: { formato },
      responseType: 'blob',
    });
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${nombreBase}.${formato}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
