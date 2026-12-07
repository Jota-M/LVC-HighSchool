'use client';

import React, { useEffect, useState } from 'react';
import { Backdrop, Box, Typography, alpha, useTheme } from '@mui/material';
import { AutoAwesomeRounded as AutoAwesomeIcon } from '@mui/icons-material';

const PDC_LOADING_MSGS = [
  'Analizando los contenidos curriculares…',
  'Organizando los bloques semanales…',
  'Redactando Práctica, Teoría, Valoración y Producción…',
  'Formulando criterios de evaluación (SER, SABER, HACER)…',
  'Ajustando recursos, períodos y adaptaciones…',
  'Finalizando tu Plan de Desarrollo Curricular…',
];

interface PdcLoadingOverlayProps {
  open: boolean;
  title?: string;
}

export const PdcLoadingOverlay: React.FC<PdcLoadingOverlayProps> = ({
  open,
  title = 'Generando PDC con IA',
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accentColor = isDark ? '#facc15' : '#0288d1';
  const accentEnd = isDark ? '#f59e0b' : '#01579b';
  const gradBg = `linear-gradient(135deg, ${accentColor} 0%, ${accentEnd} 100%)`;

  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!open) {
      setMsgIdx(0);
      return;
    }
    const interval = setInterval(() => {
      setMsgIdx((i) => (i + 1) % PDC_LOADING_MSGS.length);
    }, 2600);
    return () => clearInterval(interval);
  }, [open]);

  if (!open) return null;

  return (
    <Backdrop
      open={open}
      sx={{
        zIndex: (t) => t.zIndex.modal + 10,
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        bgcolor: isDark ? 'rgba(9,16,29,0.88)' : 'rgba(255,255,255,0.88)',
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        '@keyframes pdc-pulse-ring': {
          '0%': { transform: 'scale(0.85)', opacity: 0.7 },
          '50%': { transform: 'scale(1.18)', opacity: 0.18 },
          '100%': { transform: 'scale(0.85)', opacity: 0.7 },
        },
        '@keyframes pdc-spin': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        '@keyframes pdc-fade-up': {
          from: { opacity: 0, transform: 'translateY(5px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        '@keyframes pdc-bar': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(350%)' },
        },
      }}
    >
      {/* Orb animado */}
      <Box
        sx={{
          position: 'relative',
          width: 82,
          height: 82,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {[1, 2].map((n) => (
          <Box
            key={n}
            sx={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              border: `1.5px solid ${alpha(accentColor, 0.35 / n)}`,
              animation: `pdc-pulse-ring ${1.6 + n * 0.5}s ease-in-out ${n * 0.2}s infinite`,
            }}
          />
        ))}
        <Box
          sx={{
            position: 'absolute',
            inset: 6,
            borderRadius: '50%',
            border: '2.5px solid transparent',
            borderTopColor: accentColor,
            borderRightColor: alpha(accentEnd, 0.45),
            animation: 'pdc-spin 1s linear infinite',
          }}
        />
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '50%',
            background: gradBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 24px ${alpha(accentColor, 0.5)}`,
          }}
        >
          <AutoAwesomeIcon sx={{ color: isDark ? '#000' : '#fff', fontSize: 25 }} />
        </Box>
      </Box>

      {/* Textos */}
      <Box sx={{ textAlign: 'center', maxWidth: 340, px: 2 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.08rem', color: 'text.primary', mb: 0.6 }}>
          {title}
        </Typography>
        <Typography
          key={msgIdx}
          sx={{
            fontSize: '0.84rem',
            color: 'text.secondary',
            fontWeight: 500,
            animation: 'pdc-fade-up 0.35s ease both',
          }}
        >
          {PDC_LOADING_MSGS[msgIdx]}
        </Typography>
        <Typography variant="caption" color="text.disabled" sx={{ display: 'block', mt: 1 }}>
          Esto puede tardar unos segundos…
        </Typography>
      </Box>

      {/* Barra indeterminada */}
      <Box
        sx={{
          width: 210,
          height: 4,
          borderRadius: '99px',
          bgcolor: isDark ? alpha('#fff', 0.08) : alpha('#000', 0.08),
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            width: '40%',
            height: '100%',
            borderRadius: '99px',
            background: gradBg,
            animation: 'pdc-bar 1.35s ease-in-out infinite',
          }}
        />
      </Box>
    </Backdrop>
  );
};
