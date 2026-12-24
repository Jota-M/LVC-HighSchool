// client/src/components/fusionMaterias/ModalGuiaFusion.tsx
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Stack,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Close as CloseIcon,
  InfoOutlined as InfoOutlinedIcon,
  LockRounded as LockRoundedIcon,
  PieChartRounded as PieChartRoundedIcon,
  VerifiedUserRounded as VerifiedUserRoundedIcon,
} from '@mui/icons-material';

interface ModalGuiaFusionProps {
  open: boolean;
  onClose: () => void;
}

const PILARES = [
  {
    titulo: '1. Notas de docentes intactas',
    descripcion:
      'Cada docente continúa cargando calificaciones de manera normal en su materia (oficial o de apoyo). La fusión nunca sobrescribe ni borra las notas originales en la base de datos.',
    color: '#3b82f6',
    icon: <LockRoundedIcon sx={{ fontSize: 18 }} />,
  },
  {
    titulo: '2. Ponderación exacta del 100%',
    descripcion:
      'Elegís dos o más materias del grado y asignás porcentajes que sumen exactamente 100%. Podés replicar la regla en todos los grados del nivel en un solo paso.',
    color: '#10b981',
    icon: <PieChartRoundedIcon sx={{ fontSize: 18 }} />,
  },
  {
    titulo: '3. Cálculo estricto en Libreta y SIE',
    descripcion:
      'Si en un trimestre falta la nota de alguno de los componentes, la nota consolidada queda PENDIENTE en la Libreta y se omite con advertencia al exportar al SIE para evitar subir notas incompletas.',
    color: '#f59e0b',
    icon: <VerifiedUserRoundedIcon sx={{ fontSize: 18 }} />,
  },
];

export const ModalGuiaFusion: React.FC<ModalGuiaFusionProps> = ({ open, onClose }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // ── Tokens exactos de NuevoHorarioModal ──
  const brand = isDark ? '#facc15' : '#0288d1';
  const brandDim = isDark ? 'rgba(250,204,21,0.12)' : 'rgba(2,136,209,0.10)';
  const brandBorder = isDark ? 'rgba(250,204,21,0.25)' : 'rgba(2,136,209,0.25)';
  const bgModal = isDark ? '#09101dff' : '#ffffff';
  const bgField = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const borderField = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px !important',
          overflow: 'hidden',
          background: bgModal,
          border: `1.5px solid ${brandBorder}`,
          boxShadow: isDark
            ? '0 0 0 1px rgba(250,204,21,0.06), 0 32px 64px rgba(0,0,0,0.8)'
            : '0 32px 64px rgba(0,0,0,0.18)',
        },
      }}
    >
      {/* ── HEADER (Estilo exacto NuevoHorarioModal) ── */}
      <Box sx={{ px: 3, pt: 2.5, pb: 2, borderBottom: `1px solid ${borderField}`, background: brandDim }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
          <Box>
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: alpha(brand, 0.7),
                mb: 0.4,
              }}
            >
              Guía Rápida · Fusión SIE
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '9px',
                  flexShrink: 0,
                  background: alpha(brand, 0.15),
                  border: `1px solid ${alpha(brand, 0.3)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <InfoOutlinedIcon sx={{ color: brand, fontSize: 18 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', lineHeight: 1.1, color: 'text.primary' }}>
                ¿Cómo funciona la fusión?
              </Typography>
            </Box>
          </Box>

          <Box
            onClick={onClose}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              border: `1px solid ${borderField}`,
              color: 'text.secondary',
              transition: 'all 0.15s',
              '&:hover': {
                background: alpha(brand, 0.12),
                borderColor: alpha(brand, 0.4),
                color: brand,
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>

        <Box sx={{ height: 3, borderRadius: 2, background: brand, width: '100%' }} />
      </Box>

      {/* ── BODY ── */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        <Stack spacing={1.75}>
          {PILARES.map((pilar) => (
            <Box
              key={pilar.titulo}
              sx={{
                p: 2,
                borderRadius: '14px',
                background: bgField,
                border: `1px solid ${borderField}`,
                display: 'flex',
                gap: 1.75,
                alignItems: 'flex-start',
              }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '9px',
                  flexShrink: 0,
                  background: alpha(pilar.color, 0.14),
                  border: `1px solid ${alpha(pilar.color, 0.28)}`,
                  color: pilar.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {pilar.icon}
              </Box>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.35 }}>
                  {pilar.titulo}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {pilar.descripcion}
                </Typography>
              </Box>
            </Box>
          ))}
        </Stack>
      </DialogContent>

      {/* ── FOOTER (Estilo exacto NuevoHorarioModal) ── */}
      <Box
        sx={{
          px: 3,
          pb: 3,
          pt: 2,
          display: 'flex',
          justifyContent: 'flex-end',
          borderTop: `1px solid ${borderField}`,
        }}
      >
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            borderRadius: '10px',
            px: 3,
            fontWeight: 700,
            textTransform: 'none',
            background: brand,
            color: isDark ? '#000' : '#fff',
            boxShadow: `0 4px 16px ${alpha(brand, 0.4)}`,
            '&:hover': {
              background: isDark ? '#eab308' : '#01579b',
              boxShadow: `0 6px 20px ${alpha(brand, 0.5)}`,
            },
          }}
        >
          Entendido
        </Button>
      </Box>
    </Dialog>
  );
};
