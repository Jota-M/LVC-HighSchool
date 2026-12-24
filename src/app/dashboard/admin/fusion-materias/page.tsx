'use client';
// app/dashboard/admin/fusion-materias/page.tsx
// Panel Admin: Configuración de Fusión y Ponderación de Materias para SIE y Libreta Escolar.

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Box, Container, Typography, Card, CardContent, Chip, Button,
  Stack, Grid, MenuItem, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, IconButton, Divider, LinearProgress,
  Switch, FormControlLabel, Skeleton, Alert, Tooltip, useTheme, alpha,
  CircularProgress,
} from '@mui/material';
import MergeTypeRoundedIcon from '@mui/icons-material/MergeTypeRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CalculateRoundedIcon from '@mui/icons-material/CalculateRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { toast } from 'react-hot-toast';

import academicosService, {
  PeriodoAcademico,
  NivelAcademico,
  Grado,
} from '@/services/academicos';
import {
  getFusionesPorGrado,
  guardarReglaFusion,
  eliminarReglaFusion,
  FusionPorGradoResponse,
  MateriaGradoFusion,
  FusionRegla,
} from '@/services/materiaFusionService';

const usePalette = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const primary = isDark ? '#facc15' : '#0288d1';
  const primaryEnd = isDark ? '#f59e0b' : '#01579b';
  const gradBg = `linear-gradient(135deg, ${primary} 0%, ${primaryEnd} 100%)`;
  return { isDark, primary, primaryEnd, gradBg };
};

const getCampoColor = (titulo: string): string => {
  const u = titulo.toUpperCase();
  if (u.includes('COMUNIDAD')) return '#ec4899';
  if (u.includes('CIENCIA')) return '#3b82f6';
  if (u.includes('VIDA')) return '#10b981';
  if (u.includes('COSMOS')) return '#f59e0b';
  return '#6366f1';
};

