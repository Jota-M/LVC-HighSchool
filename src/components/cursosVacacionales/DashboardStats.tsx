// components/cursosVacacionales/DashboardStats.tsx
'use client';

import React from 'react';
import { Box, Grid, Typography, Chip, alpha } from '@mui/material';
import {
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  HourglassEmpty as HourglassEmptyIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material';
import { EstadisticasPeriodo } from '@/types/cursoVacacionalTypes';
import { StatCard, usePalette } from './common';

interface DashboardStatsProps {
  estadisticas: EstadisticasPeriodo | undefined;
  isLoading: boolean;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ estadisticas, isLoading }) => {
  const { gold } = usePalette();

  const totalInscripciones = Number(estadisticas?.total_inscripciones) || 0;
  const totalEstudiantes = Number(estadisticas?.total_estudiantes) || 0;
  const pendientes = Number(estadisticas?.pendientes) || 0;
  const verificadas = Number(estadisticas?.verificadas) || 0;
  const activas = Number(estadisticas?.activas) || 0;
  const completadas = Number(estadisticas?.completadas) || 0;
  const retiradas = Number(estadisticas?.retiradas) || 0;
  const rechazadas = Number(estadisticas?.rechazadas) || 0;
  const expiradas = Number(estadisticas?.expiradas) || 0;
  const pagosVerificados = Number(estadisticas?.pagos_verificados) || 0;
  const totalIngresos = Number(estadisticas?.total_ingresos) || 0;

  const tasaVerificacion =
    totalInscripciones > 0 ? Math.round((pagosVerificados / totalInscripciones) * 100) : 0;

  const ingresosFormateados = `Bs. ${totalIngresos.toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <Box sx={{ mb: 3 }}>
      <Grid container spacing={3} sx={{ mb: 2.5 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Total Inscripciones"
            value={totalInscripciones}
            icon={<PeopleIcon />}
            color={gold}
            subtitle={`${totalEstudiantes} ${totalEstudiantes === 1 ? 'grupo / registro' : 'grupos / registros'} en el periodo`}
            isLoading={isLoading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Pagos Verificados"
            value={pagosVerificados}
            icon={<CheckCircleIcon />}
            color="#10b981"
            subtitle={`${tasaVerificacion}% del total · ${activas} cursando`}
            isLoading={isLoading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Pendientes de Pago"
            value={pendientes}
            icon={<HourglassEmptyIcon />}
            color="#f59e0b"
            subtitle="En espera de confirmación o pago"
            isLoading={isLoading}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatCard
            title="Ingresos Recaudados"
            value={ingresosFormateados}
            icon={<AttachMoneyIcon />}
            color="#3b82f6"
            subtitle="Recaudación neta verificada"
            isLoading={isLoading}
            compactValue
          />
        </Grid>
      </Grid>

      {/* Sub-barra de distribución por estado (referencia Reserva de Cupos) */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: 'text.secondary',
            textTransform: 'uppercase',
            letterSpacing: 0.5,
          }}
        >
          Distribución por Estado:
        </Typography>

        <Chip
          size="small"
          label={`Verificadas: ${isLoading ? '...' : verificadas}`}
          sx={{
            fontWeight: 700,
            bgcolor: alpha('#3b82f6', 0.12),
            color: '#3b82f6',
            border: `1px solid ${alpha('#3b82f6', 0.25)}`,
          }}
        />
        <Chip
          size="small"
          label={`Activas: ${isLoading ? '...' : activas}`}
          sx={{
            fontWeight: 700,
            bgcolor: alpha('#10b981', 0.12),
            color: '#10b981',
            border: `1px solid ${alpha('#10b981', 0.25)}`,
          }}
        />
        <Chip
          size="small"
          label={`Completadas: ${isLoading ? '...' : completadas}`}
          sx={{
            fontWeight: 700,
            bgcolor: alpha('#8b5cf6', 0.12),
            color: '#8b5cf6',
            border: `1px solid ${alpha('#8b5cf6', 0.25)}`,
          }}
        />
        <Chip
          size="small"
          label={`Retiradas: ${isLoading ? '...' : retiradas}`}
          sx={{
            fontWeight: 700,
            bgcolor: alpha('#64748b', 0.12),
            color: '#64748b',
            border: `1px solid ${alpha('#64748b', 0.25)}`,
          }}
        />
        <Chip
          size="small"
          label={`Rechazadas: ${isLoading ? '...' : rechazadas}`}
          sx={{
            fontWeight: 700,
            bgcolor: alpha('#ef4444', 0.12),
            color: '#ef4444',
            border: `1px solid ${alpha('#ef4444', 0.25)}`,
          }}
        />
        {expiradas > 0 && (
          <Chip
            size="small"
            label={`Expiradas: ${expiradas}`}
            sx={{
              fontWeight: 700,
              bgcolor: alpha('#94a3b8', 0.12),
              color: '#94a3b8',
              border: `1px solid ${alpha('#94a3b8', 0.25)}`,
            }}
          />
        )}

        <Box sx={{ flexGrow: 1 }} />
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
          Tasa de verificación: <strong>{isLoading ? '...' : `${tasaVerificacion}%`}</strong>
        </Typography>
      </Box>
    </Box>
  );
};
