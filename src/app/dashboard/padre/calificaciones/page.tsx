'use client';
// app/dashboard/padre/calificaciones/page.tsx
// Vista principal: Libreta Escolar Electrónica (Inicial, Primaria y Secundaria).
// Botón "Ver en detalle" despliega las cards por trimestre con dimensiones
// SER/SABER/HACER/AUTOEVALUACIÓN e indicadores de lista de cotejo (Inicial).

import React, { useCallback, useState } from 'react';
import {
  Box, Container, Typography, Fade, Chip, Skeleton,
  useTheme, alpha, IconButton, Tooltip, Avatar, Button, CircularProgress,
} from '@mui/material';
import { keyframes } from '@mui/system';
import { toast } from 'react-hot-toast';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import ChildCareRoundedIcon from '@mui/icons-material/ChildCareRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';

import VistaLibretaEscolar from '@/components/padre/notas/VistaLibretaEscolar';
import BoletinNotas from '@/components/padre/notas/BoletinNotas';
import BoletinCualitativoInicial from '@/components/padre/notas/BoletinCualitativoInicial';
import { useHijosDelPadre } from '@/hooks/usePadreAsistencia';
import {
  usePeriodosEvaluacion,
  useBoletinNotas,
  useLibretaPadre,
} from '@/hooks/usePadreNotas';
import { descargarLibretaPadre } from '@/services/padreNotasService';
import type { HijoInfo } from '@/types/padreAsistenciaTypes';
import type { PeriodoEvaluacion } from '@/types/padreNotasTypes';

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

const fadeSlideUp = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
`;

// ─── Paleta — misma lógica dual que financiero/seguimiento ─────────────────
const usePalette = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const primary = isDark ? '#facc15' : '#0288d1';
  const primaryEnd = isDark ? '#f59e0b' : '#01579b';
  const gradBg = `linear-gradient(135deg, ${primary} 0%, ${primaryEnd} 100%)`;
  return { isDark, primary, primaryEnd, gradBg };
};

// ──────────────────────────────────────────────
// SELECTOR DE HIJO
// ──────────────────────────────────────────────
const SelectorHijo: React.FC<{
  hijos: HijoInfo[];
  hijoActivo: HijoInfo | null;
  onChange: (h: HijoInfo) => void;
  isLoading: boolean;
  isDark: boolean;
  primary: string;
}> = ({ hijos, hijoActivo, onChange, isLoading, isDark, primary }) => {
  if (isLoading) return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {[1, 2].map(i => (
        <Skeleton key={i} variant="rounded" width={150} height={38} sx={{ borderRadius: 2.5 }} />
      ))}
    </Box>
  );

  if (hijos.length <= 1) return null;

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {hijos.map(hijo => {
        const activo = hijo.estudiante_id === hijoActivo?.estudiante_id;
        const iniciales = `${hijo.nombres?.charAt(0) ?? ''}${hijo.apellidos?.charAt(0) ?? ''}`.toUpperCase();
        return (
          <Box
            key={hijo.estudiante_id}
            onClick={() => onChange(hijo)}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1,
              px: 1.5, py: 0.75, borderRadius: 2.5, cursor: 'pointer',
              transition: 'all 0.2s ease',
              border: `2px solid ${activo ? primary : alpha(isDark ? '#fff' : '#000', 0.1)}`,
              bgcolor: activo
                ? alpha(primary, isDark ? 0.15 : 0.08)
                : alpha(isDark ? '#fff' : '#000', 0.04),
              '&:hover': {
                borderColor: primary,
                bgcolor: alpha(primary, isDark ? 0.12 : 0.06),
              },
            }}
          >
            <Avatar sx={{
              width: 26, height: 26, fontSize: '0.65rem', fontWeight: 800,
              bgcolor: activo ? primary : alpha(primary, 0.2),
              color: activo ? (isDark ? '#000' : '#fff') : primary,
            }}>
              {iniciales}
            </Avatar>
            <Box>
              <Typography variant="caption" fontWeight={700} sx={{ color: activo ? primary : 'text.primary', display: 'block', lineHeight: 1.2 }}>
                {hijo.nombres.split(' ')[0]} {hijo.apellidos.split(' ')[0]}
              </Typography>
              {hijo.grado_nombre && (
                <Typography variant="caption" sx={{ fontSize: '0.6rem', color: 'text.secondary', lineHeight: 1 }}>
                  {hijo.grado_nombre}
                </Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

// ──────────────────────────────────────────────
// SELECTOR DE TRIMESTRE (solo en modo detalle)
// ──────────────────────────────────────────────
const SelectorTrimestre: React.FC<{
  periodos: PeriodoEvaluacion[];
  periodoIdActivo: number | null;
  onChange: (periodoId: number) => void;
  isLoading: boolean;
  isDark: boolean;
  primary: string;
  gradBg: string;
}> = ({ periodos, periodoIdActivo, onChange, isLoading, isDark, primary, gradBg }) => {
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[1, 2, 3].map(i => <Skeleton key={i} variant="rounded" width={130} height={34} sx={{ borderRadius: 2.5 }} />)}
      </Box>
    );
  }

  const periodosOrdenados = [...periodos].sort((a, b) => a.orden - b.orden);

  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {periodosOrdenados.map(p => {
        const activo = periodoIdActivo === p.id;
        return (
          <Chip
            key={p.id}
            label={p.nombre}
            onClick={() => onChange(p.id)}
            sx={{
              height: 34,
              fontWeight: 700,
              fontSize: 13,
              borderRadius: 2.5,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              ...(activo
                ? { background: gradBg, color: isDark ? '#000' : '#fff', boxShadow: `0 4px 12px ${alpha(primary, 0.35)}`, border: 'none' }
                : { bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.04), color: 'text.secondary', border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.08)}`, '&:hover': { bgcolor: alpha(primary, isDark ? 0.15 : 0.08), color: primary } }),
            }}
          />
        );
      })}
    </Box>
  );
};

