// components/cursosVacacionales/common.tsx
'use client';

import React from 'react';
import {
  Paper,
  Box,
  Typography,
  Skeleton,
  useTheme,
  alpha,
  keyframes,
} from '@mui/material';
import {
  HourglassEmpty as HourglassEmptyIcon,
  CheckCircle as CheckCircleIcon,
  School as SchoolIcon,
  Verified as VerifiedIcon,
  CancelOutlined as CancelIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { EstadoInscripcionVacacional } from '@/types/cursoVacacionalTypes';

export const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

export const usePalette = () => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gold = isDark ? '#facc15' : '#0288d1';
  const goldEnd = isDark ? '#f59e0b' : '#01579b';
  const gradBg = `linear-gradient(135deg, ${gold} 0%, ${goldEnd} 100%)`;
  return { theme, isDark, gold, goldEnd, gradBg };
};

export interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
  isLoading?: boolean;
  compactValue?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  subtitle,
  isLoading = false,
  compactValue = false,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (isLoading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 2.8,
          height: '100%',
          borderRadius: '18px',
          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Skeleton variant="rounded" width={48} height={48} sx={{ borderRadius: '12px' }} />
          <Skeleton variant="text" width="55%" height={20} />
        </Box>
        <Skeleton variant="text" width="45%" height={48} sx={{ mb: 0.5 }} />
        <Skeleton variant="text" width="70%" height={18} />
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.8,
        height: '100%',
        borderRadius: '18px',
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: `0 10px 22px ${alpha(color, 0.22)}`,
          borderColor: color,
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          right: -10,
          top: -10,
          opacity: 0.1,
          transform: 'rotate(15deg)',
          pointerEvents: 'none',
          '& svg': { fontSize: 100, color },
        }}
      >
        {icon}
      </Box>

      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: `${color}20`,
              flexShrink: 0,
              '& svg': { fontSize: 24, color },
            }}
          >
            {icon}
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {title}
          </Typography>
        </Box>

        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            color: 'text.primary',
            mb: 0.5,
            fontSize: compactValue
              ? { xs: '1.5rem', sm: '1.65rem', md: '1.85rem' }
              : { xs: '2rem', md: '2.5rem' },
            lineHeight: 1.15,
            wordBreak: 'break-word',
          }}
        >
          {value}
        </Typography>

        {subtitle && (
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export interface EstadoBadgeConfig {
  label: string;
  color: string;
  bg: string;
  icon: React.ReactElement;
}

export const getEstadoInscripcionBadgeConfig = (
  estado: EstadoInscripcionVacacional
): EstadoBadgeConfig => {
  switch (estado) {
    case 'pendiente':
      return {
        label: 'Pendiente',
        color: '#f59e0b',
        bg: alpha('#f59e0b', 0.15),
        icon: <HourglassEmptyIcon sx={{ fontSize: 13, color: '#f59e0b !important' }} />,
      };
    case 'pago_verificado':
      return {
        label: 'Verificado',
        color: '#3b82f6',
        bg: alpha('#3b82f6', 0.15),
        icon: <CheckCircleIcon sx={{ fontSize: 13, color: '#3b82f6 !important' }} />,
      };
    case 'activo':
      return {
        label: 'Activo',
        color: '#10b981',
        bg: alpha('#10b981', 0.15),
        icon: <SchoolIcon sx={{ fontSize: 13, color: '#10b981 !important' }} />,
      };
    case 'completado':
      return {
        label: 'Completado',
        color: '#8b5cf6',
        bg: alpha('#8b5cf6', 0.15),
        icon: <VerifiedIcon sx={{ fontSize: 13, color: '#8b5cf6 !important' }} />,
      };
    case 'retirado':
      return {
        label: 'Retirado',
        color: '#64748b',
        bg: alpha('#64748b', 0.15),
        icon: <CancelIcon sx={{ fontSize: 13, color: '#64748b !important' }} />,
      };
    case 'rechazado':
      return {
        label: 'Rechazado',
        color: '#ef4444',
        bg: alpha('#ef4444', 0.15),
        icon: <CloseIcon sx={{ fontSize: 13, color: '#ef4444 !important' }} />,
      };
    case 'expirado':
      return {
        label: 'Expirado',
        color: '#94a3b8',
        bg: alpha('#94a3b8', 0.15),
        icon: <HourglassEmptyIcon sx={{ fontSize: 13, color: '#94a3b8 !important' }} />,
      };
    default:
      return {
        label: estado || 'Registrado',
        color: '#3b82f6',
        bg: alpha('#3b82f6', 0.15),
        icon: <CheckCircleIcon sx={{ fontSize: 13, color: '#3b82f6 !important' }} />,
      };
  }
};

export const getInitials = (nombres?: string, apellido?: string): string => {
  const n = nombres ? nombres.trim()[0] : '';
  const a = apellido ? apellido.trim()[0] : '';
  return `${n}${a}`.toUpperCase() || 'E';
};

export const getOcupacionColor = (porcentaje: number): string => {
  if (porcentaje >= 70) return '#10b981';
  if (porcentaje >= 40) return '#f59e0b';
  return '#3b82f6';
};
