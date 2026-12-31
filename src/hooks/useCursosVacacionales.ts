// hooks/useCursosVacacionales.ts
import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import cursoVacacionalService from '@/services/cursoVacacionalService';
import {
  PaqueteVacacional,
  PaqueteVacacionalCreate,
  PaqueteVacacionalUpdate,
  PaqueteVacacionalFilters,
  PeriodoVacacional,
  PeriodoVacacionalCreate,
  PeriodoVacacionalUpdate,
  PeriodoVacacionalFilters,
  PeriodosResponse,
  CursoVacacional,
  CursoVacacionalFilters,
  CursosResponse,
  InscripcionVacacional,
  InscripcionVacacionalFilters,
  InscripcionesResponse,
  FormInscripcionPublica,
  CambiarEstadoInscripcion,
  EstadisticasPeriodo,
  InscripcionGrupalResponse,
  InscripcionVacacionalUpdate,
  EstadoQRVacacionalResponse,
  CotizacionVacacional,
  ConfigPagoVacacional,
} from '@/types/cursoVacacionalTypes';

// =============================================
// HOOK: Acciones PDF (NUEVO)
// =============================================
export const useInscripcionPDF = () => {
  const { enqueueSnackbar } = useSnackbar();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);

  const descargarPDF = useCallback(async (inscripcionId: number) => {
    try {
      setIsDownloading(true);
      await cursoVacacionalService.pdf.descargarPDF(inscripcionId);
      enqueueSnackbar('PDF descargado exitosamente', { variant: 'success' });
    } catch (error: any) {
      enqueueSnackbar(
        error.response?.data?.message || 'Error al descargar PDF',
        { variant: 'error' }
      );
    } finally {
      setIsDownloading(false);
    }
  }, [enqueueSnackbar]);

  const previsualizarPDF = useCallback(async (inscripcionId: number) => {
    try {
      await cursoVacacionalService.pdf.previsualizarPDF(inscripcionId);
    } catch (error: any) {
      enqueueSnackbar(
        error.response?.data?.message || 'Error al previsualizar PDF',
        { variant: 'error' }
      );
    }
  }, [enqueueSnackbar]);

  const descargarPDFPublico = useCallback(async (inscripcionId: number) => {
    try {
      setIsDownloading(true);
      await cursoVacacionalService.pdf.descargarPDFPublico(inscripcionId);
      enqueueSnackbar('Comprobante PDF descargado', { variant: 'success' });
    } catch (error: any) {
      enqueueSnackbar(
        error.response?.data?.message || 'Error al descargar PDF',
        { variant: 'error' }
      );
    } finally {
      setIsDownloading(false);
    }
  }, [enqueueSnackbar]);

  const enviarReciboWhatsApp = useCallback(async (inscripcionId: number, telefono?: string) => {
    try {
      setIsSendingWhatsApp(true);
      const res = await cursoVacacionalService.pdf.enviarReciboWhatsApp(inscripcionId, telefono);
      enqueueSnackbar(res.message || 'Comprobante enviado por WhatsApp', { variant: 'success' });
      return true;
    } catch (error: any) {
      enqueueSnackbar(
        error.response?.data?.message || 'Error al enviar comprobante por WhatsApp',
        { variant: 'error' }
      );
      return false;
    } finally {
      setIsSendingWhatsApp(false);
    }
  }, [enqueueSnackbar]);

  return {
    descargarPDF,
    descargarPDFPublico,
    previsualizarPDF,
    enviarReciboWhatsApp,
    isDownloading,
    isSendingWhatsApp,
  };
};

// =============================================
// HOOK: Paquetes Vacacionales (Público)
// =============================================
export const usePaquetesVacacionales = (
  filters?: PaqueteVacacionalFilters,
  options?: { enabled?: boolean }
) => {
  const { data: paquetes, isLoading, error } = useQuery<PaqueteVacacional[]>({
    queryKey: ['paquetes-vacacionales', filters],
    queryFn: () => cursoVacacionalService.paquetes.listar(filters),
    staleTime: 1000 * 60 * 10,
    enabled: options?.enabled !== undefined ? options.enabled : true,
  });

  return {
    paquetes: paquetes || [],
    isLoading,
    error,
  };
};