// ──────────────────────────────────────────────
// PÁGINA
// ──────────────────────────────────────────────
export default function PadreNotasPage() {
  const { isDark, primary, gradBg } = usePalette();

  const { hijos, hijoActivo, setHijoActivo, isLoading: loadingHijo } = useHijosDelPadre();
  const { periodos, periodoActivo, setPeriodoActivo, isLoading: loadingPeriodos } =
    usePeriodosEvaluacion(hijoActivo);

  // Vista por defecto: Libreta Escolar (false) | Detalle por dimensiones/indicadores (true)
  const [vistaDetalle, setVistaDetalle] = useState(false);
  const [periodoDetalleId, setPeriodoDetalleId] = useState<number | null>(null);
  const [descargandoLibreta, setDescargandoLibreta] = useState(false);

  const esInicial = hijoActivo?.nivel_nombre?.toLowerCase().includes('inicial') ?? false;

  // Vista principal: Libreta Escolar Electrónica
  const {
    libreta,
    isLoading: loadingLibreta,
    refrescar: refrescarLibreta,
  } = useLibretaPadre(hijoActivo?.matricula_id ?? null);

  // Sincronizar trimestre seleccionado al entrar a vista detalle o cambiar de hijo
  React.useEffect(() => {
    if (periodos.length === 0) return;
    if (!periodoDetalleId || !periodos.some(p => p.id === periodoDetalleId)) {
      const ordenados = [...periodos].sort((a, b) => a.orden - b.orden);
      setPeriodoDetalleId(periodoActivo?.id ?? ordenados[0]?.id ?? null);
    }
  }, [periodos, periodoActivo, periodoDetalleId]);

  // Detalle por trimestre (solo se consulta cuando el padre activa "Ver en detalle" en Primaria/Secundaria)
  const {
    boletin,
    isLoading: loadingBoletin,
    aprobadas,
    reprobadas,
    sinNota,
    promedio,
    refrescar: refrescarBoletin,
  } = useBoletinNotas(
    vistaDetalle && !esInicial ? (hijoActivo?.matricula_id ?? null) : null,
    vistaDetalle && !esInicial ? periodoDetalleId : null
  );

  const handleCambioHijo = useCallback((hijo: HijoInfo) => {
    setHijoActivo(hijo);
  }, [setHijoActivo]);

  const handleCambioTrimestre = useCallback((periodoId: number) => {
    setPeriodoDetalleId(periodoId);
    const p = periodos.find(item => item.id === periodoId);
    if (p) setPeriodoActivo(p);
  }, [periodos, setPeriodoActivo]);

  const handleToggleDetalle = useCallback(() => {
    setVistaDetalle(prev => {
      const proximo = !prev;
      if (proximo && periodos.length > 0 && (!periodoDetalleId || !periodos.some(p => p.id === periodoDetalleId))) {
        const ordenados = [...periodos].sort((a, b) => a.orden - b.orden);
        setPeriodoDetalleId(periodoActivo?.id ?? ordenados[0]?.id ?? null);
      }
      return proximo;
    });
  }, [periodos, periodoActivo, periodoDetalleId]);

  const handleRefrescar = useCallback(() => {
    if (vistaDetalle) {
      refrescarBoletin();
    } else {
      refrescarLibreta();
    }
  }, [vistaDetalle, refrescarBoletin, refrescarLibreta]);

  const handleDescargarLibreta = useCallback(async () => {
    if (!hijoActivo?.matricula_id) return;
    setDescargandoLibreta(true);
    try {
      const nivelSlug = (hijoActivo.nivel_nombre || 'libreta')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes('inicial')
        ? 'inicial'
        : (hijoActivo.nivel_nombre || '').toLowerCase().includes('primaria')
          ? 'primaria'
          : 'secundaria';
      const apellidoSlug = (hijoActivo.apellidos || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .toLowerCase();
      const nombreArchivo = `libreta_${nivelSlug}_${apellidoSlug || hijoActivo.matricula_id}.pdf`;

      await descargarLibretaPadre(hijoActivo.matricula_id, nombreArchivo);
      toast.success('Libreta Escolar descargada correctamente');
    } catch (error: any) {
      toast.error(error?.message || 'Error al descargar la Libreta Escolar');
    } finally {
      setDescargandoLibreta(false);
    }
  }, [hijoActivo]);

  const promedioHeader = vistaDetalle ? promedio : (libreta?.resumen?.promedioActual ?? null);
  const textoPromedioHeader = vistaDetalle ? 'Promedio Trimestre' : 'Promedio General';
  const periodoDetalleNombre = periodos.find(p => p.id === periodoDetalleId)?.nombre || 'Primer Trimestre';

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">

        {/* ══ HEADER ══ */}
        <Fade in timeout={500}>
          <Box sx={{ mb: 3.5 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 2, md: 0 },
                mb: 2.5,
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <SchoolRoundedIcon
                    sx={{ color: primary, fontSize: 36, animation: `${bounce} 1.5s infinite` }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      fontWeight: 800,
                      background: gradBg,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      animation: 'fadeIn 1s ease-out',
                      '@keyframes fadeIn': {
                        from: { opacity: 0, transform: 'translateY(-10px)' },
                        to: { opacity: 1, transform: 'translateY(0)' },
                      },
                    }}
                  >
                    Notas y Boletín
                  </Typography>
                </Box>

                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{
                    fontWeight: 500,
                    letterSpacing: 0.3,
                  }}
                >
                  {hijoActivo
                    ? (
                      <>
                        {hijoActivo.nombres} {hijoActivo.apellidos} ·{' '}
                        <strong>{hijoActivo.grado_nombre} &ldquo;{hijoActivo.paralelo_nombre}&rdquo;</strong>
                        {vistaDetalle && ' · Vista Detallada'}
                      </>
                    )
                    : 'Cargando datos...'}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  gap: 1.25,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  width: { xs: '100%', md: 'auto' },
                  justifyContent: { xs: 'flex-start', md: 'flex-end' },
                }}
              >
                {esInicial ? (
                  <Chip
                    icon={<ChildCareRoundedIcon sx={{ fontSize: '16px !important' }} />}
                    label="Educación Inicial: Cualitativa"
                    size="small"
                    sx={{
                      height: 30, fontWeight: 800, fontSize: 12,
                      bgcolor: isDark ? alpha(primary, 0.15) : alpha(primary, 0.1),
                      color: primary,
                      border: `1px solid ${alpha(primary, 0.3)}`,
                      borderRadius: 2,
                      '& .MuiChip-icon': { color: primary },
                    }}
                  />
                ) : promedioHeader != null && (
                  <Chip
                    icon={<BarChartRoundedIcon sx={{ fontSize: '16px !important' }} />}
                    label={`${textoPromedioHeader}: ${promedioHeader}`}
                    size="small"
                    sx={{
                      height: 30, fontWeight: 800, fontSize: 12,
                      bgcolor: isDark ? alpha(primary, 0.15) : alpha(primary, 0.1),
                      color: primary,
                      border: `1px solid ${alpha(primary, 0.3)}`,
                      borderRadius: 2,
                      '& .MuiChip-icon': { color: primary },
                    }}
                  />
                )}

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    width: { xs: '100%', sm: 'auto' },
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleToggleDetalle}
                    disabled={!hijoActivo?.matricula_id}
                    startIcon={
                      vistaDetalle
                        ? <ArrowBackRoundedIcon sx={{ fontSize: 17 }} />
                        : <InsightsRoundedIcon sx={{ fontSize: 17 }} />
                    }
                    sx={{
                      flex: { xs: 1, sm: 'none' },
                      minHeight: { xs: 38, sm: 34 },
                      px: { xs: 1.5, sm: 2 },
                      borderRadius: 2.5,
                      textTransform: 'none',
                      fontWeight: 800,
                      fontSize: { xs: 12.5, sm: 13 },
                      whiteSpace: 'nowrap',
                      borderColor: alpha(primary, 0.55),
                      color: primary,
                      bgcolor: vistaDetalle ? alpha(primary, isDark ? 0.14 : 0.08) : 'transparent',
                      '&:hover': {
                        borderColor: primary,
                        bgcolor: alpha(primary, isDark ? 0.18 : 0.1),
                      },
                    }}
                  >
                    {vistaDetalle ? 'Volver a Libreta' : 'Ver en detalle'}
                  </Button>

                  <Button
                    variant="contained"
                    size="small"
                    onClick={handleDescargarLibreta}
                    disabled={!hijoActivo?.matricula_id || descargandoLibreta}
                    startIcon={
                      descargandoLibreta ? (
                        <CircularProgress size={15} sx={{ color: isDark ? '#000' : '#fff' }} />
                      ) : (
                        <PictureAsPdfRoundedIcon sx={{ fontSize: 17 }} />
                      )
                    }
                    sx={{
                      flex: { xs: 1, sm: 'none' },
                      minHeight: { xs: 38, sm: 34 },
                      px: { xs: 1.5, sm: 2 },
                      borderRadius: 2.5,
                      textTransform: 'none',
                      fontWeight: 800,
                      fontSize: { xs: 12.5, sm: 13 },
                      whiteSpace: 'nowrap',
                      background: gradBg,
                      color: isDark ? '#000' : '#fff',
                      boxShadow: `0 4px 12px ${alpha(primary, 0.35)}`,
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        background: gradBg,
                        filter: 'brightness(1.06)',
                        transform: 'translateY(-1px)',
                        boxShadow: `0 6px 16px ${alpha(primary, 0.45)}`,
                      },
                      '&.Mui-disabled': {
                        opacity: 0.6,
                        color: isDark ? '#000' : '#fff',
                      },
                    }}
                  >
                    {descargandoLibreta ? 'Generando...' : (
                      <>
                        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Descargar Libreta (PDF)</Box>
                        <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>Descargar PDF</Box>
                      </>
                    )}
                  </Button>

                  <Tooltip title="Actualizar">
                    <IconButton
                      onClick={handleRefrescar}
                      size="small"
                      disabled={loadingLibreta || loadingBoletin}
                      sx={{
                        flexShrink: 0,
                        width: { xs: 38, sm: 34 },
                        height: { xs: 38, sm: 34 },
                        bgcolor: isDark ? alpha('#fff', 0.05) : alpha('#000', 0.04),
                        border: `1px solid ${isDark ? alpha('#fff', 0.08) : alpha('#000', 0.06)}`,
                        borderRadius: '10px',
                        '&:hover': { bgcolor: isDark ? alpha(primary, 0.15) : alpha(primary, 0.08), transform: 'rotate(180deg)' },
                        transition: 'all 0.3s',
                      }}
                    >
                      <RefreshRoundedIcon sx={{ fontSize: 16, color: primary }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
            </Box>

            {/* Selector de hijo — solo si hay más de uno */}
            {hijos.length > 1 && (
              <Box sx={{ mb: vistaDetalle ? 2 : 0 }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Estudiante
                </Typography>
                <SelectorHijo
                  hijos={hijos}
                  hijoActivo={hijoActivo}
                  onChange={handleCambioHijo}
                  isLoading={loadingHijo}
                  isDark={isDark}
                  primary={primary}
                />
              </Box>
            )}

            {/* Selector de trimestre — visible solo en modo "Ver en detalle" */}
            {vistaDetalle && (
              <Box sx={{ mt: 1 }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Seleccionar Trimestre (Detalle por {esInicial ? 'Indicadores' : 'Dimensiones'})
                </Typography>
                <SelectorTrimestre
                  periodos={periodos}
                  periodoIdActivo={periodoDetalleId}
                  onChange={handleCambioTrimestre}
                  isLoading={loadingPeriodos}
                  isDark={isDark}
                  primary={primary}
                  gradBg={gradBg}
                />
              </Box>
            )}
          </Box>
        </Fade>

        {/* ── CONTENIDO: LIBRETA ESCOLAR (por defecto) o VISTA DETALLADA ── */}
        <Fade in timeout={600} key={vistaDetalle ? 'detalle' : 'libreta'}>
          <Box sx={{ animation: `${fadeSlideUp} 0.45s ease-out both`, pb: 6 }}>
            {!vistaDetalle ? (
              <VistaLibretaEscolar
                libreta={libreta}
                isLoading={loadingLibreta || loadingHijo}
                onVerDetalle={handleToggleDetalle}
                onDescargarPDF={handleDescargarLibreta}
                descargandoPDF={descargandoLibreta}
              />
            ) : esInicial && hijoActivo ? (
              <BoletinCualitativoInicial
                matriculaId={hijoActivo.matricula_id}
                periodoId={periodoDetalleId ?? periodoActivo?.id ?? periodos[0]?.id ?? 1}
                periodoNombre={periodoDetalleNombre}
                estudianteNombre={`${hijoActivo.nombres} ${hijoActivo.apellidos}`.trim()}
                gradoNombre={hijoActivo.grado_nombre || 'Educación Inicial'}
              />
            ) : (
              <BoletinNotas
                boletin={boletin}
                isLoading={loadingBoletin || loadingHijo}
                aprobadas={aprobadas}
                reprobadas={reprobadas}
                sinNota={sinNota}
                promedio={promedio}
                matriculaId={hijoActivo?.matricula_id ?? null}
                periodoEvaluacionId={periodoDetalleId}
              />
            )}
          </Box>
        </Fade>

      </Container>
    </Box>
  );
}
