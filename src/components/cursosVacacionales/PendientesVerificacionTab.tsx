// components/cursosVacacionales/PendientesVerificacionTab.tsx
'use client';

import React from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  Skeleton,
  Fade,
  alpha,
} from '@mui/material';
import {
  HourglassEmpty as HourglassEmptyIcon,
  Refresh as RefreshIcon,
  ListAlt as ListAltIcon,
  CheckCircle as CheckCircleIcon,
  QrCode2 as QrCode2Icon,
  Payments as PaymentsIcon,
  Person as PersonIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import cursoVacacionalService from '@/services/cursoVacacionalService';
import { InscripcionVacacional } from '@/types/cursoVacacionalTypes';
import { getInitials, usePalette } from './common';

interface PendientesVerificacionTabProps {
  periodoId: number;
  onVerTodasInscripciones: () => void;
}

export const PendientesVerificacionTab: React.FC<PendientesVerificacionTabProps> = ({
  periodoId,
  onVerTodasInscripciones,
}) => {
  const router = useRouter();
  const { isDark, gold: accentColor } = usePalette();

  const {
    data: pendientes,
    isLoading,
    isFetching,
    refetch,
  } = useQuery<InscripcionVacacional[]>({
    queryKey: ['inscripciones-pendientes-panel', periodoId],
    queryFn: async () => {
      const response = await cursoVacacionalService.inscripciones.listar({
        periodo_vacacional_id: periodoId,
        estado: 'pendiente',
        limit: 50,
        page: 1,
      });
      return response.inscripciones || [];
    },
    enabled: !!periodoId,
  });

  const totalPendientes = pendientes?.length || 0;

  return (
    <Box>
      {/* Header banner (referencia CuposAseguradosTab / SolicitudesAnulacionTab) */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: '18px',
          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
          boxShadow: isDark
            ? '0 4px 20px rgba(0,0,0,0.2)'
            : '0 4px 20px rgba(0,0,0,0.03)',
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
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#fff',
              boxShadow: '0 6px 16px rgba(245, 158, 11, 0.3)',
              flexShrink: 0,
            }}
          >
            <HourglassEmptyIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" fontWeight={800}>
                Inscripciones Pendientes de Pago / Verificación
              </Typography>
              {!isLoading && (
                <Chip
                  size="small"
                  label={`${totalPendientes} ${totalPendientes === 1 ? 'pendiente' : 'pendientes'}`}
                  sx={{
                    fontWeight: 800,
                    bgcolor: totalPendientes > 0 ? alpha('#f59e0b', 0.15) : alpha('#10b981', 0.15),
                    color: totalPendientes > 0 ? '#f59e0b' : '#10b981',
                    border: `1px solid ${alpha(totalPendientes > 0 ? '#f59e0b' : '#10b981', 0.3)}`,
                    fontSize: '0.68rem',
                  }}
                />
              )}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              Revisa y confirma las inscripciones que aún están esperando validación de pago QR o efectivo.
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            disabled={isFetching}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              textTransform: 'none',
              px: 2.2,
              py: 0.85,
              borderColor: alpha('#f59e0b', 0.45),
              color: '#f59e0b',
              '&:hover': {
                borderColor: '#f59e0b',
                bgcolor: alpha('#f59e0b', 0.1),
              },
            }}
          >
            {isFetching ? 'Actualizando...' : 'Actualizar'}
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ListAltIcon />}
            onClick={onVerTodasInscripciones}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              textTransform: 'none',
              px: 2.2,
              py: 0.85,
              borderColor: alpha(accentColor, 0.4),
              color: accentColor,
              '&:hover': {
                borderColor: accentColor,
                bgcolor: alpha(accentColor, 0.1),
              },
            }}
          >
            Ir a Inscripciones
          </Button>
        </Box>
      </Paper>

      {/* Content */}
      {isLoading ? (
        <Grid container spacing={2.5}>
          {[1, 2, 3, 4].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Skeleton variant="rounded" height={270} sx={{ borderRadius: '18px' }} />
            </Grid>
          ))}
        </Grid>
      ) : totalPendientes === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: '18px',
            bgcolor: isDark ? alpha('#10b981', 0.05) : alpha('#10b981', 0.03),
            border: `1px solid ${alpha('#10b981', 0.28)}`,
          }}
        >
          <CheckCircleIcon sx={{ fontSize: 60, color: '#10b981', mb: 1.5 }} />
          <Typography variant="h6" fontWeight={800} sx={{ color: '#10b981' }}>
            ¡Todo al día! No hay pagos pendientes por verificar.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.6 }}>
            Todas las inscripciones registradas en este periodo ya fueron procesadas.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          {(pendientes || []).map((ins) => {
            const esQR = ins.metodo_pago === 'qr';
            const monto = Number(ins.monto_pagado || ins.curso_costo || 0);

            return (
              <Grid key={ins.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    onClick={() =>
                      router.push(`/dashboard/CursosVacacionales/inscripciones/${ins.id}`)
                    }
                    sx={{
                      height: '100%',
                      borderRadius: '18px',
                      border: `1px solid ${alpha('#f59e0b', 0.4)}`,
                      bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        borderColor: '#f59e0b',
                        boxShadow: '0 10px 22px rgba(245, 158, 11, 0.2)',
                        '& .btn-gestionar': {
                          bgcolor: alpha('#f59e0b', 0.14),
                          borderColor: '#f59e0b',
                        },
                      },
                    }}
                  >
                    {/* Método de pago arriba izquierda */}
                    <Chip
                      icon={
                        esQR ? (
                          <QrCode2Icon sx={{ fontSize: 13 }} />
                        ) : (
                          <PaymentsIcon sx={{ fontSize: 13 }} />
                        )
                      }
                      label={ins.metodo_pago ? (esQR ? 'QR' : 'Efectivo') : 'Sin método'}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        zIndex: 1,
                        fontWeight: 700,
                        fontSize: '0.64rem',
                        height: 22,
                        bgcolor: isDark ? alpha('#fff', 0.07) : alpha('#000', 0.05),
                        color: 'text.secondary',
                        '& .MuiChip-icon': { ml: 0.4, color: 'text.secondary' },
                      }}
                    />

                    {/* Estado arriba derecha */}
                    <Chip
                      icon={<HourglassEmptyIcon sx={{ fontSize: 12, color: '#f59e0b !important' }} />}
                      label="Pendiente"
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        zIndex: 1,
                        fontWeight: 700,
                        fontSize: '0.64rem',
                        height: 22,
                        bgcolor: alpha('#f59e0b', 0.15),
                        color: '#f59e0b',
                        border: `1px solid ${alpha('#f59e0b', 0.3)}`,
                        '& .MuiChip-icon': { ml: 0.4 },
                      }}
                    />

                    <CardContent
                      sx={{
                        p: 2.2,
                        pt: 5,
                        textAlign: 'center',
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 58,
                          height: 58,
                          mx: 'auto',
                          mb: 1.2,
                          bgcolor: '#f59e0b',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '1.2rem',
                          border: `3px solid ${alpha('#f59e0b', 0.25)}`,
                          boxShadow: '0 6px 14px rgba(245, 158, 11, 0.25)',
                        }}
                      >
                        {getInitials(ins.nombres, ins.apellido_paterno)}
                      </Avatar>

                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        sx={{ fontSize: '0.98rem', lineHeight: 1.25, mb: 0.3 }}
                      >
                        {ins.nombres} {ins.apellido_paterno} {ins.apellido_materno || ''}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" fontWeight={600} noWrap>
                        {ins.curso_nombre || 'Curso no especificado'}
                      </Typography>

                      <Box sx={{ my: 1, display: 'flex', justifyContent: 'center', gap: 0.7, flexWrap: 'wrap' }}>
                        <Chip
                          label={ins.codigo_inscripcion}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            fontSize: '0.66rem',
                            height: 22,
                            bgcolor: alpha(accentColor, 0.1),
                            color: accentColor,
                          }}
                        />
                        <Chip
                          label={`Bs. ${monto.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.66rem',
                            height: 22,
                            bgcolor: alpha('#10b981', 0.12),
                            color: '#10b981',
                          }}
                        />
                      </Box>

                      <Box
                        sx={{
                          mt: 'auto',
                          pt: 1.4,
                          borderTop: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.7,
                          textAlign: 'left',
                          mb: 1.4,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                          <PersonIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            Tutor:
                          </Typography>
                          <Typography variant="caption" fontWeight={700} noWrap sx={{ ml: 'auto', maxWidth: '62%' }}>
                            {ins.nombre_tutor}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                          <Typography variant="caption" sx={{ fontSize: 13, lineHeight: 1 }}>
                            📱
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            Teléfono:
                          </Typography>
                          <Typography variant="caption" fontWeight={700} sx={{ ml: 'auto' }}>
                            {ins.telefono_tutor || 'S/N'}
                          </Typography>
                        </Box>
                      </Box>

                      <Button
                        className="btn-gestionar"
                        fullWidth
                        size="small"
                        variant="outlined"
                        endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/dashboard/CursosVacacionales/inscripciones/${ins.id}`);
                        }}
                        sx={{
                          borderRadius: '10px',
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.76rem',
                          borderColor: alpha('#f59e0b', 0.45),
                          color: '#f59e0b',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        Revisar / Verificar
                      </Button>
                    </CardContent>
                  </Card>
                </Fade>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};