function extractArray<T>(res: any, keys: string[]): T[] {
  if (Array.isArray(res)) return res;
  for (const k of keys) {
    if (Array.isArray(res?.data?.[k])) return res.data[k];
    if (Array.isArray(res?.[k])) return res[k];
  }
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

interface ComponenteDraft {
  origen_gm_id: number | '';
  porcentaje: string;
  notaSimulada: string;
}

export default function FusionMateriasPage() {
  const { isDark, primary, gradBg } = usePalette();

  // Catálogos
  const [periodos, setPeriodos] = useState<PeriodoAcademico[]>([]);
  const [niveles, setNiveles] = useState<NivelAcademico[]>([]);
  const [grados, setGrados] = useState<Grado[]>([]);

  // Filtros
  const [periodoId, setPeriodoId] = useState<number | ''>('');
  const [nivelId, setNivelId] = useState<number | ''>('');
  const [gradoId, setGradoId] = useState<number | ''>('');

  // Datos de fusiones del grado seleccionado
  const [data, setData] = useState<FusionPorGradoResponse | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingData, setLoadingData] = useState(false);

  // Modal configuración
  const [modalOpen, setModalOpen] = useState(false);
  const [materiaDestino, setMateriaDestino] = useState<MateriaGradoFusion | null>(null);
  const [componentesDraft, setComponentesDraft] = useState<ComponenteDraft[]>([]);
  const [aplicarANivel, setAplicarANivel] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Modal eliminar
  const [confirmEliminar, setConfirmEliminar] = useState<{
    destino: MateriaGradoFusion;
    aplicarNivel: boolean;
  } | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Cargar catálogos iniciales (períodos y niveles, excluyendo Inicial cualitativo)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [pRes, nRes] = await Promise.all([
          academicosService.listarPeriodos({ limit: 50 }),
          academicosService.listarNiveles({ activo: true }),
        ]);
        if (!mounted) return;
        const pList = extractArray<PeriodoAcademico>(pRes, ['periodos']);
        const nList = extractArray<NivelAcademico>(nRes, ['niveles', 'nivelesAcademicos'])
          .filter((n) => !n.nombre.toLowerCase().includes('inicial'));

        setPeriodos(pList);
        setNiveles(nList);

        const activo = pList.find((p) => p.activo) ?? pList[0];
        if (activo) setPeriodoId(activo.id);
        if (nList[0]) setNivelId(nList[0].id);
      } catch {
        toast.error('Error al cargar períodos y niveles académicos');
      } finally {
        if (mounted) setLoadingInit(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  // Cargar grados al cambiar nivel
  useEffect(() => {
    if (!nivelId) {
      setGrados([]);
      setGradoId('');
      return;
    }
    let mounted = true;
    academicosService.listarGrados({ nivel_academico_id: Number(nivelId), activo: true })
      .then((res) => {
        if (!mounted) return;
        const gList = extractArray<Grado>(res, ['grados'])
          .sort((a, b) => a.orden - b.orden);
        setGrados(gList);
        setGradoId(gList[0]?.id ?? '');
      })
      .catch(() => {
        if (mounted) toast.error('Error al cargar los grados del nivel');
      });
    return () => { mounted = false; };
  }, [nivelId]);

  const cargarFusiones = useCallback(async () => {
    if (!gradoId || !periodoId) {
      setData(null);
      return;
    }
    setLoadingData(true);
    try {
      const res = await getFusionesPorGrado(Number(gradoId), Number(periodoId));
      setData(res);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al cargar la configuración de fusiones');
      setData(null);
    } finally {
      setLoadingData(false);
    }
  }, [gradoId, periodoId]);

  useEffect(() => { cargarFusiones(); }, [cargarFusiones]);

  const fusionesMap = useMemo(() => {
    const map = new Map<number, FusionRegla>();
    for (const f of data?.fusiones ?? []) {
      map.set(f.destino_gm_id, f);
    }
    return map;
  }, [data]);

  const materiasOficiales = useMemo(
    () => (data?.materiasGrado ?? []).filter((m) => m.es_oficial_sie),
    [data]
  );

  const materiasApoyo = useMemo(
    () => (data?.materiasGrado ?? []).filter((m) => !m.es_oficial_sie),
    [data]
  );

  // Abrir modal de edición para una materia oficial
  const abrirConfiguracion = (mat: MateriaGradoFusion) => {
    setMateriaDestino(mat);
    setAplicarANivel(false);
    const existente = fusionesMap.get(mat.grado_materia_id);
    if (existente && existente.componentes.length > 0) {
      setComponentesDraft(
        existente.componentes.map((c) => ({
          origen_gm_id: c.origen_gm_id,
          porcentaje: String(c.porcentaje),
          notaSimulada: '80',
        }))
      );
    } else {
      const primeraApoyo = materiasApoyo[0];
      setComponentesDraft([
        { origen_gm_id: mat.grado_materia_id, porcentaje: '60', notaSimulada: '80' },
        { origen_gm_id: primeraApoyo ? primeraApoyo.grado_materia_id : '', porcentaje: '40', notaSimulada: '90' },
      ]);
    }
    setModalOpen(true);
  };

  // Cálculos del modal
  const sumaPorcentajes = useMemo(
    () => Math.round(componentesDraft.reduce((acc, c) => acc + (parseFloat(c.porcentaje) || 0), 0) * 100) / 100,
    [componentesDraft]
  );

  const notaSimuladaFinal = useMemo(() => {
    if (Math.abs(sumaPorcentajes - 100) >= 0.01) return null;
    const sum = componentesDraft.reduce((acc, c) => {
      const pct = parseFloat(c.porcentaje) || 0;
      const nota = parseFloat(c.notaSimulada) || 0;
      return acc + (nota * pct) / 100;
    }, 0);
    return Math.round(sum);
  }, [componentesDraft, sumaPorcentajes]);

  const hayDuplicados = useMemo(() => {
    const ids = componentesDraft.map((c) => c.origen_gm_id).filter(Boolean);
    return new Set(ids).size !== ids.length;
  }, [componentesDraft]);

  const esDraftValido =
    componentesDraft.length >= 2 &&
    componentesDraft.every((c) => c.origen_gm_id !== '' && (parseFloat(c.porcentaje) || 0) > 0) &&
    !hayDuplicados &&
    Math.abs(sumaPorcentajes - 100) < 0.01;

  const handleAgregarComponente = () => {
    const usados = new Set(componentesDraft.map((c) => c.origen_gm_id));
    const disponible = (data?.materiasGrado ?? []).find((m) => !usados.has(m.grado_materia_id));
    setComponentesDraft((prev) => [
      ...prev,
      { origen_gm_id: disponible?.grado_materia_id ?? '', porcentaje: '0', notaSimulada: '80' },
    ]);
  };

  const handleQuitarComponente = (idx: number) => {
    setComponentesDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleGuardar = async () => {
    if (!materiaDestino || !periodoId || !gradoId || !esDraftValido) return;
    setGuardando(true);
    try {
      const res = await guardarReglaFusion({
        periodo_academico_id: Number(periodoId),
        grado_id: Number(gradoId),
        grado_materia_destino_id: materiaDestino.grado_materia_id,
        componentes: componentesDraft.map((c) => ({
          grado_materia_origen_id: Number(c.origen_gm_id),
          porcentaje: parseFloat(c.porcentaje),
        })),
        aplicar_a_nivel: aplicarANivel,
      });

      const omitidos = res?.data?.gradosOmitidos?.length ?? 0;
      toast.success(
        omitidos > 0
          ? `${res.message} (${omitidos} grado(s) omitidos por no tener las materias)`
          : (res.message || 'Regla guardada correctamente')
      );
      setModalOpen(false);
      await cargarFusiones();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al guardar la regla');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async () => {
    if (!confirmEliminar || !periodoId || !gradoId) return;
    setEliminando(true);
    try {
      await eliminarReglaFusion({
        periodo_academico_id: Number(periodoId),
        grado_id: Number(gradoId),
        grado_materia_destino_id: confirmEliminar.destino.grado_materia_id,
        aplicar_a_nivel: confirmEliminar.aplicarNivel,
      });
      toast.success('Regla de fusión eliminada');
      setConfirmEliminar(null);
      await cargarFusiones();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Error al eliminar la regla');
    } finally {
      setEliminando(false);
    }
  };

  const borderLine = isDark ? alpha('#fff', 0.08) : alpha('#000', 0.08);
  const totalFusionadas = data?.fusiones?.length ?? 0;

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* ══ HEADER ══ */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            mb: 3,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
              <MergeTypeRoundedIcon sx={{ color: primary, fontSize: 36 }} />
              <Typography
                variant="h4"
                sx={{
                  fontWeight: 900,
                  background: gradBg,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Fusión de Materias (SIE)
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              Combiná materias optativas/de apoyo dentro de las áreas oficiales del SIE sin sobrescribir las notas de los docentes.
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={`${totalFusionadas} regla(s) activa(s)`}
              size="small"
              sx={{
                fontWeight: 800,
                bgcolor: alpha(primary, isDark ? 0.16 : 0.1),
                color: primary,
                border: `1px solid ${alpha(primary, 0.3)}`,
              }}
            />
            <Tooltip title="Recargar">
              <IconButton
                onClick={cargarFusiones}
                disabled={loadingData || !gradoId}
                sx={{
                  border: `1px solid ${borderLine}`,
                  borderRadius: 2,
                }}
              >
                <RefreshRoundedIcon sx={{ color: primary, fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>

        {/* ══ FILTROS ══ */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            mb: 3,
            border: `1px solid ${borderLine}`,
            bgcolor: isDark ? alpha('#fff', 0.03) : '#fff',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            {loadingInit ? (
              <Grid container spacing={2}>
                {[1, 2, 3].map((i) => (
                  <Grid size={{ xs: 12, sm: 4 }} key={i}>
                    <Skeleton variant="rounded" height={42} sx={{ borderRadius: 2 }} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Grid container spacing={2} alignItems="center">
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Gestión / Período Académico"
                    value={periodoId}
                    onChange={(e) => setPeriodoId(Number(e.target.value))}
                  >
                    {periodos.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.nombre}{p.activo ? ' (Activo)' : ''}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Nivel Académico"
                    value={nivelId}
                    onChange={(e) => setNivelId(Number(e.target.value))}
                  >
                    {niveles.map((n) => (
                      <MenuItem key={n.id} value={n.id}>{n.nombre}</MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="Grado"
                    value={gradoId}
                    onChange={(e) => setGradoId(Number(e.target.value))}
                    disabled={grados.length === 0}
                  >
                    {grados.map((g) => (
                      <MenuItem key={g.id} value={g.id}>{g.nombre}</MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>

        {/* ══ AVISO DE REGLA ESTRICTA ══ */}
        <Alert
          severity="info"
          sx={{ mb: 3, borderRadius: 2.5, border: `1px solid ${alpha(primary, 0.25)}` }}
        >
          <strong>Cálculo estricto:</strong> si una materia oficial tiene regla de fusión y en un trimestre falta la nota de alguno de sus componentes, la nota consolidada queda <strong>pendiente</strong> en la Libreta y se omite con advertencia al exportar al SIE para evitar subir notas incompletas.
        </Alert>

        {/* ══ LISTADO DE MATERIAS OFICIALES ══ */}
        {loadingData ? (
          <Grid container spacing={2}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Grid size={{ xs: 12, md: 6 }} key={i}>
                <Skeleton variant="rounded" height={126} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
        ) : !data || materiasOficiales.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              borderRadius: 3,
              border: `2px dashed ${borderLine}`,
            }}
          >
            <SchoolRoundedIcon sx={{ fontSize: 44, color: 'text.disabled', mb: 1.5 }} />
            <Typography variant="body1" color="text.secondary" fontWeight={700}>
              Seleccioná un grado de Primaria o Secundaria para configurar sus fusiones
            </Typography>
          </Box>
        ) : (
          <Stack spacing={3}>
            <Grid container spacing={2}>
              {materiasOficiales.map((mat) => {
                const regla = fusionesMap.get(mat.grado_materia_id);
                const campoColor = getCampoColor(mat.campo_titulo);
                const esFusionada = Boolean(regla && regla.componentes.length > 0);

                return (
                  <Grid size={{ xs: 12, md: 6 }} key={mat.grado_materia_id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: '100%',
                        borderRadius: 3,
                        border: `1px solid ${esFusionada ? alpha(primary, 0.45) : borderLine}`,
                        borderLeft: `4px solid ${campoColor}`,
                        bgcolor: isDark
                          ? (esFusionada ? alpha(primary, 0.06) : alpha('#fff', 0.025))
                          : (esFusionada ? alpha(primary, 0.03) : '#fff'),
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          boxShadow: `0 6px 20px ${alpha(esFusionada ? primary : campoColor, 0.14)}`,
                        },
                      }}
                    >
                      <CardContent sx={{ p: 2.25, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="caption" fontWeight={800} sx={{ color: campoColor, fontSize: 10.5, letterSpacing: '0.04em' }}>
                              {mat.campo_titulo}
                            </Typography>
                            <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.3, mt: 0.25 }}>
                              {mat.nombre_oficial || mat.materia_nombre}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Código BD: {mat.materia_codigo} · {mat.materia_nombre}
                            </Typography>
                          </Box>

                          <Chip
                            size="small"
                            label={esFusionada ? 'Fusionada' : 'Directa (100%)'}
                            icon={esFusionada ? <MergeTypeRoundedIcon sx={{ fontSize: '14px !important' }} /> : undefined}
                            sx={{
                              flexShrink: 0,
                              fontWeight: 800,
                              fontSize: 10.5,
                              bgcolor: esFusionada ? alpha(primary, isDark ? 0.2 : 0.12) : alpha('#6b7280', 0.12),
                              color: esFusionada ? primary : 'text.secondary',
                              border: `1px solid ${esFusionada ? alpha(primary, 0.35) : 'transparent'}`,
                              '& .MuiChip-icon': { color: primary },
                            }}
                          />
                        </Box>

                        {esFusionada && regla && (
                          <Stack direction="row" flexWrap="wrap" gap={0.75}>
                            {regla.componentes.map((comp) => (
                              <Chip
                                key={comp.origen_gm_id}
                                size="small"
                                label={`${comp.origen_nombre} · ${comp.porcentaje}%`}
                                sx={{
                                  fontWeight: 700,
                                  fontSize: 11,
                                  bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.045),
                                }}
                              />
                            ))}
                          </Stack>
                        )}

                        <Box sx={{ mt: 'auto', pt: 0.5, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                          {esFusionada && (
                            <Button
                              size="small"
                              color="error"
                              variant="text"
                              startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />}
                              onClick={() => setConfirmEliminar({ destino: mat, aplicarNivel: false })}
                              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2 }}
                            >
                              Quitar
                            </Button>
                          )}
                          <Button
                            size="small"
                            variant={esFusionada ? 'outlined' : 'contained'}
                            startIcon={<SettingsRoundedIcon sx={{ fontSize: 16 }} />}
                            onClick={() => abrirConfiguracion(mat)}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 800,
                              borderRadius: 2,
                              ...(esFusionada
                                ? { borderColor: alpha(primary, 0.5), color: primary }
                                : { background: gradBg, color: isDark ? '#000' : '#fff' }),
                            }}
                          >
                            {esFusionada ? 'Editar fusión' : 'Configurar fusión'}
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* Materias de apoyo disponibles en este grado */}
            {materiasApoyo.length > 0 && (
              <Card elevation={0} sx={{ borderRadius: 3, border: `1px solid ${borderLine}`, bgcolor: isDark ? alpha('#fff', 0.02) : '#fafafa' }}>
                <CardContent sx={{ p: 2.25 }}>
                  <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>
                    Materias de apoyo asignadas a este grado ({materiasApoyo.length})
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {materiasApoyo.map((ap) => (
                      <Chip
                        key={ap.grado_materia_id}
                        size="small"
                        label={`${ap.materia_nombre} (${ap.materia_codigo})${ap.es_componente_externo ? ' · En uso' : ' · Independiente'}`}
                        sx={{
                          fontWeight: 700,
                          fontSize: 11.5,
                          bgcolor: ap.es_componente_externo ? alpha('#10b981', isDark ? 0.2 : 0.1) : alpha('#6b7280', 0.1),
                          color: ap.es_componente_externo ? '#10b981' : 'text.secondary',
                          border: `1px solid ${alpha(ap.es_componente_externo ? '#10b981' : '#6b7280', 0.3)}`,
                        }}
                      />
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Stack>
        )}

        {/* ══ MODAL DE CONFIGURACIÓN DE FUSIÓN ══ */}
        <Dialog
          open={modalOpen}
          onClose={() => !guardando && setModalOpen(false)}
          fullWidth
          maxWidth="md"
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
            <Box>
              <Typography variant="h6" fontWeight={900}>
                Configurar fusión de nota
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                Destino SIE: <strong>{materiaDestino?.nombre_oficial || materiaDestino?.materia_nombre}</strong> ({data?.grado?.nombre})
              </Typography>
            </Box>
            <IconButton size="small" onClick={() => !guardando && setModalOpen(false)}>
              <CloseRoundedIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2.5}>
              {/* Barra de progreso total 100% */}
              <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.75 }}>
                  <Typography variant="caption" fontWeight={800} color="text.secondary">
                    SUMA DE PONDERACIONES
                  </Typography>
                  <Chip
                    size="small"
                    icon={
                      Math.abs(sumaPorcentajes - 100) < 0.01
                        ? <CheckCircleRoundedIcon sx={{ fontSize: '14px !important' }} />
                        : <WarningAmberRoundedIcon sx={{ fontSize: '14px !important' }} />
                    }
                    label={`Total: ${sumaPorcentajes}%`}
                    color={Math.abs(sumaPorcentajes - 100) < 0.01 ? 'success' : 'error'}
                    sx={{ fontWeight: 800 }}
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, Math.max(0, sumaPorcentajes))}
                  color={Math.abs(sumaPorcentajes - 100) < 0.01 ? 'success' : 'error'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              {hayDuplicados && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  No se puede repetir la misma materia componente en una regla.
                </Alert>
              )}

              {/* Filas de componentes */}
              <Stack spacing={1.25}>
                {componentesDraft.map((comp, idx) => (
                  <Grid container spacing={1.25} alignItems="center" key={idx}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        label={`Materia componente ${idx + 1}`}
                        value={comp.origen_gm_id}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : Number(e.target.value);
                          setComponentesDraft((prev) => prev.map((it, i) => (i === idx ? { ...it, origen_gm_id: val } : it)));
                        }}
                      >
                        {(data?.materiasGrado ?? []).map((m) => (
                          <MenuItem key={m.grado_materia_id} value={m.grado_materia_id}>
                            {m.materia_nombre} ({m.materia_codigo}){!m.es_oficial_sie ? ' · Apoyo' : ''}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 5, sm: 2.5 }}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Peso (%)"
                        inputProps={{ min: 1, max: 100, step: 1 }}
                        value={comp.porcentaje}
                        onChange={(e) => {
                          const val = e.target.value;
                          setComponentesDraft((prev) => prev.map((it, i) => (i === idx ? { ...it, porcentaje: val } : it)));
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 5, sm: 2.5 }}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Nota prueba"
                        inputProps={{ min: 0, max: 100, step: 1 }}
                        value={comp.notaSimulada}
                        onChange={(e) => {
                          const val = e.target.value;
                          setComponentesDraft((prev) => prev.map((it, i) => (i === idx ? { ...it, notaSimulada: val } : it)));
                        }}
                      />
                    </Grid>
                    <Grid size={{ xs: 2, sm: 1 }} sx={{ textAlign: 'center' }}>
                      <IconButton
                        size="small"
                        color="error"
                        disabled={componentesDraft.length <= 2}
                        onClick={() => handleQuitarComponente(idx)}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                ))}
              </Stack>

              <Box>
                <Button
                  size="small"
                  startIcon={<AddRoundedIcon />}
                  onClick={handleAgregarComponente}
                  sx={{ textTransform: 'none', fontWeight: 700, color: primary }}
                >
                  Agregar otra materia componente
                </Button>
              </Box>

              {/* Simulador rápido */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: alpha(primary, isDark ? 0.1 : 0.06),
                  border: `1px solid ${alpha(primary, 0.25)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CalculateRoundedIcon sx={{ color: primary }} />
                  <Typography variant="body2" fontWeight={700}>
                    Resultado simulado para SIE y Libreta:
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight={900} sx={{ color: primary }}>
                  {notaSimuladaFinal !== null ? `${notaSimuladaFinal} pts` : '—'}
                </Typography>
              </Box>

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={aplicarANivel}
                    onChange={(e) => setAplicarANivel(e.target.checked)}
                    color="warning"
                  />
                }
                label={
                  <Typography variant="body2" fontWeight={600}>
                    Aplicar esta misma regla a <strong>todos los grados</strong> de {data?.grado?.nivel_nombre}
                  </Typography>
                }
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={() => setModalOpen(false)}
              disabled={guardando}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              onClick={handleGuardar}
              disabled={!esDraftValido || guardando}
              startIcon={guardando ? <CircularProgress size={16} /> : <CheckCircleRoundedIcon />}
              sx={{
                textTransform: 'none',
                fontWeight: 800,
                borderRadius: 2,
                background: gradBg,
                color: isDark ? '#000' : '#fff',
              }}
            >
              {guardando ? 'Guardando...' : 'Guardar regla'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ══ MODAL CONFIRMAR ELIMINACIÓN ══ */}
        <Dialog
          open={Boolean(confirmEliminar)}
          onClose={() => !eliminando && setConfirmEliminar(null)}
          maxWidth="xs"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle sx={{ fontWeight: 900 }}>Quitar regla de fusión</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              ¿Seguro que querés volver <strong>{confirmEliminar?.destino.nombre_oficial || confirmEliminar?.destino.materia_nombre}</strong> a evaluación directa (100% su propia nota)? Las notas reales de los docentes no se borrarán.
            </Typography>
            <FormControlLabel
              control={
                <Switch
                  checked={Boolean(confirmEliminar?.aplicarNivel)}
                  onChange={(e) =>
                    setConfirmEliminar((prev) => (prev ? { ...prev, aplicarNivel: e.target.checked } : null))
                  }
                  color="error"
                />
              }
              label={
                <Typography variant="body2" fontWeight={600}>
                  Quitar también en todos los grados de {data?.grado?.nivel_nombre}
                </Typography>
              }
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setConfirmEliminar(null)} disabled={eliminando} sx={{ textTransform: 'none' }}>
              Cancelar
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleEliminar}
              disabled={eliminando}
              sx={{ textTransform: 'none', fontWeight: 800, borderRadius: 2 }}
            >
              {eliminando ? 'Quitando...' : 'Quitar regla'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
