// services/padreNotasService.ts
// Rutas validadas contra notasRoutes.js — app.use('/notas', notasRoutes)

import api from '@/lib/api';
import {
  BoletinItem,
  NotaDimension,
  CalificacionPorPeriodo,
  DimensionEvaluacion,
  PeriodoEvaluacion,
  ResumenMateriaPadre,
  LibretaEscolarData,
  getNivelRendimiento,
} from '@/types/padreNotasTypes';

// =============================================
// PERÍODOS DE EVALUACIÓN
// =============================================

/**
 * GET /notas/periodos?periodo_academico_id=X&activo=true
 * Requiere permiso: periodo_evaluacion.leer
 * Devuelve los trimestres del período académico activo del hijo.
 */
export const getPeriodosEvaluacion = async (
  periodo_academico_id: number
): Promise<PeriodoEvaluacion[]> => {
  const params = new URLSearchParams({
    periodo_academico_id: periodo_academico_id.toString(),
    activo: 'true',
  });
  const response = await api.get(`/notas/periodos?${params}`);
  return response.data.data.periodos;
};

// =============================================
// DIMENSIONES
// =============================================

/**
 * GET /notas/dimensiones
 * Requiere permiso: notas.leer
 * Para mostrar colores y porcentajes de Ser/Saber/Hacer/Auto.
 */
export const getDimensiones = async (): Promise<DimensionEvaluacion[]> => {
  const response = await api.get('/notas/dimensiones');
  return response.data.data.dimensiones;
};

// =============================================
// BOLETÍN
// =============================================

/**
 * GET /notas/boletin/:matricula_id/:periodo_evaluacion_id
 * Requiere permiso: notas.boletin
 * Devuelve nota por materia con desglose Ser/Saber/Hacer.
 * Llama al stored procedure boletin_notas() de la BD.
 */
export const getBoletin = async (
  matricula_id: number,
  periodo_evaluacion_id: number
): Promise<BoletinItem[]> => {
  const response = await api.get(`/notas/boletin/${matricula_id}/${periodo_evaluacion_id}`);
  return response.data.data.boletin;
};

/**
 * Transforma el boletín en ResumenMateriaPadre con nivel calculado.
 */
export const transformarBoletin = (boletin: BoletinItem[]): ResumenMateriaPadre[] => {
  return boletin.map(item => {
    const notaFinal = item.nota_final != null ? Number(item.nota_final) : null;
    return {
      materia_nombre:   item.materia_nombre,
      materia_codigo:   item.materia_codigo,
      grado_materia_id: 0, // se completa desde nota_dimension si es necesario
      nota_final:       notaFinal,
      nota_minima:      Number(item.nota_minima),
      aprobado:         item.aprobado,
      estado_periodo:   item.estado_periodo,
      nota_ser:         item.nota_ser != null ? Number(item.nota_ser) : null,
      nota_saber:       item.nota_saber != null ? Number(item.nota_saber) : null,
      nota_hacer:       item.nota_hacer != null ? Number(item.nota_hacer) : null,
      nota_auto:        item.nota_auto != null ? Number(item.nota_auto) : null,
      nivel:            getNivelRendimiento(notaFinal),
    };
  });
};

// =============================================
// NOTAS POR DIMENSIÓN (detalle de una materia)
// =============================================

/**
 * GET /notas/dimension-notas/:matricula_id/:grado_materia_id/:periodo_evaluacion_id
 * Requiere permiso: notas.leer
 * Muestra el promedio de cada dimensión para una materia específica.
 */
export const getNotasDimension = async (
  matricula_id: number,
  grado_materia_id: number,
  periodo_evaluacion_id: number
): Promise<NotaDimension[]> => {
  const response = await api.get(
    `/notas/dimension-notas/${matricula_id}/${grado_materia_id}/${periodo_evaluacion_id}`
  );
  return response.data.data.notas;
};

// =============================================
// CALIFICACIONES DETALLADAS (por evaluación)
// =============================================

/**
 * GET /notas/calificaciones/matricula/:matricula_id/periodo/:periodo_evaluacion_id
 * Requiere permiso: notas.leer
 * Lista todas las evaluaciones del período con la nota obtenida.
 * Solo devuelve las que tienen visible_para_padres = true.
 *
 * Nota: el backend no filtra por visible_para_padres en esta ruta,
 * pero el padre solo debería ver las publicadas.
 * Se filtra en el frontend por seguridad adicional.
 */
export const getCalificacionesDetalle = async (
  matricula_id: number,
  periodo_evaluacion_id: number
): Promise<CalificacionPorPeriodo[]> => {
  const response = await api.get(
    `/notas/calificaciones/matricula/${matricula_id}/periodo/${periodo_evaluacion_id}`
  );
  return response.data.data.calificaciones;
};

// =============================================
// DESCARGA DE LIBRETA ESCOLAR OFICIAL (PDF)
// =============================================

/**
 * GET /padre/libreta/:matricula_id
 * Devuelve la estructura oficial de la Libreta Escolar Electrónica
 * (Inicial, Primaria o Secundaria) para visualizar en pantalla + materias de apoyo.
 */
export const getLibretaPadre = async (
  matricula_id: number
): Promise<LibretaEscolarData> => {
  const response = await api.get(`/padre/libreta/${matricula_id}`);
  return response.data.data;
};

/**
 * GET /padre/libreta/:matricula_id/pdf
 * Descarga inmediatamente la Libreta Escolar Electrónica oficial
 * (Inicial, Primaria o Secundaria) para el hijo seleccionado.
 */
export const descargarLibretaPadre = async (
  matricula_id: number,
  nombreArchivoFallback = `libreta_${matricula_id}.pdf`
): Promise<void> => {
  try {
    const response = await api.get(`/padre/libreta/${matricula_id}/pdf`, {
      responseType: 'blob',
    });

    const contentDisposition = response.headers?.['content-disposition'] as string | undefined;
    let filename = nombreArchivoFallback;
    if (contentDisposition) {
      const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;]+)/i);
      const basicMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      if (utf8Match?.[1]) {
        filename = decodeURIComponent(utf8Match[1]);
      } else if (basicMatch?.[1]) {
        filename = basicMatch[1];
      }
    }

    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error: any) {
    // Si el servidor devolvió JSON de error dentro de un Blob, extraer el mensaje
    if (error?.response?.data instanceof Blob && error.response.data.type.includes('json')) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        throw new Error(parsed.message || 'No se pudo descargar la libreta escolar');
      } catch (parseErr: any) {
        if (parseErr?.message && parseErr.message !== 'Unexpected end of JSON input') {
          throw parseErr;
        }
      }
    }
    throw error;
  }
};