'use client';
// client/src/app/dashboard/admin/fusion-materias/page.tsx
// Panel Admin: Configuración de Fusión y Ponderación de Materias para SIE y Libreta Escolar.
// Diseño visual basado en el módulo Reserva de Cupos.

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  Fade,
  ToggleButtonGroup,
  ToggleButton,
  alpha,
  Grid,
  Chip,
  Snackbar,
  Alert,
  TextField,
  MenuItem,
  Skeleton,
} from '@mui/material';
import {
  MergeTypeRounded as MergeTypeRoundedIcon,
  ViewModule as ViewModuleIcon,
  TableRows as TableRowsIcon,
  Add as AddIcon,
  RefreshRounded as RefreshRoundedIcon,
  InfoOutlined as InfoOutlinedIcon,
  School as SchoolIcon,
  CheckCircle as CheckCircleIcon,
  ExtensionRounded as ExtensionRoundedIcon,
  ListAlt as ListAltIcon,
  CalculateRounded as CalculateRoundedIcon,
  CalendarMonthRounded as CalendarMonthRoundedIcon,
  LayersRounded as LayersRoundedIcon,
} from '@mui/icons-material';

import academicosService, {
  PeriodoAcademico,
  NivelAcademico,
  Grado,
} from '@/services/academicos';
import {
  getFusionesPorGrado,
  FusionPorGradoResponse,
  MateriaGradoFusion,
  FusionRegla,
} from '@/services/materiaFusionService';

import {
  StatCard,
  bounce,
  getCampoColor,
  getCampoCorto,
  usePalette,
} from '@/components/fusionMaterias/common';
import { MallaOficialTab } from '@/components/fusionMaterias/MallaOficialTab';
import { ReglasActivasTab } from '@/components/fusionMaterias/ReglasActivasTab';
import { MateriasApoyoTab } from '@/components/fusionMaterias/MateriasApoyoTab';
import { SimuladorFusionTab } from '@/components/fusionMaterias/SimuladorFusionTab';
import { ModalConfigurarFusion } from '@/components/fusionMaterias/ModalConfigurarFusion';
import { ModalEliminarFusion } from '@/components/fusionMaterias/ModalEliminarFusion';
import { ModalGuiaFusion } from '@/components/fusionMaterias/ModalGuiaFusion';

function extractArray<T>(res: unknown, keys: string[]): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === 'object') {
    const obj = res as Record<string, unknown>;
    const nested = obj.data as Record<string, unknown> | undefined;
    for (const k of keys) {
      if (nested && Array.isArray(nested[k])) return nested[k] as T[];
      if (Array.isArray(obj[k])) return obj[k] as T[];
    }
    if (Array.isArray(obj.data)) return obj.data as T[];
  }
  return [];
}

