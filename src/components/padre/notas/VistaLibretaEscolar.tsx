'use client';
// components/padre/notas/VistaLibretaEscolar.tsx
// Vista principal tipo Libreta Escolar Electrónica para padres (Inicial, Primaria y Secundaria).
// Mantiene la estructura oficial combinada con la paleta dual del portal
// (ámbar en modo oscuro / azul en modo claro).

import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, Chip, Skeleton, Stack,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Divider, Collapse, useTheme, alpha, CircularProgress,
} from '@mui/material';
import { keyframes } from '@mui/system';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import PictureAsPdfRoundedIcon from '@mui/icons-material/PictureAsPdfRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import HourglassEmptyRoundedIcon from '@mui/icons-material/HourglassEmptyRounded';
import CancelRoundedIcon from '@mui/icons-material/CancelRounded';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import SubdirectoryArrowRightRoundedIcon from '@mui/icons-material/SubdirectoryArrowRightRounded';

import type { LibretaEscolarData, MateriaFusionInfo } from '@/types/padreNotasTypes';

const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const SUBTITULOS_NIVEL: Record<'inicial' | 'primaria' | 'secundaria', string> = {
  inicial: 'Educación Inicial en Familia Comunitaria',
  primaria: 'Educación Primaria Comunitaria Vocacional',
  secundaria: 'Educación Secundaria Comunitaria Productiva',
};

const CAMPOS_INICIAL = [
  {
    titulo: 'COMUNIDAD Y SOCIEDAD',
    descripcion: 'Desarrollo de la comunicación, lenguajes y artes (música, artes plásticas y visuales, ciencias sociales-recreación).',
    color: '#ec4899',
  },
  {
    titulo: 'CIENCIA TECNOLOGÍA Y PRODUCCIÓN',
    descripcion: 'Desarrollo del conocimiento y de la producción (matemática-técnica tecnológica).',
    color: '#3b82f6',
  },
  {
    titulo: 'VIDA TIERRA TERRITORIO',
    descripcion: 'Desarrollo bio sicomotriz (ciencias naturales).',
    color: '#10b981',
  },
  {
    titulo: 'COSMOS Y PENSAMIENTO',
    descripcion: 'Desarrollo socio cultural, afectivo y espiritual.',
    color: '#f59e0b',
  },
];

const getCampoColor = (titulo: string): string => {
  const upper = titulo.toUpperCase();
  if (upper.includes('COMUNIDAD')) return '#ec4899';
  if (upper.includes('CIENCIA')) return '#3b82f6';
  if (upper.includes('VIDA')) return '#10b981';
  if (upper.includes('COSMOS')) return '#f59e0b';
  return '#6366f1';
};

const getNotaColor = (nota: number): string => {
  if (nota >= 85) return '#10b981';
  if (nota >= 69) return '#3b82f6';
  if (nota >= 51) return '#f59e0b';
  return '#ef4444';
};

const RANGOS_VALORACION = [
  { codigo: 'ED', label: 'En desarrollo', rango: 'Hasta 50', color: '#ef4444' },
  { codigo: 'DA', label: 'Desarrollo aceptable', rango: '51 - 68', color: '#f59e0b' },
  { codigo: 'DO', label: 'Desarrollo óptimo', rango: '69 - 84', color: '#3b82f6' },
  { codigo: 'DP', label: 'Desarrollo pleno', rango: '85 - 100', color: '#10b981' },
];

// ──────────────────────────────────────────────
// PILL DE NOTA (TRIMESTRE O PROMEDIO)
// ──────────────────────────────────────────────
const NotaPill: React.FC<{
  valor: number;
  tieneNota: boolean;
  isDark: boolean;
  destacado?: boolean;
}> = ({ valor, tieneNota, isDark, destacado = false }) => {
  if (!tieneNota) {
    return (
      <Typography
        variant="body2"
        fontWeight={destacado ? 500 : 400}
        sx={{
          color: isDark ? alpha('#fff', 0.28) : alpha('#000', 0.28),
          fontSize: destacado ? 13.5 : 13,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        0
      </Typography>
    );
  }

  const color = getNotaColor(valor);
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: destacado ? 44 : 38,
        height: destacado ? 28 : 25,
        px: 1,
        borderRadius: 1.75,
        bgcolor: destacado
          ? alpha(color, isDark ? 0.26 : 0.16)
          : alpha(color, isDark ? 0.16 : 0.1),
        border: `1px solid ${alpha(color, destacado ? 0.45 : 0.28)}`,
        color: isDark ? alpha(color, 1) : color,
        fontWeight: destacado ? 700 : 600,
        fontSize: destacado ? 13.5 : 12.5,
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
      }}
    >
      {valor}
    </Box>
  );
};