// =============================================
// HOOK: Paquetes Vacacionales (Admin CRUD)
// =============================================
export const usePaquetesVacacionalesAdmin = (filters?: PaqueteVacacionalFilters) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [localFilters, setLocalFilters] = useState<PaqueteVacacionalFilters>(filters || {});

  const { data: paquetes, isLoading, error, refetch } = useQuery<PaqueteVacacional[]>({
    queryKey: ['paquetes-vacacionales-admin', localFilters],
    queryFn: () => cursoVacacionalService.paquetes.listarAdmin(localFilters),
    staleTime: 1000 * 60 * 5,
  });

  const crearMutation = useMutation({
    mutationFn: (data: PaqueteVacacionalCreate) => cursoVacacionalService.paquetes.crear(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales'] });
      enqueueSnackbar('Paquete creado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al crear paquete', { variant: 'error' });
    },
  });

  const actualizarMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PaqueteVacacionalUpdate }) =>
      cursoVacacionalService.paquetes.actualizar(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales'] });
      enqueueSnackbar('Paquete actualizado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al actualizar paquete', { variant: 'error' });
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => cursoVacacionalService.paquetes.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales-admin'] });
      queryClient.invalidateQueries({ queryKey: ['paquetes-vacacionales'] });
      enqueueSnackbar('Paquete eliminado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al eliminar paquete', { variant: 'error' });
    },
  });

  const actualizarFiltros = useCallback((newFilters: Partial<PaqueteVacacionalFilters>) => {
    setLocalFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  return {
    paquetes: paquetes || [],
    isLoading,
    error,
    filters: localFilters,
    actualizarFiltros,
    refetch,
    crear: crearMutation.mutate,
    actualizar: actualizarMutation.mutate,
    eliminar: eliminarMutation.mutate,
    isCreating: crearMutation.isPending,
    isUpdating: actualizarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};

// =============================================
// HOOK: Paquete por ID
// =============================================
export const usePaqueteVacacional = (id: number | null) => {
  const { data: paquete, isLoading, error } = useQuery<PaqueteVacacional>({
    queryKey: ['paquete-vacacional', id],
    queryFn: () => cursoVacacionalService.paquetes.obtenerPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 10,
  });

  return {
    paquete,
    isLoading,
    error,
  };
};

// =============================================
// HOOK: Periodos Vacacionales
// =============================================
export const usePeriodosVacacionales = (filters?: PeriodoVacacionalFilters) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [localFilters, setLocalFilters] = useState<PeriodoVacacionalFilters>(filters || {});

  const { data, isLoading, error, refetch } = useQuery<PeriodosResponse>({
    queryKey: ['periodos-vacacionales', localFilters],
    queryFn: () => cursoVacacionalService.periodos.listar(localFilters),
    staleTime: 1000 * 60 * 5,
  });

  const crearMutation = useMutation({
    mutationFn: (data: PeriodoVacacionalCreate) => cursoVacacionalService.periodos.crear(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodos-vacacionales'] });
      enqueueSnackbar('Periodo creado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al crear periodo', { variant: 'error' });
    },
  });

  const actualizarMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: PeriodoVacacionalUpdate }) =>
      cursoVacacionalService.periodos.actualizar(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodos-vacacionales'] });
      enqueueSnackbar('Periodo actualizado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al actualizar periodo', { variant: 'error' });
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => cursoVacacionalService.periodos.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['periodos-vacacionales'] });
      enqueueSnackbar('Periodo eliminado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al eliminar periodo', { variant: 'error' });
    },
  });

  const actualizarFiltros = useCallback((newFilters: Partial<PeriodoVacacionalFilters>) => {
    setLocalFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  return {
    periodos: data?.periodos || [],
    paginacion: data?.paginacion,
    isLoading,
    error,
    filters: localFilters,
    actualizarFiltros,
    refetch,
    crear: crearMutation.mutate,
    actualizar: actualizarMutation.mutate,
    eliminar: eliminarMutation.mutate,
    isCreating: crearMutation.isPending,
    isUpdating: actualizarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};

// =============================================
// HOOK: Periodo Activo (público)
// =============================================
export const usePeriodoActivo = () => {
  const { data: periodo, isLoading, error } = useQuery<PeriodoVacacional | null>({
    queryKey: ['periodo-vacacional-activo'],
    queryFn: () => cursoVacacionalService.periodos.obtenerActivo(),
    staleTime: 1000 * 60 * 10,
  });

  return {
    periodo,
    isLoading,
    error,
    hayPeriodoActivo: !!periodo,
  };
};

// =============================================
// HOOK: Detalle de Periodo
// =============================================
export const usePeriodoVacacional = (id: number | null) => {
  const { data: periodo, isLoading, error, refetch } = useQuery<PeriodoVacacional>({
    queryKey: ['periodo-vacacional', id],
    queryFn: () => cursoVacacionalService.periodos.obtenerPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });

  return {
    periodo,
    isLoading,
    error,
    refetch,
  };
};

// =============================================
// HOOK: Estadísticas de Periodo
// =============================================
export const useEstadisticasPeriodo = (periodoId: number | null) => {
  const { data: estadisticas, isLoading, error } = useQuery<EstadisticasPeriodo>({
    queryKey: ['estadisticas-periodo', periodoId],
    queryFn: () => cursoVacacionalService.periodos.obtenerEstadisticas(periodoId!),
    enabled: !!periodoId,
    staleTime: 1000 * 60 * 2,
  });

  return {
    estadisticas,
    isLoading,
    error,
  };
};

// =============================================
// HOOK: Cursos Vacacionales (ADMIN)
// =============================================
export const useCursosVacacionales = (filters?: CursoVacacionalFilters) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [localFilters, setLocalFilters] = useState<CursoVacacionalFilters>(filters || {});

  const { data, isLoading, error, refetch } = useQuery<CursosResponse>({
    queryKey: ['cursos-vacacionales', localFilters],
    queryFn: () => cursoVacacionalService.cursos.listar(localFilters),
    staleTime: 1000 * 60 * 5,
  });

  const crearMutation = useMutation({
    mutationFn: (data: any) => cursoVacacionalService.cursos.crear(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
      enqueueSnackbar('Curso creado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al crear curso', { variant: 'error' });
    },
  });

  const actualizarMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      cursoVacacionalService.cursos.actualizar(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
      enqueueSnackbar('Curso actualizado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al actualizar curso', { variant: 'error' });
    },
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: number) => cursoVacacionalService.cursos.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
      enqueueSnackbar('Curso eliminado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al eliminar curso', { variant: 'error' });
    },
  });

  const actualizarFiltros = useCallback((newFilters: Partial<CursoVacacionalFilters>) => {
    setLocalFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  return {
    cursos: data?.cursos || [],
    paginacion: data?.paginacion,
    isLoading,
    error,
    filters: localFilters,
    actualizarFiltros,
    refetch,
    crear: crearMutation.mutate,
    actualizar: actualizarMutation.mutate,
    eliminar: eliminarMutation.mutate,
    isCreating: crearMutation.isPending,
    isUpdating: actualizarMutation.isPending,
    isDeleting: eliminarMutation.isPending,
  };
};

// =============================================
// HOOK: Cursos Públicos
// =============================================
export const useCursosPublicos = (
  filters?: CursoVacacionalFilters,
  options?: { enabled?: boolean }
) => {
  const { data, isLoading, error, refetch } = useQuery<CursosResponse>({
    queryKey: ['cursos-publicos', filters],
    queryFn: () => cursoVacacionalService.cursos.listarPublico(filters || {}),
    staleTime: 1000 * 60 * 5,
    enabled: options?.enabled !== undefined ? options.enabled : true,
  });

  return {
    cursos: data?.cursos || [],
    paginacion: data?.paginacion,
    isLoading,
    error,
    filters,
    refetch,
  };
};

// =============================================
// HOOK: Detalle de Curso (público)
// =============================================
export const useCursoPublico = (id: number | null) => {
  const { data: curso, isLoading, error } = useQuery<CursoVacacional>({
    queryKey: ['curso-publico', id],
    queryFn: () => cursoVacacionalService.cursos.obtenerPublico(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });

  return {
    curso,
    isLoading,
    error,
  };
};

// =============================================
// HOOK: Detalle de Curso (admin)
// =============================================
export const useCursoVacacional = (id: number | null) => {
  const { data: curso, isLoading, error, refetch } = useQuery<CursoVacacional>({
    queryKey: ['curso-vacacional', id],
    queryFn: () => cursoVacacionalService.cursos.obtenerPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });

  return {
    curso,
    isLoading,
    error,
    refetch,
  };
};

// =============================================
// HOOK: Inscripciones CORREGIDO
// =============================================
export const useInscripcionesVacacionales = (filters?: InscripcionVacacionalFilters) => {
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const [localFilters, setLocalFilters] = useState<InscripcionVacacionalFilters>(filters || {});

  const { data, isLoading, error, refetch } = useQuery<InscripcionesResponse>({
    queryKey: ['inscripciones-vacacionales', localFilters],
    queryFn: () => cursoVacacionalService.inscripciones.listar(localFilters),
    staleTime: 1000 * 60 * 2,
  });

  // CORREGIDO: Ahora recibe FormInscripcionPublica directamente
  const inscribirPublicoMutation = useMutation({
    mutationFn: (data: FormInscripcionPublica) => {
      if (!data.cursos || !Array.isArray(data.cursos) || data.cursos.length === 0) {
        throw new Error('Debe seleccionar al menos un curso');
      }

      return cursoVacacionalService.inscripciones.inscribirPublico(data);
    },
    onSuccess: (data: InscripcionGrupalResponse) => {
      enqueueSnackbar(
        data.metodo_pago === 'qr_estatico'
          ? `¡Inscripción registrada! ${data.total_cursos} curso(s). Tu comprobante está en revisión.`
          : `¡Cupo reservado! ${data.total_cursos} curso(s). Escanea el QR para completar el pago.`,
        { variant: 'info', autoHideDuration: 5000 }
      );
    },
    onError: (error: any) => {
      const mensaje = error.response?.data?.message || error.message || 'Error al inscribirse';
      enqueueSnackbar(mensaje, { variant: 'error' });
    },
  });

  const inscribirMutation = useMutation({
    mutationFn: (data: FormInscripcionPublica) => {
      if (!data.cursos || !Array.isArray(data.cursos) || data.cursos.length === 0) {
        throw new Error('Debe seleccionar al menos un curso');
      }

      return cursoVacacionalService.inscripciones.inscribir(data);
    },
    onSuccess: (data: InscripcionGrupalResponse) => {
      queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
      queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
      enqueueSnackbar(
        data.metodo_pago === 'efectivo'
          ? `Inscripción creada y pagada (${data.recibo_interno}). Código: ${data.codigo_grupo}`
          : `QR generado para ${data.total_cursos} curso(s). Código: ${data.codigo_grupo}`,
        { variant: 'success', autoHideDuration: 5000 }
      );
    },
    onError: (error: any) => {
      const mensaje = error.response?.data?.message || error.message || 'Error al inscribir';
      enqueueSnackbar(mensaje, { variant: 'error' });
    },
  });

  const regenerarQRMutation = useMutation({
    mutationFn: (codigo_grupo: string) =>
      cursoVacacionalService.inscripciones.regenerarQRPublico(codigo_grupo),
    onSuccess: () => {
      enqueueSnackbar('Nuevo QR generado. Tienes 30 minutos para pagar.', { variant: 'info' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al regenerar QR', { variant: 'error' });
    },
  });

  const consultarSIPMutation = useMutation({
    mutationFn: (codigo_grupo: string) =>
      cursoVacacionalService.inscripciones.consultarEstadoSIP(codigo_grupo),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
      queryClient.invalidateQueries({ queryKey: ['inscripcion-vacacional'] });
      queryClient.invalidateQueries({ queryKey: ['estadisticas-periodo'] });
      if (data.confirmado) {
        enqueueSnackbar('Pago confirmado desde SIP Banco BISA', { variant: 'success' });
      } else {
        enqueueSnackbar(`Estado en SIP: ${data.estado_sip}`, { variant: 'info' });
      }
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al consultar SIP', { variant: 'error' });
    },
  });

  const verificarPagoMutation = useMutation({
    mutationFn: (id: number) => cursoVacacionalService.inscripciones.verificarPago(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
      queryClient.invalidateQueries({ queryKey: ['inscripcion-vacacional'] });
      queryClient.invalidateQueries({ queryKey: ['estadisticas-periodo'] });
      enqueueSnackbar('Pago verificado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al verificar pago', { variant: 'error' });
    },
  });

  const cambiarEstadoMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: CambiarEstadoInscripcion }) =>
      cursoVacacionalService.inscripciones.cambiarEstado(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
      enqueueSnackbar('Estado actualizado exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al cambiar estado', { variant: 'error' });
    },
  });
  const actualizarMutation = useMutation({
  // ✅ CAMBIAR: InscripcionVacacional por InscripcionVacacionalUpdate
  mutationFn: ({ id, data }: { id: number; data: InscripcionVacacionalUpdate }) =>
    cursoVacacionalService.inscripciones.actualizar(id, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
    queryClient.invalidateQueries({ queryKey: ['inscripcion-vacacional'] });
    enqueueSnackbar('Inscripción actualizada exitosamente', { variant: 'success' });
  },
  onError: (error: any) => {
    enqueueSnackbar(
      error.response?.data?.message || 'Error al actualizar inscripción',
      { variant: 'error' }
    );
  },
});
  const eliminarMutation = useMutation({
    mutationFn: (id: number) => cursoVacacionalService.inscripciones.eliminar(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
      queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
      enqueueSnackbar('Inscripción eliminada exitosamente', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response?.data?.message || 'Error al eliminar inscripción', { variant: 'error' });
    },
  });

  const actualizarFiltros = useCallback((newFilters: Partial<InscripcionVacacionalFilters>) => {
    setLocalFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);
  

  return {
    inscripciones: data?.inscripciones || [],
    paginacion: data?.paginacion,
    isLoading,
    error,
    filters: localFilters,
    actualizarFiltros,
    refetch,
    inscribirPublico: inscribirPublicoMutation.mutate,
    inscribirPublicoAsync: inscribirPublicoMutation.mutateAsync,
    inscribir: inscribirMutation.mutate,
    inscribirAsync: inscribirMutation.mutateAsync,
    regenerarQR: regenerarQRMutation.mutateAsync,
    consultarSIP: consultarSIPMutation.mutate,
    verificarPago: verificarPagoMutation.mutate,
    cambiarEstado: cambiarEstadoMutation.mutate,
    eliminar: eliminarMutation.mutate,
    isInscribiendo: inscribirPublicoMutation.isPending || inscribirMutation.isPending,
    isRegenerandoQR: regenerarQRMutation.isPending,
    isConsultandoSIP: consultarSIPMutation.isPending,
    isVerificandoPago: verificarPagoMutation.isPending,
    isCambiandoEstado: cambiarEstadoMutation.isPending,
    isEliminando: eliminarMutation.isPending,
    actualizar: actualizarMutation.mutate,
    isUpdating: actualizarMutation.isPending,
  };
};

