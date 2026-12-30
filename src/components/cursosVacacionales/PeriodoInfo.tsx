// components/cursosVacacionales/PeriodoInfo.tsx
'use client';

import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  Grid,
  Button,
  LinearProgress,
  alpha,
} from '@mui/material';
import {
  CalendarMonth as CalendarMonthIcon,
  EventAvailable as EventAvailableIcon,
  School as SchoolIcon,
  Groups as GroupsIcon,
  AcUnit as AcUnitIcon,
  WbSunny as WbSunnyIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { PeriodoVacacional } from '@/types/cursoVacacionalTypes';
import { getOcupacionColor, usePalette } from './common';

interface PeriodoInfoProps {
  periodo: PeriodoVacacional;
  onGestionarPeriodos?: () => void;
}

export const PeriodoInfo: React.FC<PeriodoInfoProps> = ({ periodo, onGestionarPeriodos }) => {
  const { isDark, gold: accentColor } = usePalette();

  const isVerano = periodo.tipo === 'verano';
  const tipoColor = isVerano ? '#f59e0b' : '#0288d1';
  const tipoGradient = isVerano
    ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)';

  const formatFecha = (fecha?: string) => {
    if (!fecha) return 'Sin definir';
    const date = new Date(fecha);
    if (Number.isNaN(date.getTime())) return fecha;
    return new Intl.DateTimeFormat('es-BO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  const totalCursos = Number(periodo.total_cursos) || 0;
  const totalInscritos = Number(periodo.total_inscritos) || 0;
  const totalCupos = Number(periodo.total_cupos) || 0;
  const porcentajeOcupacion =
    totalCupos > 0 ? Math.min(100, Math.round((totalInscritos / totalCupos) * 100)) : 0;
  const ocupacionColor = getOcupacionColor(porcentajeOcupacion);

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        borderRadius: '18px',
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        boxShadow: isDark
          ? '0 4px 20px rgba(0,0,0,0.2)'
          : '0 4px 20px rgba(0,0,0,0.03)',
      }}
    >
      {/* Cabecera del Periodo Activo (referencia CuposAseguradosTab) */}
      <Box
        sx={{
          display: 'flex',
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: tipoGradient,
              color: '#fff',
              boxShadow: `0 6px 16px ${alpha(tipoColor, 0.3)}`,
              flexShrink: 0,
            }}
          >
            {isVerano ? <WbSunnyIcon sx={{ fontSize: 26 }} /> : <AcUnitIcon sx={{ fontSize: 26 }} />}
          </Box>

          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" fontWeight={800}>
                {periodo.nombre}
              </Typography>
              <Chip
                size="small"
                label={isVerano ? 'Verano' : 'Invierno'}
                sx={{
                  fontWeight: 800,
                  bgcolor: alpha(tipoColor, 0.14),
                  color: tipoColor,
                  border: `1px solid ${alpha(tipoColor, 0.28)}`,
                  fontSize: '0.68rem',
                  textTransform: 'uppercase',
                }}
              />
              {periodo.activo && (
                <Chip
                  size="small"
                  label="Activo"
                  sx={{
                    fontWeight: 800,
                    bgcolor: alpha('#10b981', 0.14),
                    color: '#10b981',
                    border: `1px solid ${alpha('#10b981', 0.28)}`,
                    fontSize: '0.68rem',
                  }}
                />
              )}
              {periodo.permite_inscripciones && (
                <Chip
                  size="small"
                  label="Inscripciones Abiertas"
                  sx={{
                    fontWeight: 700,
                    bgcolor: alpha('#3b82f6', 0.14),
                    color: '#3b82f6',
                    border: `1px solid ${alpha('#3b82f6', 0.28)}`,
                    fontSize: '0.68rem',
                  }}
                />
              )}
              {periodo.codigo && (
                <Chip
                  size="small"
                  label={periodo.codigo}
                  sx={{
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                    color: 'text.secondary',
                  }}
                />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              {periodo.descripcion || `Gestión vacacional ${periodo.anio} en curso.`}
            </Typography>
          </Box>
        </Box>

        {onGestionarPeriodos && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<SettingsIcon sx={{ fontSize: 18 }} />}
            onClick={onGestionarPeriodos}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              textTransform: 'none',
              px: 2.2,
              py: 0.85,
              borderColor: alpha(accentColor, 0.4),
              color: accentColor,
              flexShrink: 0,
              '&:hover': {
                borderColor: accentColor,
                bgcolor: alpha(accentColor, 0.1),
              },
            }}
          >
            Gestionar Periodos
          </Button>
        )}
      </Box>

      {/* Franja compacta de 4 indicadores del periodo */}
      <Grid container spacing={2} sx={{ mt: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box
            sx={{
              p: 1.8,
              height: '100%',
              borderRadius: '14px',
              bgcolor: isDark ? alpha('#fff', 0.025) : alpha('#000', 0.015),
              border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.07)}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
              <CalendarMonthIcon sx={{ fontSize: 16, color: tipoColor }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  color: 'text.secondary',
                  textTransform: 'uppercase',
                  fontSize: '0.64rem',
                  letterSpacing: 0.4,
                }}
              >
                Periodo del Curso
              </Typography>
            </Box>
            <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.4 }}>
              {formatFecha(periodo.fecha_inicio)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              hasta <strong>{formatFecha(periodo.fecha_fin)}</strong>
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box
            sx={{
              p: 1.8,
              height: '100%',
              borderRadius: '14px',
              bgcolor: isDark ? alpha('#fff', 0.025) : alpha('#000', 0.015),
              border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.07)}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.6 }}>
              <EventAvailableIcon sx={{ fontSize: 16, color: '#10b981' }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  color: '#10b981',
                  textTransform: 'uppercase',
                  fontSize: '0.64rem',
                  letterSpacing: 0.4,
                }}
              >
                Ventana de Inscripciones
              </Typography>
            </Box>
            <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.4 }}>
              {formatFecha(periodo.fecha_inicio_inscripciones)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              hasta <strong>{formatFecha(periodo.fecha_fin_inscripciones)}</strong>
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box
            sx={{
              p: 1.8,
              height: '100%',
              borderRadius: '14px',
              bgcolor: isDark ? alpha('#fff', 0.025) : alpha('#000', 0.015),
              border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.07)}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.4 }}>
              <SchoolIcon sx={{ fontSize: 16, color: '#3b82f6' }} />
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  color: '#3b82f6',
                  textTransform: 'uppercase',
                  fontSize: '0.64rem',
                  letterSpacing: 0.4,
                }}
              >
                Cursos Disponibles
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ color: '#3b82f6', my: 0.2 }}>
              {totalCursos}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              cursos activos en el periodo
            </Typography>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Box
            sx={{
              p: 1.8,
              height: '100%',
              borderRadius: '14px',
              bgcolor: isDark ? alpha('#fff', 0.025) : alpha('#000', 0.015),
              border: `1px solid ${alpha(ocupacionColor, 0.25)}`,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.4 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                <GroupsIcon sx={{ fontSize: 16, color: ocupacionColor }} />
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 800,
                    color: ocupacionColor,
                    textTransform: 'uppercase',
                    fontSize: '0.64rem',
                    letterSpacing: 0.4,
                  }}
                >
                  Ocupación Global
                </Typography>
              </Box>
              {totalCupos > 0 && (
                <Chip
                  size="small"
                  label={`${porcentajeOcupacion}%`}
                  sx={{
                    height: 18,
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    bgcolor: alpha(ocupacionColor, 0.14),
                    color: ocupacionColor,
                  }}
                />
              )}
            </Box>
            <Typography variant="h5" fontWeight={800} sx={{ color: 'text.primary', my: 0.2 }}>
              {totalInscritos}
              {totalCupos > 0 && (
                <Typography
                  component="span"
                  variant="body2"
                  sx={{ color: 'text.secondary', fontWeight: 600, ml: 0.6 }}
                >
                  / {totalCupos} cupos
                </Typography>
              )}
            </Typography>
            {totalCupos > 0 ? (
              <LinearProgress
                variant="determinate"
                value={porcentajeOcupacion}
                sx={{
                  mt: 0.8,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: alpha(ocupacionColor, 0.15),
                  '& .MuiLinearProgress-bar': {
                    bgcolor: ocupacionColor,
                    borderRadius: 3,
                  },
                }}
              />
            ) : (
              <Typography variant="caption" color="text.secondary">
                cupos ocupados
              </Typography>
            )}
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};