// ──────────────────────────────────────────────
// NOTA DISCRETA DE COMPONENTE (SUB-FILA FUSIÓN)
// ──────────────────────────────────────────────
const NotaComponenteCell: React.FC<{ nota: number | null | undefined; isDark: boolean }> = ({
  nota,
  isDark,
}) => {
  if (nota === null || nota === undefined) {
    return (
      <Typography
        variant="caption"
        sx={{
          color: isDark ? alpha('#fff', 0.25) : alpha('#000', 0.28),
          fontWeight: 400,
          fontSize: 11.5,
        }}
      >
        —
      </Typography>
    );
  }

  const color = getNotaColor(nota);
  return (
    <Typography
      variant="caption"
      sx={{
        fontSize: 12,
        fontWeight: 500,
        color: isDark ? alpha(color, 0.92) : color,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {nota}
    </Typography>
  );
};

// Aviso breve si algún trimestre fusionado está pendiente por falta de componente
const getAvisoIncompleto = (fusion?: MateriaFusionInfo | null): string | null => {
  if (!fusion) return null;
  const triIncompleto = [3, 2, 1].find((tri) => fusion.incompleta?.[tri]);
  if (!triIncompleto) return null;
  const faltantes = fusion.faltantes?.[triIncompleto] ?? [];
  if (faltantes.length === 0) return null;
  return `T${triIncompleto} pendiente: falta nota de ${faltantes.join(', ')}`;
};

// ──────────────────────────────────────────────
// DATO COMPACTO DEL ESTUDIANTE
// ──────────────────────────────────────────────
const DatoEst: React.FC<{ label: string; value: string; align?: 'left' | 'right' }> = ({
  label, value, align = 'left',
}) => (
  <Box sx={{ textAlign: { xs: 'left', md: align } }}>
    <Typography
      variant="caption"
      sx={{
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'text.secondary',
        display: 'block',
        lineHeight: 1.2,
      }}
    >
      {label}
    </Typography>
    <Typography
      variant="body2"
      fontWeight={500}
      sx={{ fontSize: 13, color: 'text.primary', mt: 0.2 }}
    >
      {value || '—'}
    </Typography>
  </Box>
);

// ──────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ──────────────────────────────────────────────
interface Props {
  libreta: LibretaEscolarData | null;
  isLoading: boolean;
  onVerDetalle: () => void;
  onDescargarPDF: () => void;
  descargandoPDF?: boolean;
}

const VistaLibretaEscolar: React.FC<Props> = ({
  libreta,
  isLoading,
  onVerDetalle,
  onDescargarPDF,
  descargandoPDF = false,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [verCamposInicial, setVerCamposInicial] = useState(false);

  const primary = isDark ? '#facc15' : '#0288d1';
  const primaryEnd = isDark ? '#f59e0b' : '#01579b';
  const primaryGrad = `linear-gradient(135deg, ${primary}, ${primaryEnd})`;

  if (isLoading) {
    return (
      <Stack spacing={2}>
        <Skeleton variant="rounded" height={120} sx={{ borderRadius: 3 }} />
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: 3 }} />
      </Stack>
    );
  }

  if (!libreta) {
    return (
      <Box
        sx={{
          textAlign: 'center',
          py: 8,
          borderRadius: 3,
          background: isDark ? alpha('#fff', 0.02) : alpha('#000', 0.02),
          border: `2px dashed ${isDark ? alpha('#fff', 0.08) : alpha('#000', 0.08)}`,
        }}
      >
        <SchoolRoundedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
        <Typography variant="body1" color="text.secondary" fontWeight={600}>
          No se pudo cargar la libreta escolar para este estudiante
        </Typography>
        <Typography variant="caption" color="text.disabled">
          Verificá que el estudiante tenga una matrícula activa en la gestión actual
        </Typography>
      </Box>
    );
  }

  const esInicial = libreta.nivelTipo === 'inicial';
  const camposAgrupados = libreta.camposAgrupados ?? [];
  const materiasApoyo = libreta.materiasApoyo ?? [];
  const informes = libreta.informes ?? {};
  const textoPromocion = esInicial ? libreta.informeAnual : libreta.informePromocion;
  const esRetenido = Boolean(textoPromocion && textoPromocion.toLowerCase().includes('retenido'));

  const borderLine = isDark ? alpha('#fff', 0.09) : alpha('#000', 0.09);
  const headBg = isDark ? alpha('#fff', 0.045) : alpha(primary, 0.06);
  const subHeadBg = isDark ? alpha('#fff', 0.025) : alpha(primary, 0.035);

  const thSx = {
    fontWeight: 600,
    fontSize: 11.5,
    letterSpacing: '0.02em',
    color: 'text.primary',
    borderColor: borderLine,
    borderStyle: 'solid',
    borderWidth: '1px',
    py: 1,
    px: 1.25,
    bgcolor: headBg,
    textAlign: 'center' as const,
  };

  return (
    <Stack spacing={2.5} sx={{ animation: `${fadeUp} 0.4s ease-out both` }}>
      {/* ══ TARJETA PRINCIPAL: LIBRETA ESCOLAR ELECTRÓNICA ══ */}
      <Card
        elevation={0}
        sx={{
          borderRadius: 3.5,
          overflow: 'hidden',
          border: `1px solid ${alpha(primary, isDark ? 0.25 : 0.2)}`,
          background: isDark
            ? `linear-gradient(160deg, ${alpha('#fff', 0.035)} 0%, ${alpha('#fff', 0.01)} 100%)`
            : '#ffffff',
          boxShadow: isDark
            ? '0 10px 32px rgba(0,0,0,0.35)'
            : `0 8px 28px ${alpha(primary, 0.08)}`,
          '&::before': {
            content: '""',
            display: 'block',
            height: '4px',
            background: primaryGrad,
          },
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          {/* ── 1. ENCABEZADO INSTITUCIONAL + RANGOS DE VALORACIÓN ── */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', lg: 'center' },
              flexDirection: { xs: 'column', lg: 'row' },
              gap: 2,
              mb: 2.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75 }}>
              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: primaryGrad,
                  boxShadow: `0 6px 16px ${alpha(primary, 0.35)}`,
                  flexShrink: 0,
                }}
              >
                <AutoStoriesRoundedIcon sx={{ color: isDark ? '#000' : '#fff', fontSize: 26 }} />
              </Box>
              <Box>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ lineHeight: 1.15, letterSpacing: '-0.01em' }}
                >
                  Libreta Escolar Electrónica
                </Typography>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: primary, lineHeight: 1.3 }}
                >
                  {SUBTITULOS_NIVEL[libreta.nivelTipo]}
                </Typography>
                <Typography variant="caption" color="text.secondary" fontWeight={400}>
                  81480256 - LA VOZ DE CRISTO · Distrito Potosí · Dependencia Privada
                </Typography>
              </Box>
            </Box>

            {/* Rango de valoración compacto */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(4, auto)' },
                gap: 0.75,
                width: { xs: '100%', lg: 'auto' },
                alignItems: 'center',
              }}
            >
              {RANGOS_VALORACION.map((rv) => (
                <Box
                  key={rv.codigo}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    px: 1.1,
                    py: 0.45,
                    borderRadius: 1.75,
                    bgcolor: alpha(rv.color, isDark ? 0.14 : 0.08),
                    border: `1px solid ${alpha(rv.color, 0.28)}`,
                    minWidth: 0,
                  }}
                >
                  <Typography variant="caption" fontWeight={700} sx={{ color: rv.color, fontSize: 11, flexShrink: 0 }}>
                    {rv.codigo}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={400}
                    noWrap
                    sx={{ fontSize: 10.5 }}
                  >
                    {esInicial ? rv.label : rv.rango}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* ── 2. FRANJA DE DATOS DEL ESTUDIANTE ── */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: '1.1fr 2fr 1fr 0.7fr 0.6fr',
              },
              gap: { xs: 1.5, md: 2 },
              p: { xs: 1.5, sm: 2 },
              mb: 2,
              borderRadius: 2.5,
              bgcolor: isDark ? alpha('#fff', 0.03) : alpha(primary, 0.04),
              border: `1px solid ${borderLine}`,
            }}
          >
            <Box sx={{ order: { xs: 2, md: 1 } }}>
              <DatoEst label="Código RUDE" value={libreta.codigoRude} />
            </Box>
            <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, order: { xs: 1, md: 2 } }}>
              <DatoEst label="Apellidos y Nombres" value={libreta.nombreCompleto} />
            </Box>
            <Box sx={{ order: { xs: 3, md: 3 } }}>
              <DatoEst label="Año de Escolaridad" value={libreta.anioEscolaridad} />
            </Box>
            <Box sx={{ order: { xs: 4, md: 4 } }}>
              <DatoEst label="Turno" value={libreta.turno} />
            </Box>
            <Box sx={{ order: { xs: 5, md: 5 } }}>
              <DatoEst label="Gestión" value={libreta.gestion} align="right" />
            </Box>
          </Box>

          {/* Subtítulo oficial de evaluación */}
          <Box
            sx={{
              textAlign: 'center',
              py: 0.85,
              px: 1.5,
              bgcolor: subHeadBg,
              border: `1px solid ${borderLine}`,
              borderBottom: { xs: `1px solid ${borderLine}`, md: 'none' },
              borderRadius: { xs: '10px', md: '10px 10px 0 0' },
              mb: { xs: 1.5, md: 0 },
            }}
          >
            <Typography
              variant="caption"
              fontWeight={600}
              sx={{ fontSize: 11.5, letterSpacing: '0.03em', color: 'text.primary' }}
            >
              Evaluación (Ser, Saber, Hacer y Decidir)
            </Typography>
          </Box>

          {/* ── 3A. EDUCACIÓN INICIAL (CUALITATIVA) ── */}
          {esInicial ? (
            <>
              {/* Escritorio: tabla oficial de 4 columnas */}
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    borderRadius: '0 0 10px 10px',
                    border: `1px solid ${borderLine}`,
                    borderTop: 'none',
                    bgcolor: 'transparent',
                    overflowX: 'auto',
                  }}
                >
                  <Table size="small" sx={{ minWidth: 820, borderCollapse: 'collapse' }}>
                    <TableHead>
                      <TableRow>
                        <TableCell rowSpan={2} sx={{ ...thSx, width: '24%' }}>
                          Campos de Saberes y Conocimientos
                        </TableCell>
                        <TableCell colSpan={3} sx={{ ...thSx, bgcolor: headBg }}>
                          Valoración Cualitativa
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ ...thSx, bgcolor: subHeadBg, width: '25.3%' }}>1er. Trimestre</TableCell>
                        <TableCell sx={{ ...thSx, bgcolor: subHeadBg, width: '25.3%' }}>2do. Trimestre</TableCell>
                        <TableCell sx={{ ...thSx, bgcolor: subHeadBg, width: '25.3%' }}>3er. Trimestre</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell
                          sx={{
                            borderColor: borderLine,
                            borderStyle: 'solid',
                            borderWidth: '1px',
                            verticalAlign: 'top',
                            p: 1.75,
                          }}
                        >
                          <Stack spacing={1.75}>
                            {CAMPOS_INICIAL.map((campo) => (
                              <Box
                                key={campo.titulo}
                                sx={{
                                  pl: 1.25,
                                  borderLeft: `3px solid ${campo.color}`,
                                }}
                              >
                                <Typography variant="caption" fontWeight={600} sx={{ display: 'block', fontSize: 10.5, color: 'text.primary', mb: 0.25 }}>
                                  {campo.titulo}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: 10.2, lineHeight: 1.35 }}>
                                  {campo.descripcion}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        </TableCell>
                        {[1, 2, 3].map((tri) => {
                          const texto = informes[tri]?.trim();
                          return (
                            <TableCell
                              key={tri}
                              sx={{
                                borderColor: borderLine,
                                borderStyle: 'solid',
                                borderWidth: '1px',
                                verticalAlign: 'middle',
                                p: 2,
                              }}
                            >
                              {texto ? (
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontSize: 12.2,
                                    lineHeight: 1.65,
                                    textAlign: 'justify',
                                    color: 'text.primary',
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  {texto}
                                </Typography>
                              ) : (
                                <Box sx={{ textAlign: 'center', py: 4, opacity: 0.55 }}>
                                  <HourglassEmptyRoundedIcon sx={{ fontSize: 24, color: 'text.disabled', mb: 0.5 }} />
                                  <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block' }}>
                                    Sin informe publicado aún
                                  </Typography>
                                </Box>
                              )}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* Móvil: acordeón de Campos + 3 trimestres apilados a ancho completo */}
              <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      borderRadius: 2.5,
                      border: `1px solid ${borderLine}`,
                      overflow: 'hidden',
                      bgcolor: isDark ? alpha('#fff', 0.025) : alpha(primary, 0.025),
                    }}
                  >
                    <Box
                      onClick={() => setVerCamposInicial((prev) => !prev)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 1.5,
                        py: 1.15,
                        cursor: 'pointer',
                      }}
                    >
                      <Typography variant="caption" fontWeight={600} sx={{ fontSize: 11.5, color: 'text.primary' }}>
                        Campos de Saberes y Conocimientos (4)
                      </Typography>
                      {verCamposInicial
                        ? <ExpandLessRoundedIcon sx={{ fontSize: 18, color: primary }} />
                        : <ExpandMoreRoundedIcon sx={{ fontSize: 18, color: primary }} />}
                    </Box>
                    <Collapse in={verCamposInicial}>
                      <Divider sx={{ borderColor: borderLine }} />
                      <Stack spacing={1.25} sx={{ p: 1.5 }}>
                        {CAMPOS_INICIAL.map((campo) => (
                          <Box key={campo.titulo} sx={{ pl: 1.1, borderLeft: `3px solid ${campo.color}` }}>
                            <Typography variant="caption" fontWeight={600} sx={{ display: 'block', fontSize: 10.5, color: 'text.primary' }}>
                              {campo.titulo}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: 10.5, lineHeight: 1.35 }}>
                              {campo.descripcion}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </Collapse>
                  </Box>

                  {[1, 2, 3].map((tri) => {
                    const texto = informes[tri]?.trim();
                    const etiqueta = tri === 1 ? '1er. Trimestre' : tri === 2 ? '2do. Trimestre' : '3er. Trimestre';
                    return (
                      <Box
                        key={tri}
                        sx={{
                          borderRadius: 2.5,
                          border: `1px solid ${borderLine}`,
                          overflow: 'hidden',
                          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            px: 1.5,
                            py: 1,
                            bgcolor: subHeadBg,
                            borderBottom: `1px solid ${borderLine}`,
                          }}
                        >
                          <Typography variant="caption" fontWeight={600} sx={{ fontSize: 12, color: 'text.primary' }}>
                            {etiqueta}
                          </Typography>
                          <Chip
                            size="small"
                            label={texto ? 'Publicado' : 'Pendiente'}
                            sx={{
                              height: 20,
                              fontSize: 10,
                              fontWeight: 600,
                              bgcolor: alpha(texto ? '#10b981' : '#9ca3af', isDark ? 0.2 : 0.12),
                              color: texto ? '#10b981' : 'text.secondary',
                              border: `1px solid ${alpha(texto ? '#10b981' : '#9ca3af', 0.3)}`,
                            }}
                          />
                        </Box>
                        <Box sx={{ p: 1.75 }}>
                          {texto ? (
                            <Typography
                              variant="body2"
                              sx={{
                                fontSize: 12.5,
                                lineHeight: 1.65,
                                textAlign: 'justify',
                                color: 'text.primary',
                                textTransform: 'uppercase',
                              }}
                            >
                              {texto}
                            </Typography>
                          ) : (
                            <Box sx={{ textAlign: 'center', py: 2, opacity: 0.65 }}>
                              <HourglassEmptyRoundedIcon sx={{ fontSize: 22, color: 'text.disabled', mb: 0.5 }} />
                              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block' }}>
                                Sin informe publicado aún
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            </>
          ) : (
            /* ── 3B. PRIMARIA Y SECUNDARIA (CUANTITATIVA) ── */
            <>
              {/* Escritorio: tabla oficial agrupada por Campo */}
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    borderRadius: '0 0 10px 10px',
                    border: `1px solid ${borderLine}`,
                    borderTop: 'none',
                    bgcolor: 'transparent',
                    overflowX: 'auto',
                  }}
                >
                  <Table size="small" sx={{ minWidth: 780, borderCollapse: 'collapse' }}>
                    <TableHead>
                      <TableRow>
                        <TableCell rowSpan={3} sx={{ ...thSx, width: '21%' }}>
                          Campos de Saberes y Conocimientos
                        </TableCell>
                        <TableCell rowSpan={3} sx={{ ...thSx, width: '28%' }}>
                          Áreas Curriculares
                        </TableCell>
                        <TableCell colSpan={5} sx={{ ...thSx, bgcolor: headBg }}>
                          Valoración Cuantitativa
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: subHeadBg, width: '7.5%' }}>
                          1er.<br />Trimestre
                        </TableCell>
                        <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: subHeadBg, width: '7.5%' }}>
                          2do.<br />Trimestre
                        </TableCell>
                        <TableCell rowSpan={2} sx={{ ...thSx, bgcolor: subHeadBg, width: '7.5%' }}>
                          3er.<br />Trimestre
                        </TableCell>
                        <TableCell colSpan={2} sx={{ ...thSx, bgcolor: subHeadBg }}>
                          Promedio Anual
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ ...thSx, bgcolor: subHeadBg, width: '8.5%', color: primary }}>
                          Numeral
                        </TableCell>
                        <TableCell sx={{ ...thSx, bgcolor: subHeadBg, width: '20%', color: primary }}>
                          Literal
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {camposAgrupados.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} align="center" sx={{ py: 5, borderColor: borderLine }}>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                              No hay áreas curriculares registradas para este grado
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        camposAgrupados.map((grupo) => {
                          const campoColor = getCampoColor(grupo.titulo);
                          const totalFilasGrupo = grupo.materias.reduce(
                            (acc, m) => acc + 1 + (m.fusion?.componentes?.length ?? 0),
                            0
                          );
                          return grupo.materias.map((mat, mIdx) => {
                            const componentes = mat.fusion?.componentes ?? [];
                            const esCombinada = componentes.length > 0;
                            const avisoIncompleto = getAvisoIncompleto(mat.fusion);

                            return (
                              <React.Fragment key={`${grupo.key}-${mat.codigo}-${mIdx}`}>
                                <TableRow
                                  sx={{
                                    transition: 'background-color 0.15s ease',
                                    '&:hover': {
                                      bgcolor: isDark ? alpha('#fff', 0.025) : alpha(primary, 0.025),
                                    },
                                  }}
                                >
                                  {/* Celda combinada por Campo (incluye sub-filas de fusión) */}
                                  {mIdx === 0 && (
                                    <TableCell
                                      rowSpan={totalFilasGrupo}
                                      sx={{
                                        borderColor: borderLine,
                                        borderStyle: 'solid',
                                        borderWidth: '1px',
                                        borderLeft: `4px solid ${campoColor}`,
                                        bgcolor: isDark ? alpha(campoColor, 0.06) : alpha(campoColor, 0.035),
                                        verticalAlign: 'middle',
                                        px: 1.5,
                                        py: 1.25,
                                      }}
                                    >
                                      <Typography
                                        variant="caption"
                                        fontWeight={600}
                                        sx={{
                                          fontSize: 11,
                                          letterSpacing: '0.02em',
                                          color: 'text.primary',
                                          lineHeight: 1.35,
                                        }}
                                      >
                                        {grupo.titulo}
                                      </Typography>
                                    </TableCell>
                                  )}

                                  {/* Área Curricular */}
                                  <TableCell
                                    sx={{
                                      borderColor: borderLine,
                                      borderStyle: 'solid',
                                      borderWidth: '1px',
                                      borderBottomStyle: esCombinada ? 'dashed' : 'solid',
                                      px: 1.5,
                                      py: 1.1,
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
                                      <Typography variant="body2" fontWeight={500} sx={{ fontSize: 12.2, lineHeight: 1.3 }}>
                                        {mat.nombre}
                                      </Typography>
                                      {esCombinada && (
                                        <Chip
                                          size="small"
                                          label="Combinada"
                                          sx={{
                                            height: 18,
                                            fontSize: 9.5,
                                            fontWeight: 600,
                                            bgcolor: alpha(primary, isDark ? 0.16 : 0.1),
                                            color: primary,
                                            border: `1px solid ${alpha(primary, 0.28)}`,
                                            '& .MuiChip-label': { px: 0.8 },
                                          }}
                                        />
                                      )}
                                    </Box>
                                    {avisoIncompleto && (
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          display: 'block',
                                          mt: 0.3,
                                          fontSize: 10,
                                          fontWeight: 500,
                                          color: '#f59e0b',
                                        }}
                                      >
                                        {avisoIncompleto}
                                      </Typography>
                                    )}
                                  </TableCell>

                                  {/* 1er, 2do y 3er Trimestre */}
                                  <TableCell align="center" sx={{ borderColor: borderLine, borderStyle: 'solid', borderWidth: '1px', borderBottomStyle: esCombinada ? 'dashed' : 'solid', py: 0.9 }}>
                                    <NotaPill valor={mat.t1} tieneNota={mat.tiene1} isDark={isDark} />
                                  </TableCell>
                                  <TableCell align="center" sx={{ borderColor: borderLine, borderStyle: 'solid', borderWidth: '1px', borderBottomStyle: esCombinada ? 'dashed' : 'solid', py: 0.9 }}>
                                    <NotaPill valor={mat.t2} tieneNota={mat.tiene2} isDark={isDark} />
                                  </TableCell>
                                  <TableCell align="center" sx={{ borderColor: borderLine, borderStyle: 'solid', borderWidth: '1px', borderBottomStyle: esCombinada ? 'dashed' : 'solid', py: 0.9 }}>
                                    <NotaPill valor={mat.t3} tieneNota={mat.tiene3} isDark={isDark} />
                                  </TableCell>

                                  {/* Promedio Anual: Numeral */}
                                  <TableCell
                                    align="center"
                                    sx={{
                                      borderColor: borderLine,
                                      borderStyle: 'solid',
                                      borderWidth: '1px',
                                      borderBottomStyle: esCombinada ? 'dashed' : 'solid',
                                      py: 0.9,
                                      bgcolor: isDark ? alpha('#fff', 0.015) : alpha(primary, 0.02),
                                    }}
                                  >
                                    <NotaPill valor={mat.promedioNumeral} tieneNota={mat.tieneTodos} isDark={isDark} destacado />
                                  </TableCell>

                                  {/* Promedio Anual: Literal */}
                                  <TableCell
                                    align="center"
                                    sx={{
                                      borderColor: borderLine,
                                      borderStyle: 'solid',
                                      borderWidth: '1px',
                                      borderBottomStyle: esCombinada ? 'dashed' : 'solid',
                                      px: 1,
                                      py: 0.9,
                                      bgcolor: isDark ? alpha('#fff', 0.015) : alpha(primary, 0.02),
                                    }}
                                  >
                                    <Typography
                                      variant="caption"
                                      fontWeight={500}
                                      sx={{
                                        fontSize: mat.tieneTodos ? 11.2 : 12.5,
                                        letterSpacing: mat.tieneTodos ? '0.02em' : '0.18em',
                                        color: mat.tieneTodos
                                          ? 'text.primary'
                                          : isDark ? alpha('#fff', 0.3) : alpha('#000', 0.3),
                                      }}
                                    >
                                      {mat.promedioLiteral}
                                    </Typography>
                                  </TableCell>
                                </TableRow>

                                {/* Sub-filas visibles con la nota individual de cada componente */}
                                {componentes.map((comp, cIdx) => {
                                  const esUltimoComp = cIdx === componentes.length - 1;
                                  const subBg = isDark ? alpha('#fff', 0.018) : alpha(primary, 0.022);
                                  const subCellSx = {
                                    borderColor: borderLine,
                                    borderStyle: 'solid' as const,
                                    borderWidth: '1px',
                                    borderTopStyle: 'dashed' as const,
                                    borderBottomStyle: esUltimoComp ? ('solid' as const) : ('dashed' as const),
                                    bgcolor: subBg,
                                    py: 0.55,
                                  };
                                  return (
                                    <TableRow key={`${grupo.key}-${mat.codigo}-comp-${comp.codigo}-${cIdx}`}>
                                      <TableCell sx={{ ...subCellSx, pl: 3, pr: 1.5 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                                          <SubdirectoryArrowRightRoundedIcon
                                            sx={{ fontSize: 14, color: 'text.disabled', flexShrink: 0 }}
                                          />
                                          <Typography
                                            variant="caption"
                                            sx={{ fontSize: 11.2, fontWeight: 400, color: 'text.secondary', lineHeight: 1.25 }}
                                          >
                                            {comp.nombre}
                                          </Typography>
                                          <Chip
                                            size="small"
                                            label={`${comp.porcentaje}%`}
                                            sx={{
                                              height: 17,
                                              fontSize: 9.5,
                                              fontWeight: 600,
                                              bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                                              color: 'text.secondary',
                                              '& .MuiChip-label': { px: 0.65 },
                                            }}
                                          />
                                        </Box>
                                      </TableCell>
                                      <TableCell align="center" sx={subCellSx}>
                                        <NotaComponenteCell nota={comp.t1} isDark={isDark} />
                                      </TableCell>
                                      <TableCell align="center" sx={subCellSx}>
                                        <NotaComponenteCell nota={comp.t2} isDark={isDark} />
                                      </TableCell>
                                      <TableCell align="center" sx={subCellSx}>
                                        <NotaComponenteCell nota={comp.t3} isDark={isDark} />
                                      </TableCell>
                                      <TableCell colSpan={2} align="center" sx={subCellSx}>
                                        <Typography
                                          variant="caption"
                                          sx={{ fontSize: 10.2, fontWeight: 400, color: 'text.disabled' }}
                                        >
                                          Aporte {comp.porcentaje}%
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </React.Fragment>
                            );
                          });
                        })
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* Móvil: bloques agrupados por Campo, cero scroll horizontal */}
              <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                {camposAgrupados.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 4,
                      borderRadius: 2.5,
                      border: `1px solid ${borderLine}`,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      No hay áreas curriculares registradas para este grado
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={1.5}>
                    {camposAgrupados.map((grupo) => {
                      const campoColor = getCampoColor(grupo.titulo);
                      return (
                        <Box
                          key={grupo.key}
                          sx={{
                            borderRadius: 2.5,
                            overflow: 'hidden',
                            border: `1px solid ${borderLine}`,
                            borderLeft: `4px solid ${campoColor}`,
                            bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                          }}
                        >
                          {/* Cabecera del Campo */}
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 1,
                              px: 1.5,
                              py: 1,
                              bgcolor: isDark ? alpha(campoColor, 0.1) : alpha(campoColor, 0.06),
                              borderBottom: `1px solid ${borderLine}`,
                            }}
                          >
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              sx={{ fontSize: 11, letterSpacing: '0.02em', color: 'text.primary' }}
                            >
                              {grupo.titulo}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ fontSize: 10.5, flexShrink: 0 }}>
                              {grupo.materias.length} {grupo.materias.length === 1 ? 'área' : 'áreas'}
                            </Typography>
                          </Box>

                          {/* Filas compactas de 2 niveles */}
                          <Stack divider={<Divider sx={{ borderColor: borderLine }} />}>
                            {grupo.materias.map((mat, mIdx) => {
                              const componentes = mat.fusion?.componentes ?? [];
                              const esCombinada = componentes.length > 0;
                              const avisoIncompleto = getAvisoIncompleto(mat.fusion);
                              return (
                                <Box key={`${mat.codigo}-${mIdx}`} sx={{ p: 1.35 }}>
                                  {/* Nivel 1: nombre + promedio anual */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'flex-start',
                                      justifyContent: 'space-between',
                                      gap: 1.25,
                                      mb: 1,
                                    }}
                                  >
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.6 }}>
                                        <Typography
                                          variant="body2"
                                          fontWeight={500}
                                          sx={{ fontSize: 12.2, lineHeight: 1.3 }}
                                        >
                                          {mat.nombre}
                                        </Typography>
                                        {esCombinada && (
                                          <Chip
                                            size="small"
                                            label="Combinada"
                                            sx={{
                                              height: 17,
                                              fontSize: 9.2,
                                              fontWeight: 600,
                                              bgcolor: alpha(primary, isDark ? 0.16 : 0.1),
                                              color: primary,
                                              border: `1px solid ${alpha(primary, 0.28)}`,
                                              '& .MuiChip-label': { px: 0.7 },
                                            }}
                                          />
                                        )}
                                      </Box>
                                      {avisoIncompleto && (
                                        <Typography
                                          variant="caption"
                                          sx={{
                                            display: 'block',
                                            mt: 0.25,
                                            fontSize: 9.8,
                                            fontWeight: 500,
                                            color: '#f59e0b',
                                          }}
                                        >
                                          {avisoIncompleto}
                                        </Typography>
                                      )}
                                    </Box>
                                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          display: 'block',
                                          fontSize: 9.5,
                                          fontWeight: 600,
                                          color: primary,
                                          textTransform: 'uppercase',
                                          letterSpacing: '0.04em',
                                          mb: 0.25,
                                        }}
                                      >
                                        Prom. Anual
                                      </Typography>
                                      <NotaPill valor={mat.promedioNumeral} tieneNota={mat.tieneTodos} isDark={isDark} destacado />
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          display: 'block',
                                          mt: 0.25,
                                          fontSize: 9.5,
                                          fontWeight: 500,
                                          letterSpacing: mat.tieneTodos ? '0.01em' : '0.14em',
                                          color: mat.tieneTodos ? 'text.secondary' : 'text.disabled',
                                          maxWidth: 110,
                                        }}
                                      >
                                        {mat.promedioLiteral}
                                      </Typography>
                                    </Box>
                                  </Box>

                                  {/* Nivel 2: 3 trimestres iguales (nota oficial consolidada) */}
                                  <Box
                                    sx={{
                                      display: 'grid',
                                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                      gap: 0.75,
                                    }}
                                  >
                                    {[
                                      { label: '1er. Trim.', val: mat.t1, ok: mat.tiene1 },
                                      { label: '2do. Trim.', val: mat.t2, ok: mat.tiene2 },
                                      { label: '3er. Trim.', val: mat.t3, ok: mat.tiene3 },
                                    ].map((tri) => (
                                      <Box
                                        key={tri.label}
                                        sx={{
                                          display: 'flex',
                                          flexDirection: 'column',
                                          alignItems: 'center',
                                          gap: 0.4,
                                          py: 0.6,
                                          px: 0.5,
                                          borderRadius: 1.75,
                                          bgcolor: isDark ? alpha('#fff', 0.03) : alpha(primary, 0.035),
                                          border: `1px solid ${borderLine}`,
                                        }}
                                      >
                                        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ fontSize: 9.8 }}>
                                          {tri.label}
                                        </Typography>
                                        <NotaPill valor={tri.val} tieneNota={tri.ok} isDark={isDark} />
                                      </Box>
                                    ))}
                                  </Box>

                                  {/* Nivel 3 (solo fusionadas): desglose real por trimestre alineado */}
                                  {esCombinada && (
                                    <Box
                                      sx={{
                                        mt: 1,
                                        pt: 0.9,
                                        borderTop: `1px dashed ${borderLine}`,
                                        bgcolor: isDark ? alpha('#fff', 0.018) : alpha(primary, 0.022),
                                        borderRadius: 1.75,
                                        px: 1,
                                        pb: 0.85,
                                      }}
                                    >
                                      <Stack spacing={0.85}>
                                        {componentes.map((comp, cIdx) => (
                                          <Box key={`${comp.codigo}-${cIdx}`}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.4 }}>
                                              <SubdirectoryArrowRightRoundedIcon
                                                sx={{ fontSize: 13, color: 'text.disabled', flexShrink: 0 }}
                                              />
                                              <Typography
                                                variant="caption"
                                                sx={{ fontSize: 10.5, fontWeight: 400, color: 'text.secondary', flex: 1, minWidth: 0 }}
                                                noWrap
                                              >
                                                {comp.nombre}
                                              </Typography>
                                              <Chip
                                                size="small"
                                                label={`${comp.porcentaje}%`}
                                                sx={{
                                                  height: 16,
                                                  fontSize: 9,
                                                  fontWeight: 600,
                                                  bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                                                  color: 'text.secondary',
                                                  '& .MuiChip-label': { px: 0.6 },
                                                }}
                                              />
                                            </Box>
                                            <Box
                                              sx={{
                                                display: 'grid',
                                                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                                                gap: 0.75,
                                                textAlign: 'center',
                                              }}
                                            >
                                              <Box><NotaComponenteCell nota={comp.t1} isDark={isDark} /></Box>
                                              <Box><NotaComponenteCell nota={comp.t2} isDark={isDark} /></Box>
                                              <Box><NotaComponenteCell nota={comp.t3} isDark={isDark} /></Box>
                                            </Box>
                                          </Box>
                                        ))}
                                      </Stack>
                                    </Box>
                                  )}
                                </Box>
                              );
                            })}
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            </>
          )}

          {/* ── 4. PIE: INFORME DE PROMOCIÓN / ANUAL ── */}
          <Box
            sx={{
              display: 'flex',
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              flexDirection: { xs: 'column', md: 'row' },
              flexWrap: 'wrap',
              gap: 1.5,
              mt: 2,
              pt: 1.75,
              borderTop: `1px solid ${borderLine}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="body2" fontWeight={600} sx={{ fontSize: 12.5 }}>
                {esInicial ? 'Informe anual del proceso educativo:' : 'Informe de Promoción:'}
              </Typography>
              {textoPromocion ? (
                <Chip
                  size="small"
                  icon={
                    esRetenido
                      ? <CancelRoundedIcon sx={{ fontSize: '15px !important' }} />
                      : <CheckCircleRoundedIcon sx={{ fontSize: '15px !important' }} />
                  }
                  label={textoPromocion}
                  sx={{
                    height: 'auto',
                    py: 0.4,
                    fontWeight: 600,
                    fontSize: 12,
                    bgcolor: alpha(esRetenido ? '#ef4444' : '#10b981', isDark ? 0.18 : 0.1),
                    color: esRetenido ? '#ef4444' : '#10b981',
                    border: `1px solid ${alpha(esRetenido ? '#ef4444' : '#10b981', 0.35)}`,
                    '& .MuiChip-icon': { color: esRetenido ? '#ef4444' : '#10b981' },
                  }}
                />
              ) : (
                <Chip
                  size="small"
                  icon={<HourglassEmptyRoundedIcon sx={{ fontSize: '14px !important' }} />}
                  label="Gestión en curso (pendiente de cierre de los 3 trimestres)"
                  sx={{
                    height: 'auto',
                    py: 0.35,
                    fontWeight: 500,
                    fontSize: 11.5,
                    bgcolor: isDark ? alpha('#fff', 0.05) : alpha('#000', 0.04),
                    color: 'text.secondary',
                    border: `1px solid ${borderLine}`,
                    '& .MuiChip-label': { whiteSpace: 'normal' },
                  }}
                />
              )}
            </Box>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{ width: { xs: '100%', md: 'auto' } }}
            >
              <Button
                variant="outlined"
                size="small"
                onClick={onVerDetalle}
                startIcon={<InsightsRoundedIcon sx={{ fontSize: 17 }} />}
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                  minHeight: { xs: 38, sm: 32 },
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 12.5,
                  borderColor: alpha(primary, 0.5),
                  color: primary,
                  '&:hover': {
                    borderColor: primary,
                    bgcolor: alpha(primary, isDark ? 0.12 : 0.06),
                  },
                }}
              >
                {esInicial ? 'Ver indicadores en detalle' : 'Ver notas por dimensión'}
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={onDescargarPDF}
                disabled={descargandoPDF}
                startIcon={
                  descargandoPDF
                    ? <CircularProgress size={14} sx={{ color: isDark ? '#000' : '#fff' }} />
                    : <PictureAsPdfRoundedIcon sx={{ fontSize: 16 }} />
                }
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                  minHeight: { xs: 38, sm: 32 },
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: 12.5,
                  background: primaryGrad,
                  color: isDark ? '#000' : '#fff',
                  boxShadow: `0 4px 12px ${alpha(primary, 0.3)}`,
                  '&:hover': { background: primaryGrad, filter: 'brightness(1.06)' },
                }}
              >
                {descargandoPDF ? 'Generando...' : 'Descargar PDF'}
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* ══ SECCIÓN SECUNDARIA: ÁREAS DE APOYO (solo si tienen nota) ══ */}
      {materiasApoyo.length > 0 && (
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: `1px solid ${borderLine}`,
            background: isDark ? alpha('#fff', 0.025) : '#fafafa',
          }}
        >
          <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 1,
                mb: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <InfoOutlinedIcon sx={{ fontSize: 18, color: primary }} />
                <Typography variant="subtitle2" fontWeight={600}>
                  Áreas de Apoyo Complementarias
                </Typography>
              </Box>
              <Chip
                size="small"
                label="Visible solo en plataforma · No incluida en libreta oficial"
                sx={{
                  height: 'auto',
                  py: 0.25,
                  fontSize: 10.5,
                  fontWeight: 500,
                  bgcolor: alpha(primary, isDark ? 0.14 : 0.08),
                  color: primary,
                  border: `1px solid ${alpha(primary, 0.28)}`,
                  '& .MuiChip-label': { whiteSpace: 'normal' },
                }}
              />
            </Box>

            <Divider sx={{ mb: 1.5, borderColor: borderLine }} />

            {/* Escritorio: tabla */}
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 560 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, fontSize: 11, color: 'text.secondary', borderColor: borderLine }}>
                        Área / Materia
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, fontSize: 11, color: 'text.secondary', borderColor: borderLine }}>
                        1er. Trim.
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, fontSize: 11, color: 'text.secondary', borderColor: borderLine }}>
                        2do. Trim.
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, fontSize: 11, color: 'text.secondary', borderColor: borderLine }}>
                        3er. Trim.
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 600, fontSize: 11, color: primary, borderColor: borderLine }}>
                        Prom. Anual
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {materiasApoyo.map((ap, i) => (
                      <TableRow key={`${ap.codigo}-${i}`}>
                        <TableCell sx={{ borderColor: borderLine }}>
                          <Typography variant="body2" fontWeight={500} sx={{ fontSize: 12.5 }}>
                            {ap.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>
                            {ap.campo}
                          </Typography>
                        </TableCell>
                        <TableCell align="center" sx={{ borderColor: borderLine }}>
                          <NotaPill valor={ap.t1} tieneNota={ap.tiene1} isDark={isDark} />
                        </TableCell>
                        <TableCell align="center" sx={{ borderColor: borderLine }}>
                          <NotaPill valor={ap.t2} tieneNota={ap.tiene2} isDark={isDark} />
                        </TableCell>
                        <TableCell align="center" sx={{ borderColor: borderLine }}>
                          <NotaPill valor={ap.t3} tieneNota={ap.tiene3} isDark={isDark} />
                        </TableCell>
                        <TableCell align="center" sx={{ borderColor: borderLine }}>
                          {ap.tieneTodos ? (
                            <NotaPill valor={ap.promedioNumeral} tieneNota isDark={isDark} destacado />
                          ) : (
                            <Typography variant="caption" color="text.disabled" fontWeight={500} sx={{ letterSpacing: '0.15em' }}>
                              _ _ _
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            {/* Móvil: tarjetas compactas */}
            <Stack spacing={1.25} sx={{ display: { xs: 'flex', md: 'none' } }}>
              {materiasApoyo.map((ap, i) => (
                <Box
                  key={`${ap.codigo}-${i}`}
                  sx={{
                    p: 1.35,
                    borderRadius: 2,
                    border: `1px solid ${borderLine}`,
                    bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={500} sx={{ fontSize: 12.5 }}>
                        {ap.nombre}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10.5 }}>
                        {ap.campo}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                      <Typography variant="caption" sx={{ display: 'block', fontSize: 9.5, fontWeight: 600, color: primary }}>
                        Prom.
                      </Typography>
                      {ap.tieneTodos ? (
                        <NotaPill valor={ap.promedioNumeral} tieneNota isDark={isDark} destacado />
                      ) : (
                        <Typography variant="caption" color="text.disabled" fontWeight={500} sx={{ letterSpacing: '0.14em' }}>
                          _ _ _
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 0.75 }}>
                    {[
                      { label: '1er. Trim.', val: ap.t1, ok: ap.tiene1 },
                      { label: '2do. Trim.', val: ap.t2, ok: ap.tiene2 },
                      { label: '3er. Trim.', val: ap.t3, ok: ap.tiene3 },
                    ].map((tri) => (
                      <Box
                        key={tri.label}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 0.35,
                          py: 0.55,
                          borderRadius: 1.5,
                          bgcolor: isDark ? alpha('#fff', 0.03) : alpha(primary, 0.035),
                          border: `1px solid ${borderLine}`,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" fontWeight={500} sx={{ fontSize: 9.8 }}>
                          {tri.label}
                        </Typography>
                        <NotaPill valor={tri.val} tieneNota={tri.ok} isDark={isDark} />
                      </Box>
                    ))}
                  </Box>
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
};

export default VistaLibretaEscolar;
