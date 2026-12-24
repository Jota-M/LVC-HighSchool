// client/src/components/fusionMaterias/common.tsx
'use client';

import React from 'react';
import {
  Paper,
  Box,
  Typography,
  Tooltip,
  useTheme,
  alpha,
  keyframes,
} from '@mui/material';
import {
  MergeTypeRounded as MergeTypeRoundedIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { FusionComponente } from '@/services/materiaFusionService';

export const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

export const SEGMENT_COLORS = [
  '#0288d1',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
];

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
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color,
  subtitle,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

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
          '& svg': { fontSize: 100 },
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
          }}
        >
          {value}
        </Typography>

        {subtitle && (
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontWeight: 500 }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};

export const getCampoColor = (titulo?: string): string => {
  const u = (titulo || '').toUpperCase();
  if (u.includes('COMUNIDAD')) return '#ec4899';
  if (u.includes('CIENCIA')) return '#3b82f6';
  if (u.includes('VIDA')) return '#10b981';
  if (u.includes('COSMOS')) return '#f59e0b';
  return '#6366f1';
};

export const getCampoCorto = (titulo?: string): string => {
  const u = (titulo || '').toUpperCase();
  if (u.includes('COMUNIDAD')) return 'Comunidad y Sociedad';
  if (u.includes('CIENCIA')) return 'Ciencia y Tecnología';
  if (u.includes('VIDA')) return 'Vida, Tierra y Territorio';
  if (u.includes('COSMOS')) return 'Cosmos y Pensamiento';
  return titulo || 'General';
};

export const getMateriaInitials = (nombre?: string, codigo?: string): string => {
  if (codigo && codigo.trim().length > 0) {
    const clean = codigo.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (clean.length >= 2) return clean.slice(0, 3);
  }
  const words = (nombre || '')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return (nombre || 'MA').slice(0, 2).toUpperCase();
};

export const getModalidadBadgeConfig = (esFusionada: boolean, gold: string) => {
  if (esFusionada) {
    return {
      label: 'Fusionada',
      color: '#10b981',
      bg: alpha('#10b981', 0.15),
      icon: <MergeTypeRoundedIcon sx={{ fontSize: 13, color: '#10b981 !important' }} />,
    };
  }
  return {
    label: 'Directa',
    color: gold,
    bg: alpha(gold, 0.14),
    icon: <CheckCircleIcon sx={{ fontSize: 13, color: `${gold} !important` }} />,
  };
};

interface BarraPonderacionProps {
  componentes: Array<Pick<FusionComponente, 'origen_gm_id' | 'origen_nombre' | 'origen_codigo' | 'porcentaje'>>;
  height?: number;
}

export const BarraPonderacion: React.FC<BarraPonderacionProps> = ({
  componentes,
  height = 8,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const total = componentes.reduce((acc, c) => acc + (Number(c.porcentaje) || 0), 0);

  return (
    <Box
      sx={{
        display: 'flex',
        width: '100%',
        height,
        borderRadius: height / 2,
        overflow: 'hidden',
        bgcolor: isDark ? alpha('#fff', 0.08) : alpha('#000', 0.08),
        gap: '2px',
      }}
    >
      {componentes.map((comp, idx) => {
        const pct = Math.max(0, Number(comp.porcentaje) || 0);
        const widthPct = total > 100 ? (pct / total) * 100 : pct;
        const color = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
        return (
          <Tooltip
            key={`${comp.origen_gm_id}-${idx}`}
            title={`${comp.origen_nombre || comp.origen_codigo || `Componente ${idx + 1}`}: ${pct}%`}
            arrow
          >
            <Box
              sx={{
                width: `${widthPct}%`,
                height: '100%',
                bgcolor: color,
                transition: 'width 0.25s ease',
              }}
            />
          </Tooltip>
        );
      })}
    </Box>
  );
};
