// components/cursosVacacionales/InscripcionesRecientes.tsx
'use client';

import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  Skeleton,
  Button,
  IconButton,
  Tooltip,
  Stack,
  alpha,
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  Visibility as VisibilityIcon,
  ChevronRight as ChevronRightIcon,
  QrCode2 as QrCode2Icon,
  Payments as PaymentsIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { es } from 'date-fns/locale';
import { formatDistanceToNow } from 'date-fns/formatDistanceToNow';
import cursoVacacionalService from '@/services/cursoVacacionalService';
import { InscripcionVacacional } from '@/types/cursoVacacionalTypes';
import { getEstadoInscripcionBadgeConfig, getInitials, usePalette } from './common';

interface InscripcionesRecientesProps {
  periodoId: number;
}

export const InscripcionesRecientes: React.FC<InscripcionesRecientesProps> = ({ periodoId }) => {
  const router = useRouter();
  const { isDark, gold: accentColor } = usePalette();

  const { data: inscripciones, isLoading } = useQuery<InscripcionVacacional[]>({
    queryKey: ['inscripciones-recientes', periodoId],
    queryFn: async () => {
      const response = await cursoVacacionalService.inscripciones.listar({
        periodo_vacacional_id: periodoId,
        limit: 10,
        page: 1,
      });
      return (response.inscripciones || []).slice(0, 8);
    },
    enabled: !!periodoId,
    refetchInterval: 30000,
  });

  const formatTiempo = (fecha: string) => {
    try {
      return formatDistanceToNow(new Date(fecha), {
        addSuffix: true,
        locale: es,
      });
    } catch {
      return 'Hace un momento';
    }
  };

  const handleVerInscripcion = (inscripcionId: number) => {
    router.push(`/dashboard/CursosVacacionales/inscripciones/${inscripcionId}`);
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
          flexWrap: 'wrap',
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
              bgcolor: alpha('#10b981', 0.14),
              color: '#10b981',
              flexShrink: 0,
            }}
          >
            <PersonAddIcon />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.2 }}>
                Inscripciones Recientes
              </Typography>
              {!isLoading && inscripciones && inscripciones.length > 0 && (
                <Chip
                  label={inscripciones.length}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    bgcolor: alpha('#10b981', 0.14),
                    color: '#10b981',
                    border: `1px solid ${alpha('#10b981', 0.25)}`,
                  }}
                />
              )}
            </Box>
            <Typography variant="caption" color="text.secondary">
              Últimas 8 inscripciones del periodo
            </Typography>
          </Box>
        </Box>

        <Button
          size="small"
          endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
          onClick={() => router.push('/dashboard/CursosVacacionales/inscripciones')}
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
          Ver todas
        </Button>
      </Box>

      {/* Content */}
      {isLoading ? (
        <Stack spacing={1.2}>
          {[...Array(6)].map((_, index) => (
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
                <Skeleton width="55%" height={20} />
                <Skeleton width="40%" height={16} />
              </Box>
            </Box>
          ))}
        </Stack>
      ) : !inscripciones || inscripciones.length === 0 ? (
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
          <PersonAddIcon sx={{ fontSize: 52, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            No hay inscripciones aún
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.4 }}>
            Las nuevas inscripciones aparecerán aquí automáticamente.
          </Typography>
        </Box>
      ) : (
        <Stack
          spacing={1.2}
          sx={{
            maxHeight: 460,
            overflowY: 'auto',
            pr: 0.5,
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-track': {
              background: isDark ? alpha('#fff', 0.04) : alpha('#000', 0.04),
              borderRadius: '10px',
            },
            '&::-webkit-scrollbar-thumb': {
              background: isDark ? alpha('#fff', 0.18) : alpha('#000', 0.18),
              borderRadius: '10px',
            },
          }}
        >
          {inscripciones.map((inscripcion) => {
            const estadoCfg = getEstadoInscripcionBadgeConfig(inscripcion.estado);

            return (
              <Box
                key={inscripcion.id}
                onClick={() => handleVerInscripcion(inscripcion.id)}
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
                    bgcolor: estadoCfg.bg,
                    color: estadoCfg.color,
                    border: `1px solid ${alpha(estadoCfg.color, 0.25)}`,
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    flexShrink: 0,
                  }}
                >
                  {getInitials(inscripcion.nombres, inscripcion.apellido_paterno)}
                </Avatar>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, flexWrap: 'wrap', mb: 0.35 }}>
                    <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: 200 }}>
                      {inscripcion.nombres} {inscripcion.apellido_paterno}
                    </Typography>
                    <Chip
                      icon={estadoCfg.icon}
                      label={estadoCfg.label}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.62rem',
                        bgcolor: estadoCfg.bg,
                        color: estadoCfg.color,
                        fontWeight: 700,
                        border: `1px solid ${alpha(estadoCfg.color, 0.25)}`,
                        '& .MuiChip-icon': { ml: 0.4 },
                      }}
                    />
                  </Box>

                  <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                    {inscripcion.curso_nombre || 'Curso no especificado'}
                  </Typography>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mt: 0.5, flexWrap: 'wrap' }}>
                    <Chip
                      label={inscripcion.codigo_inscripcion}
                      size="small"
                      sx={{
                        height: 18,
                        fontFamily: 'monospace',
                        fontSize: '0.6rem',
                        fontWeight: 700,
                        bgcolor: alpha(accentColor, 0.1),
                        color: accentColor,
                      }}
                    />
                    {inscripcion.metodo_pago && (
                      <Chip
                        icon={
                          inscripcion.metodo_pago === 'qr' ? (
                            <QrCode2Icon sx={{ fontSize: 11 }} />
                          ) : (
                            <PaymentsIcon sx={{ fontSize: 11 }} />
                          )
                        }
                        label={inscripcion.metodo_pago === 'qr' ? 'QR' : 'Efectivo'}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.6rem',
                          fontWeight: 700,
                          bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                          color: 'text.secondary',
                          '& .MuiChip-icon': { ml: 0.35, color: 'text.secondary' },
                        }}
                      />
                    )}
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                      {formatTiempo(inscripcion.created_at)}
                    </Typography>
                  </Box>
                </Box>

                <Tooltip title="Ver inscripción">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVerInscripcion(inscripcion.id);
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
