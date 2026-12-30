// components/cursosVacacionales/CursosPopulares.tsx
'use client';

import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  LinearProgress,
  Chip,
  Skeleton,
  Button,
  IconButton,
  Tooltip,
  Stack,
  alpha,
} from '@mui/material';
import {
  EmojiEvents as EmojiEventsIcon,
  LocalFireDepartment as LocalFireDepartmentIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import cursoVacacionalService from '@/services/cursoVacacionalService';
import { getOcupacionColor, usePalette } from './common';

interface CursosPopularesProps {
  periodoId: number;
}

interface CursoPopular {
  id: number;
  nombre: string;
  codigo: string | null;
  cupos_totales: number;
  cupos_ocupados: number;
  cupos_disponibles: number;
  costo: number;
  porcentaje_ocupacion: number;
}

export const CursosPopulares: React.FC<CursosPopularesProps> = ({ periodoId }) => {
  const router = useRouter();
  const { isDark, gold: accentColor } = usePalette();

  const { data: cursos, isLoading } = useQuery<CursoPopular[]>({
    queryKey: ['cursos-populares', periodoId],
    queryFn: async () => {
      const response = await cursoVacacionalService.cursos.listar({
        periodo_vacacional_id: periodoId,
        activo: true,
        limit: 100,
      });

      return (response.cursos || [])
        .sort((a, b) => (Number(b.cupos_ocupados) || 0) - (Number(a.cupos_ocupados) || 0))
        .slice(0, 5)
        .map((curso) => {
          const totales = Number(curso.cupos_totales) || 0;
          const ocupados = Number(curso.cupos_ocupados) || 0;
          const disponibles = Number(curso.cupos_disponibles) || 0;
          const pct = totales > 0 ? Math.min(100, Math.round((ocupados / totales) * 100)) : 0;

          return {
            id: curso.id,
            nombre: curso.nombre,
            codigo: curso.codigo,
            cupos_totales: totales,
            cupos_ocupados: ocupados,
            cupos_disponibles: disponibles,
            costo: Number(curso.costo) || 0,
            porcentaje_ocupacion: pct,
          };
        });
    },
    enabled: !!periodoId,
  });

  const getMedalColor = (index: number) => {
    switch (index) {
      case 0:
        return '#eab308'; // Oro
      case 1:
        return '#94a3b8'; // Plata
      case 2:
        return '#d97706'; // Bronce
      default:
        return '#64748b';
    }
  };

  const handleVerCurso = (cursoId: number) => {
    router.push(`/dashboard/CursosVacacionales/cursos/${cursoId}`);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2.5, md: 3 },
        height: '100%',
        borderRadius: '18px',
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        boxShadow: isDark
          ? '0 4px 20px rgba(0,0,0,0.2)'
          : '0 4px 20px rgba(0,0,0,0.03)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.8 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: alpha('#f59e0b', 0.14),
              color: '#f59e0b',
              flexShrink: 0,
            }}
          >
            <TrendingUpIcon />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>
              Cursos Más Populares
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Top 5 con mayor ocupación
            </Typography>
          </Box>
        </Box>

        <Button
          size="small"
          endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
          onClick={() => router.push('/dashboard/CursosVacacionales/cursos')}
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 700,
            fontSize: '0.78rem',
            color: accentColor,
            '&:hover': {
              bgcolor: alpha(accentColor, 0.1),
            },
          }}
        >
          Ver todos
        </Button>
      </Box>

      {/* Content */}
      {isLoading ? (
        <Stack spacing={1.5}>
          {[...Array(5)].map((_, index) => (
            <Box
              key={index}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.5,
                borderRadius: '14px',
                border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
              }}
            >
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="60%" height={20} />
                <Skeleton width="100%" height={8} sx={{ mt: 1, borderRadius: 4 }} />
              </Box>
            </Box>
          ))}
        </Stack>
      ) : !cursos || cursos.length === 0 ? (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            py: 5,
          }}
        >
          <LocalFireDepartmentIcon
            sx={{ fontSize: 52, color: 'text.secondary', opacity: 0.3, mb: 1 }}
          />
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            No hay cursos registrados aún
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.4 }}>
            Crea cursos activos en este periodo para ver su demanda.
          </Typography>
        </Box>
      ) : (
        <Stack spacing={1.2}>
          {cursos.map((curso, index) => {
            const medalColor = getMedalColor(index);
            const ocupColor = getOcupacionColor(curso.porcentaje_ocupacion);
            const estaLleno = curso.cupos_totales > 0 && curso.cupos_disponibles <= 0;

            return (
              <Box
                key={curso.id}
                onClick={() => handleVerCurso(curso.id)}
                sx={{
                  p: 1.5,
                  borderRadius: '14px',
                  border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
                  bgcolor: isDark ? alpha('#fff', 0.015) : alpha('#000', 0.01),
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    borderColor: accentColor,
                    bgcolor: alpha(accentColor, isDark ? 0.06 : 0.03),
                    transform: 'translateX(2px)',
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: alpha(medalColor, 0.14),
                    color: medalColor,
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    border: `1px solid ${alpha(medalColor, 0.28)}`,
                    flexShrink: 0,
                  }}
                >
                  {index < 3 ? <EmojiEventsIcon sx={{ fontSize: 20 }} /> : `#${index + 1}`}
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap', mb: 0.6 }}>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      noWrap
                      sx={{ maxWidth: { xs: 160, sm: 240 } }}
                    >
                      {curso.nombre}
                    </Typography>
                    {index === 0 && (
                      <Chip
                        label="Top #1"
                        size="small"
                        sx={{
                          height: 19,
                          fontSize: '0.62rem',
                          bgcolor: alpha('#eab308', 0.15),
                          color: '#eab308',
                          fontWeight: 800,
                        }}
                      />
                    )}
                    {estaLleno && (
                      <Chip
                        label="Lleno"
                        size="small"
                        sx={{
                          height: 19,
                          fontSize: '0.62rem',
                          bgcolor: alpha('#ef4444', 0.15),
                          color: '#ef4444',
                          fontWeight: 800,
                        }}
                      />
                    )}
                    <Chip
                      label={`Bs. ${curso.costo.toLocaleString('es-BO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`}
                      size="small"
                      sx={{
                        height: 19,
                        fontSize: '0.62rem',
                        bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                        color: 'text.secondary',
                        fontWeight: 700,
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {curso.cupos_ocupados} / {curso.cupos_totales} cupos
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 800, color: estaLleno ? '#ef4444' : ocupColor }}
                    >
                      {curso.porcentaje_ocupacion}%
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={curso.porcentaje_ocupacion}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: alpha(estaLleno ? '#ef4444' : ocupColor, 0.15),
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 3,
                        bgcolor: estaLleno ? '#ef4444' : ocupColor,
                      },
                    }}
                  />
                </Box>

                <Tooltip title="Ver detalle del curso">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVerCurso(curso.id);
                    }}
                    sx={{
                      color: accentColor,
                      bgcolor: alpha(accentColor, 0.08),
                      flexShrink: 0,
                      '&:hover': {
                        bgcolor: alpha(accentColor, 0.18),
                      },
                    }}
                  >
                    <VisibilityIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
};