// =============================================
// HOOK: Configuración de Modo de Pago Público
// =============================================
export const useConfigPagoVacacional = () => {
  const { data, isLoading } = useQuery<ConfigPagoVacacional>({
    queryKey: ['config-pago-vacacional'],
    queryFn: () => cursoVacacionalService.inscripciones.obtenerConfigPago(),
    staleTime: 1000 * 60 * 5,
  });

  return {
    configPago: data || {
      modo_pago: 'qr_estatico' as const,
      qr_estatico_activo: true,
      sip_activo: false,
    },
    isLoading,
  };
};

// =============================================
// HOOK: Cotización Dinámica (acumulativa por CI)
// =============================================
export const useCotizacionVacacional = ({
  cursos,
  periodo_vacacional_id,
  ci,
  esPublico = true,
  enabled = true,
}: {
  cursos: number[];
  periodo_vacacional_id?: number | null;
  ci?: string | null;
  esPublico?: boolean;
  enabled?: boolean;
}) => {
  const cursosOrdenados = [...cursos].sort((a, b) => a - b);
  const ciLimpio = (ci || '').trim();
  const puedeConsultar = enabled && !!periodo_vacacional_id && (cursosOrdenados.length > 0 || ciLimpio.length >= 5);

  const { data: cotizacion, isLoading, isFetching, error } = useQuery<CotizacionVacacional>({
    queryKey: ['cotizacion-vacacional', esPublico ? 'pub' : 'adm', periodo_vacacional_id, cursosOrdenados.join(','), ciLimpio.toUpperCase()],
    queryFn: () => {
      const payload = {
        cursos: cursosOrdenados,
        periodo_vacacional_id: periodo_vacacional_id || undefined,
        ci: ciLimpio || undefined,
      };
      return esPublico
        ? cursoVacacionalService.inscripciones.cotizarPublico(payload)
        : cursoVacacionalService.inscripciones.cotizarAdmin(payload);
    },
    enabled: puedeConsultar,
    placeholderData: (prev) => prev,
    staleTime: 1000 * 30,
  });

  return {
    cotizacion: cotizacion || null,
    isLoading: isLoading || isFetching,
    error,
  };
};