export default function FusionMateriasPage() {
  const { isDark, gold: accentColor, gradBg } = usePalette();

  // 0: Malla Oficial SIE, 1: Reglas Activas, 2: Materias de Apoyo, 3: Simulador SIE
  const [activeTab, setActiveTab] = useState(0);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Catálogos
  const [periodos, setPeriodos] = useState<PeriodoAcademico[]>([]);
  const [niveles, setNiveles] = useState<NivelAcademico[]>([]);
  const [grados, setGrados] = useState<Grado[]>([]);

  // Contexto académico seleccionado
  const [periodoId, setPeriodoId] = useState<number | ''>('');
  const [nivelId, setNivelId] = useState<number | ''>('');
  const [gradoId, setGradoId] = useState<number | ''>('');

  // Filtros Tab 0
  const [searchTerm, setSearchTerm] = useState('');
  const [campoFilter, setCampoFilter] = useState('');
  const [modalidadFilter, setModalidadFilter] = useState('');

  // Simulador target
  const [simuladorReglaId, setSimuladorReglaId] = useState<number | ''>('');

  // Datos
  const [data, setData] = useState<FusionPorGradoResponse | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingData, setLoadingData] = useState(false);

  // Modales
  const [modalOpen, setModalOpen] = useState(false);
  const [destinoSeleccionado, setDestinoSeleccionado] = useState<MateriaGradoFusion | null>(null);
  const [apoyoSeleccionado, setApoyoSeleccionado] = useState<MateriaGradoFusion | null>(null);
  const [confirmEliminar, setConfirmEliminar] = useState<MateriaGradoFusion | null>(null);
  const [guiaOpen, setGuiaOpen] = useState(false);

  // Snackbar estilo Reserva de Cupos
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const showSnackbar = useCallback(
    (message: string, severity: 'success' | 'error' | 'info' | 'warning' = 'success') => {
      setSnackbar({ open: true, message, severity });
    },
    []
  );

  // Cargar períodos y niveles (excluyendo Inicial cualitativo)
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
        const nList = extractArray<NivelAcademico>(nRes, ['niveles', 'nivelesAcademicos']).filter(
          (n) => !n.nombre.toLowerCase().includes('inicial')
        );

        setPeriodos(pList);
        setNiveles(nList);

        const activo = pList.find((p) => p.activo) ?? pList[0];
        if (activo) setPeriodoId(activo.id);
        if (nList[0]) setNivelId(nList[0].id);
      } catch {
        if (mounted) {
          showSnackbar('Error al cargar períodos y niveles académicos', 'error');
        }
      } finally {
        if (mounted) setLoadingInit(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [showSnackbar]);

  // Cargar grados al cambiar nivel
  useEffect(() => {
    if (!nivelId) {
      setGrados([]);
      setGradoId('');
      return;
    }
    let mounted = true;
    academicosService
      .listarGrados({ nivel_academico_id: Number(nivelId), activo: true })
      .then((res) => {
        if (!mounted) return;
        const gList = extractArray<Grado>(res, ['grados']).sort((a, b) => a.orden - b.orden);
        setGrados(gList);
        setGradoId(gList[0]?.id ?? '');
      })
      .catch(() => {
        if (mounted) {
          showSnackbar('Error al cargar los grados del nivel', 'error');
        }
      });
    return () => {
      mounted = false;
    };
  }, [nivelId, showSnackbar]);

  const cargarFusiones = useCallback(async () => {
    if (!gradoId || !periodoId) {
      setData(null);
      return;
    }
    setLoadingData(true);
    try {
      const res = await getFusionesPorGrado(Number(gradoId), Number(periodoId));
      setData(res);
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al cargar la configuración de fusiones';
      showSnackbar(msg, 'error');
      setData(null);
    } finally {
      setLoadingData(false);
    }
  }, [gradoId, periodoId, showSnackbar]);

  useEffect(() => {
    cargarFusiones();
  }, [cargarFusiones]);

  const fusionesMap = useMemo(() => {
    const map = new Map<number, FusionRegla>();
    for (const f of data?.fusiones ?? []) {
      map.set(f.destino_gm_id, f);
    }
    return map;
  }, [data]);

  const materiasGrado = useMemo(() => data?.materiasGrado ?? [], [data]);
  const fusiones = useMemo(() => data?.fusiones ?? [], [data]);

  const materiasOficiales = useMemo(
    () => materiasGrado.filter((m) => m.es_oficial_sie),
    [materiasGrado]
  );

  const materiasApoyo = useMemo(
    () => materiasGrado.filter((m) => !m.es_oficial_sie),
    [materiasGrado]
  );

  const apoyoEnUso = useMemo(
    () =>
      materiasApoyo.filter((ap) => {
        if (ap.es_componente_externo) return true;
        return fusiones.some((regla) =>
          regla.componentes.some(
            (c) => c.origen_gm_id === ap.grado_materia_id && c.origen_gm_id !== regla.destino_gm_id
          )
        );
      }).length,
    [materiasApoyo, fusiones]
  );

  const apoyoSinUso = Math.max(0, materiasApoyo.length - apoyoEnUso);

  // Distribución por campos de saberes (solo oficiales)
  const distribucionCampos = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of materiasOficiales) {
      const key = m.campo_titulo || 'General';
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([titulo, count]) => ({
      titulo,
      corto: getCampoCorto(titulo),
      color: getCampoColor(titulo),
      count,
    }));
  }, [materiasOficiales]);

  const periodoActual = useMemo(() => periodos.find((p) => p.id === periodoId), [periodos, periodoId]);
  const nivelActual = useMemo(() => niveles.find((n) => n.id === nivelId), [niveles, nivelId]);
  const gradoActual = useMemo(() => grados.find((g) => g.id === gradoId), [grados, gradoId]);

  const totalOficiales = materiasOficiales.length;
  const totalFusionadas = fusiones.length;
  const totalDirectas = Math.max(0, totalOficiales - totalFusionadas);

  // Handlers
  const abrirNuevaFusion = () => {
    setDestinoSeleccionado(null);
    setApoyoSeleccionado(null);
    setModalOpen(true);
  };

  const abrirConfigurarDestino = (mat: MateriaGradoFusion) => {
    setDestinoSeleccionado(mat);
    setApoyoSeleccionado(null);
    setModalOpen(true);
  };

  const abrirFusionarApoyo = (apoyo: MateriaGradoFusion) => {
    setDestinoSeleccionado(null);
    setApoyoSeleccionado(apoyo);
    setModalOpen(true);
  };

  const handleSimular = (destinoGmId: number) => {
    setSimuladorReglaId(destinoGmId);
    setActiveTab(3);
  };

  const selectSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
      bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
      '& fieldset': { borderColor: alpha(isDark ? '#fff' : '#000', 0.1) },
      '&:hover fieldset': { borderColor: alpha(accentColor, 0.4) },
      '&.Mui-focused fieldset': { borderColor: accentColor },
    },
  };

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        <Fade in timeout={500}>
          <Box sx={{ mb: 4 }}>
            {/* ══ HEADER PRINCIPAL (Estilo exacto Reserva de Cupos) ══ */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 2, md: 0 },
                mb: 3,
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <MergeTypeRoundedIcon
                    sx={{
                      color: accentColor,
                      fontSize: 38,
                      animation: `${bounce} 1.5s infinite`,
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      fontWeight: 800,
                      background: gradBg,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Fusión de Materias SIE
                  </Typography>
                </Box>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontWeight: 500, letterSpacing: 0.3, mt: 0.5 }}
                >
                  Configurá reglas de ponderación entre materias de apoyo y áreas oficiales del SIE sin sobrescribir las notas de los docentes.
                </Typography>
              </Box>

              {/* DERECHA: BOTONES DE ACCIÓN RÁPIDA */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1.5,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  width: { xs: '100%', md: 'auto' },
                  justifyContent: { xs: 'flex-start', md: 'flex-end' },
                }}
              >
                <Button
                  variant="outlined"
                  startIcon={<InfoOutlinedIcon sx={{ fontSize: 18 }} />}
                  onClick={() => setGuiaOpen(true)}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.2,
                    py: 1,
                    borderColor: alpha(accentColor, 0.4),
                    color: accentColor,
                    '&:hover': {
                      borderColor: accentColor,
                      bgcolor: alpha(accentColor, 0.1),
                    },
                  }}
                >
                  Cómo funciona
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<RefreshRoundedIcon sx={{ fontSize: 18 }} />}
                  onClick={cargarFusiones}
                  disabled={loadingData || !gradoId}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 700,
                    textTransform: 'none',
                    px: 2.2,
                    py: 1,
                    borderColor: alpha('#10b981', 0.45),
                    color: '#10b981',
                    '&:hover': {
                      borderColor: '#10b981',
                      bgcolor: alpha('#10b981', 0.1),
                    },
                  }}
                >
                  Recargar
                </Button>

                {activeTab === 0 && (
                  <ToggleButtonGroup
                    value={viewMode}
                    exclusive
                    onChange={(_, newMode) => newMode && setViewMode(newMode)}
                    size="small"
                    sx={{
                      borderRadius: '12px',
                      bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                      border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                      p: 0.3,
                      '& .MuiToggleButton-root': {
                        borderRadius: '10px !important',
                        border: 'none',
                        px: 1.8,
                        py: 0.7,
                        fontWeight: 700,
                        textTransform: 'none',
                        fontSize: '0.82rem',
                        color: 'text.secondary',
                        '&.Mui-selected': {
                          background: gradBg,
                          color: isDark ? '#000' : '#fff',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        },
                      },
                    }}
                  >
                    <ToggleButton value="cards">
                      <ViewModuleIcon sx={{ fontSize: 19, mr: 0.6 }} />
                      Tarjetas
                    </ToggleButton>
                    <ToggleButton value="table">
                      <TableRowsIcon sx={{ fontSize: 19, mr: 0.6 }} />
                      Tabla
                    </ToggleButton>
                  </ToggleButtonGroup>
                )}

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={abrirNuevaFusion}
                  disabled={!gradoId || totalOficiales === 0}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 800,
                    textTransform: 'none',
                    px: 3,
                    py: 1.1,
                    background: gradBg,
                    color: isDark ? '#000' : '#fff',
                    boxShadow: isDark
                      ? '0 4px 14px rgba(250, 204, 21, 0.4)'
                      : '0 4px 14px rgba(2, 136, 209, 0.4)',
                    '&:hover': {
                      background: isDark
                        ? 'linear-gradient(135deg, #eab308 0%, #d97706 100%)'
                        : 'linear-gradient(135deg, #0277bd 0%, #014377 100%)',
                    },
                  }}
                >
                  Nueva Fusión
                </Button>
              </Box>
            </Box>

            {/* ══ BARRA DE CONTEXTO ACADÉMICO (Gestión · Nivel · Grado) ══ */}
            <Box
              sx={{
                p: { xs: 2, md: 2.5 },
                mb: 3,
                borderRadius: '18px',
                bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                boxShadow: isDark
                  ? '0 4px 20px rgba(0,0,0,0.2)'
                  : '0 4px 20px rgba(0,0,0,0.03)',
              }}
            >
              {loadingInit ? (
                <Grid container spacing={2}>
                  {[1, 2, 3].map((i) => (
                    <Grid size={{ xs: 12, sm: 4 }} key={i}>
                      <Skeleton variant="rounded" height={42} sx={{ borderRadius: '14px' }} />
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
                      InputProps={{
                        startAdornment: (
                          <CalendarMonthRoundedIcon sx={{ color: accentColor, fontSize: 19, mr: 1 }} />
                        ),
                      }}
                      sx={selectSx}
                    >
                      {periodos.map((p) => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.nombre}
                          {p.activo ? ' (Activa)' : ''}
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
                      onChange={(e) => {
                        setNivelId(Number(e.target.value));
                        setCampoFilter('');
                      }}
                      InputProps={{
                        startAdornment: (
                          <LayersRoundedIcon sx={{ color: '#3b82f6', fontSize: 19, mr: 1 }} />
                        ),
                      }}
                      sx={selectSx}
                    >
                      {niveles.map((n) => (
                        <MenuItem key={n.id} value={n.id}>
                          {n.nombre}
                        </MenuItem>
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
                      onChange={(e) => {
                        setGradoId(Number(e.target.value));
                        setCampoFilter('');
                      }}
                      disabled={grados.length === 0}
                      InputProps={{
                        startAdornment: (
                          <SchoolIcon sx={{ color: '#10b981', fontSize: 19, mr: 1 }} />
                        ),
                      }}
                      sx={selectSx}
                    >
                      {grados.map((g) => (
                        <MenuItem key={g.id} value={g.id}>
                          {g.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>
                </Grid>
              )}
            </Box>

            {/* ══ 4 TARJETAS DE ESTADÍSTICAS (Estilo exacto Reserva de Cupos) ══ */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  title="Materias Oficiales SIE"
                  value={loadingData || loadingInit ? '...' : totalOficiales}
                  icon={<SchoolIcon />}
                  color={accentColor}
                  subtitle={`Malla oficial de ${gradoActual?.nombre || 'grado'}`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  title="Reglas de Fusión"
                  value={loadingData || loadingInit ? '...' : totalFusionadas}
                  icon={<MergeTypeRoundedIcon />}
                  color="#10b981"
                  subtitle="Materias con ponderación activa"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  title="Evaluación Directa"
                  value={loadingData || loadingInit ? '...' : totalDirectas}
                  icon={<CheckCircleIcon />}
                  color="#3b82f6"
                  subtitle="100% nota del docente"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <StatCard
                  title="Materias de Apoyo"
                  value={loadingData || loadingInit ? '...' : materiasApoyo.length}
                  icon={<ExtensionRoundedIcon />}
                  color={apoyoSinUso > 0 ? '#f59e0b' : '#10b981'}
                  subtitle={
                    materiasApoyo.length === 0
                      ? 'Sin materias optativas'
                      : `${apoyoEnUso} integradas · ${apoyoSinUso} independientes`
                  }
                />
              </Grid>
            </Grid>

            {/* ══ SUB-BARRA DISTRIBUCIÓN POR CAMPOS (Espejo Distribución Académica) ══ */}
            <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                Distribución por Campos:
              </Typography>
              {distribucionCampos.map((campo) => {
                const seleccionado = campoFilter === campo.titulo;
                return (
                  <Chip
                    key={campo.titulo}
                    size="small"
                    clickable
                    onClick={() => {
                      setCampoFilter((prev) => (prev === campo.titulo ? '' : campo.titulo));
                      setActiveTab(0);
                    }}
                    label={`${campo.corto.split(' ')[0]}: ${campo.count}`}
                    sx={{
                      fontWeight: 700,
                      bgcolor: seleccionado ? campo.color : alpha(campo.color, 0.12),
                      color: seleccionado ? '#fff' : campo.color,
                      border: `1px solid ${alpha(campo.color, seleccionado ? 1 : 0.28)}`,
                      transition: 'all 0.2s ease',
                    }}
                  />
                );
              })}
              <Box sx={{ flexGrow: 1 }} />
              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                Total materias en grado: <strong>{materiasGrado.length}</strong> ({totalOficiales} oficiales · {materiasApoyo.length} apoyo)
              </Typography>
            </Box>

            {/* ══ PESTAÑAS CON BADGES PILL (Estilo exacto Reserva de Cupos) ══ */}
            <Fade in timeout={450}>
              <Box sx={{ mb: 3 }}>
                <Tabs
                  value={activeTab}
                  onChange={(_, v: number) => setActiveTab(v)}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                  sx={{
                    background: gradBg,
                    borderRadius: '16px',
                    p: { xs: 0.6, md: 0.9 },
                    minHeight: { xs: 40, md: 48 },
                    boxShadow: isDark
                      ? '0 6px 22px rgba(250, 204, 21, 0.28)'
                      : '0 6px 22px rgba(2, 136, 209, 0.28)',
                    '& .MuiTabs-flexContainer': {
                      flexWrap: 'nowrap',
                      gap: 0.6,
                    },
                    '& .MuiTabs-scrollButtons': {
                      color: isDark ? '#000' : '#fff',
                      width: { xs: 28, md: 40 },
                      flexShrink: 0,
                      '&.Mui-disabled': { opacity: 0.3 },
                    },
                    '& .MuiTab-root': {
                      borderRadius: '12px',
                      textTransform: 'none',
                      fontWeight: 700,
                      minWidth: 'max-content',
                      flexShrink: 0,
                      minHeight: { xs: 38, md: 44 },
                      fontSize: { xs: '0.8rem', md: '0.9rem' },
                      whiteSpace: 'nowrap',
                      color: isDark ? alpha('#000', 0.72) : alpha('#fff', 0.85),
                      px: { xs: 2, md: 2.8 },
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        color: isDark ? '#000' : '#fff',
                        bgcolor: isDark ? alpha('#000', 0.1) : alpha('#fff', 0.12),
                      },
                    },
                    '& .Mui-selected': {
                      color: `${isDark ? '#000' : '#fff'} !important`,
                      bgcolor: isDark ? alpha('#000', 0.2) : alpha('#fff', 0.24),
                      boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                    },
                    '& .MuiTabs-indicator': {
                      backgroundColor: isDark ? '#000' : '#fff',
                      height: 3,
                      borderRadius: '3px 3px 0 0',
                    },
                  }}
                >
                  <Tab
                    icon={<ListAltIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <span>Malla Oficial SIE</span>
                        <Box
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            bgcolor: isDark ? alpha('#000', 0.25) : alpha('#fff', 0.25),
                            color: isDark ? '#000' : '#fff',
                            borderRadius: '20px',
                            px: 0.9,
                            py: 0.1,
                          }}
                        >
                          {totalOficiales}
                        </Box>
                      </Box>
                    }
                  />
                  <Tab
                    icon={<MergeTypeRoundedIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <span>Reglas Activas</span>
                        <Box
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            bgcolor:
                              totalFusionadas > 0
                                ? '#10b981'
                                : isDark
                                  ? alpha('#000', 0.25)
                                  : alpha('#fff', 0.25),
                            color:
                              totalFusionadas > 0
                                ? '#ffffff'
                                : isDark
                                  ? '#000'
                                  : '#fff',
                            borderRadius: '20px',
                            px: 0.9,
                            py: 0.1,
                            boxShadow: totalFusionadas > 0 ? '0 2px 6px rgba(16, 185, 129, 0.4)' : 'none',
                          }}
                        >
                          {totalFusionadas}
                        </Box>
                      </Box>
                    }
                  />
                  <Tab
                    icon={<ExtensionRoundedIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <span>Materias de Apoyo</span>
                        <Box
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            bgcolor:
                              apoyoSinUso > 0
                                ? '#f59e0b'
                                : isDark
                                  ? alpha('#000', 0.25)
                                  : alpha('#fff', 0.25),
                            color:
                              apoyoSinUso > 0
                                ? '#ffffff'
                                : isDark
                                  ? '#000'
                                  : '#fff',
                            borderRadius: '20px',
                            px: 0.9,
                            py: 0.1,
                            boxShadow: apoyoSinUso > 0 ? '0 2px 6px rgba(245, 158, 11, 0.4)' : 'none',
                          }}
                        >
                          {materiasApoyo.length}
                        </Box>
                      </Box>
                    }
                  />
                  <Tab
                    icon={<CalculateRoundedIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                    iconPosition="start"
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                        <span>Simulador SIE</span>
                        <Box
                          sx={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            bgcolor: isDark ? alpha('#000', 0.25) : alpha('#fff', 0.25),
                            color: isDark ? '#000' : '#fff',
                            borderRadius: '20px',
                            px: 0.9,
                            py: 0.1,
                          }}
                        >
                          Estricto
                        </Box>
                      </Box>
                    }
                  />
                </Tabs>
              </Box>
            </Fade>

            {/* ══ CONTENIDO DE TABS ══ */}
            {activeTab === 0 && (
              <MallaOficialTab
                materiasOficiales={materiasOficiales}
                fusionesMap={fusionesMap}
                isLoading={loadingData || loadingInit}
                viewMode={viewMode}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                campoFilter={campoFilter}
                setCampoFilter={setCampoFilter}
                modalidadFilter={modalidadFilter}
                setModalidadFilter={setModalidadFilter}
                periodoNombre={periodoActual?.nombre}
                onConfigure={abrirConfigurarDestino}
                onDelete={(mat) => setConfirmEliminar(mat)}
                onSimular={handleSimular}
              />
            )}

            {activeTab === 1 && (
              <ReglasActivasTab
                fusiones={fusiones}
                materiasOficiales={materiasOficiales}
                isLoading={loadingData || loadingInit}
                onRefresh={cargarFusiones}
                onNuevaFusion={abrirNuevaFusion}
                onEdit={abrirConfigurarDestino}
                onDelete={(mat) => setConfirmEliminar(mat)}
                onSimular={handleSimular}
              />
            )}

            {activeTab === 2 && (
              <MateriasApoyoTab
                materiasApoyo={materiasApoyo}
                fusiones={fusiones}
                materiasOficiales={materiasOficiales}
                isLoading={loadingData || loadingInit}
                onFusionarApoyo={abrirFusionarApoyo}
                onEditarReglaDestino={abrirConfigurarDestino}
              />
            )}

            {activeTab === 3 && (
              <SimuladorFusionTab
                fusiones={fusiones}
                materiasOficiales={materiasOficiales}
                reglaInicialId={simuladorReglaId}
                onNuevaFusion={abrirNuevaFusion}
              />
            )}
          </Box>
        </Fade>

        {/* ══ MODALES ══ */}
        <ModalConfigurarFusion
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          periodoId={periodoId}
          gradoId={gradoId}
          gradoNombre={data?.grado?.nombre || gradoActual?.nombre}
          nivelNombre={data?.grado?.nivel_nombre || nivelActual?.nombre}
          materiasGrado={materiasGrado}
          materiasOficiales={materiasOficiales}
          materiasApoyo={materiasApoyo}
          fusionesMap={fusionesMap}
          materiaDestinoInicial={destinoSeleccionado}
          materiaApoyoInicial={apoyoSeleccionado}
          onSaved={cargarFusiones}
          onNotify={showSnackbar}
        />

        <ModalEliminarFusion
          open={Boolean(confirmEliminar)}
          destino={confirmEliminar}
          periodoId={periodoId}
          gradoId={gradoId}
          nivelNombre={data?.grado?.nivel_nombre || nivelActual?.nombre}
          onClose={() => setConfirmEliminar(null)}
          onDeleted={cargarFusiones}
          onNotify={showSnackbar}
        />

        <ModalGuiaFusion open={guiaOpen} onClose={() => setGuiaOpen(false)} />

        {/* ══ SNACKBAR FEEDBACK (Estilo exacto Reserva de Cupos) ══ */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          TransitionComponent={Fade}
        >
          <Alert
            onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
            severity={snackbar.severity}
            variant="filled"
            sx={{
              width: '100%',
              borderRadius: '12px',
              fontWeight: 600,
              fontSize: '0.9rem',
              boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
              alignItems: 'center',
              bgcolor: snackbar.severity === 'success' ? '#10b981' : undefined,
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}
