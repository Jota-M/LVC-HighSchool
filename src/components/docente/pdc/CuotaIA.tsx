'use client';

import React from 'react';
import { Box, Chip, LinearProgress, Tooltip, Typography, alpha, useTheme } from '@mui/material';
import { AutoAwesomeRounded as AutoAwesomeIcon } from '@mui/icons-material';
import type { PdcCuota } from '@/types/pdcTypes';

interface CuotaIAProps {
  cuota: PdcCuota | null;
  compact?: boolean;
}

export const CuotaIA: React.FC<CuotaIAProps> = ({ cuota, compact = false }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accentColor = isDark ? '#facc15' : '#0288d1';

  if (!cuota) return null;

  const pct = cuota.limite > 0 ? Math.min(100, Math.round((cuota.usadas / cuota.limite) * 100)) : 0;
  const agotada = cuota.restantes <= 0;

  if (compact) {
    return (
      <Tooltip
        title={`Usadas: ${cuota.usadas} de ${cuota.limite} este mes. Se reinicia el ${cuota.reinicia_el}`}
      >
        <Chip
          icon={<AutoAwesomeIcon sx={{ fontSize: '14px !important' }} />}
          label={`IA: ${cuota.restantes}/${cuota.limite} disponibles`}
          size="small"
          sx={{
            fontWeight: 700,
            fontSize: '0.75rem',
            bgcolor: agotada ? alpha('#ef4444', 0.12) : alpha(accentColor, 0.12),
            color: agotada ? '#ef4444' : accentColor,
            border: `1px solid ${alpha(agotada ? '#ef4444' : accentColor, 0.25)}`,
            '& .MuiChip-icon': { color: agotada ? '#ef4444' : accentColor },
          }}
        />
      </Tooltip>
    );
  }

  return (
    <Box
      sx={{
        p: 1.5,
        px: 2,
        borderRadius: '14px',
        border: `1px solid ${alpha(agotada ? '#ef4444' : isDark ? '#fff' : '#000', agotada ? 0.3 : 0.08)}`,
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        minWidth: 230,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
          <AutoAwesomeIcon sx={{ fontSize: 16, color: agotada ? '#ef4444' : accentColor }} />
          <Typography variant="caption" fontWeight={700} color="text.primary">
            Cuota IA mensual
          </Typography>
        </Box>
        <Typography
          variant="caption"
          fontWeight={800}
          sx={{ color: agotada ? '#ef4444' : accentColor }}
        >
          {cuota.restantes} / {cuota.limite}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{
          height: 5,
          borderRadius: 3,
          bgcolor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
          '& .MuiLinearProgress-bar': {
            bgcolor: agotada ? '#ef4444' : accentColor,
            borderRadius: 3,
          },
        }}
      />
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, fontSize: '0.68rem' }}>
        {agotada
          ? `Cuota agotada. Reinicia el ${cuota.reinicia_el}`
          : `${cuota.usadas} usadas · Reinicia el ${cuota.reinicia_el}`}
      </Typography>
    </Box>
  );
};