// =============================================
// HOOK: Polling Estado QR Vacacional
// =============================================
export const useEstadoQRVacacional = (codigoGrupo: string | null, enabled = true) => {
  const { data, isLoading, error, refetch } = useQuery<EstadoQRVacacionalResponse>({
    queryKey: ['estado-qr-vacacional', codigoGrupo],
    queryFn: () => cursoVacacionalService.inscripciones.consultarEstadoQRPublico(codigoGrupo!),
    enabled: !!codigoGrupo && enabled,
    refetchInterval: (query) => {
      const estado = query.state.data?.estado;
      if (estado === 'PAGADO' || estado === 'EXPIRADO' || estado === 'CANCELADO') {
        return false;
      }
      return 5000;
    },
    refetchIntervalInBackground: false,
  });

  return {
    estadoQR: data,
    isLoading,
    error,
    refetch,
  };
};

// =============================================
// HOOK: Detalle de Inscripción
// =============================================
export const useInscripcionVacacional = (id: number | null) => {
  const { data: inscripcion, isLoading, error, refetch } = useQuery<InscripcionVacacional>({
    queryKey: ['inscripcion-vacacional', id],
    queryFn: () => cursoVacacionalService.inscripciones.obtenerPorId(id!),
    enabled: !!id,
    staleTime: 1000 * 60 * 2,
  });

  return {
    inscripcion,
    isLoading,
    error,
    refetch,
  };
};

// =============================================
// HOOK: Inscripciones por Grupo
// =============================================
export const useInscripcionesPorGrupo = (codigo_grupo: string | null) => {
  const { data: inscripciones, isLoading, error, refetch } = useQuery<InscripcionVacacional[]>({
    queryKey: ['inscripciones-grupo', codigo_grupo],
    queryFn: () => cursoVacacionalService.inscripciones.obtenerPorGrupo(codigo_grupo!),
    enabled: !!codigo_grupo,
    staleTime: 1000 * 60 * 2,
  });

  return {
    inscripciones: inscripciones || [],
    isLoading,
    error,
    refetch,
  };
};