// client/src/components/fusionMaterias/ModalEliminarFusion.tsx
'use client';

import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Alert,
  Avatar,
  Chip,
  Button,
  CircularProgress,
  FormControlLabel,
  Switch,
  useTheme,
  alpha,
} from '@mui/material';
import {
  DeleteOutlineRounded as DeleteIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import {
  MateriaGradoFusion,
  eliminarReglaFusion,
} from '@/services/materiaFusionService';
import { getCampoCorto, getMateriaInitials } from './common';

interface ModalEliminarFusionProps {
  open: boolean;
  destino: MateriaGradoFusion | null;
  periodoId: number | '';
  gradoId: number | '';
  nivelNombre?: string;
  onClose: () => void;
  onDeleted: () => Promise<void>;
  onNotify: (message: string, severity: 'success' | 'error' | 'warning' | 'info') => void;
}

export const ModalEliminarFusion: React.FC<ModalEliminarFusionProps> = ({
  open,
  destino,
  periodoId,
  gradoId,
  nivelNombre,
  onClose,
  onDeleted,
  onNotify,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [aplicarNivel, setAplicarNivel] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  // ── Tokens exactos de NuevoHorarioModal (variante destructiva) ──
  const accent = '#ef4444';
  const accentDim = alpha(accent, 0.1);
  const accentBorder = alpha(accent, 0.3);
  const bgModal = isDark ? '#09101dff' : '#ffffff';
  const bgField = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const borderField = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';

  useEffect(() => {
    if (open) setAplicarNivel(false);
  }, [open]);

  const handleConfirmar = async () => {
    if (!destino || !periodoId || !gradoId) return;
    setEliminando(true);
    try {
      await eliminarReglaFusion({
        periodo_academico_id: Number(periodoId),
        grado_id: Number(gradoId),
        grado_materia_destino_id: destino.grado_materia_id,
        aplicar_a_nivel: aplicarNivel,
      });
      onNotify('Regla de fusión eliminada correctamente', 'success');
      onClose();
      await onDeleted();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al eliminar la regla de fusión';
      onNotify(msg, 'error');
    } finally {
      setEliminando(false);
    }
  };

  const handleClose = () => {
    if (eliminando) return;
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px !important',
          overflow: 'hidden',
          background: bgModal,
          border: `1.5px solid ${accentBorder}`,
          boxShadow: isDark
            ? '0 0 0 1px rgba(239,68,68,0.08), 0 32px 64px rgba(0,0,0,0.8)'
            : '0 32px 64px rgba(0,0,0,0.18)',
        },
      }}
    >
      {/* ── HEADER (Estilo exacto NuevoHorarioModal) ── */}
      <Box sx={{ px: 3, pt: 2.5, pb: 2, borderBottom: `1px solid ${borderField}`, background: accentDim }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
          <Box>
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: alpha(accent, 0.8),
                mb: 0.4,
              }}
            >
              Administración · Fusión de Materias SIE
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '9px',
                  flexShrink: 0,
                  background: alpha(accent, 0.15),
                  border: `1px solid ${alpha(accent, 0.3)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <DeleteIcon sx={{ color: accent, fontSize: 18 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', lineHeight: 1.1, color: 'text.primary' }}>
                Quitar regla de fusión
              </Typography>
            </Box>
          </Box>

          <Box
            onClick={handleClose}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              cursor: eliminando ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              border: `1px solid ${borderField}`,
              color: 'text.secondary',
              transition: 'all 0.15s',
              '&:hover': {
                background: alpha(accent, 0.12),
                borderColor: alpha(accent, 0.4),
                color: accent,
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>

        <Box sx={{ height: 3, borderRadius: 2, background: accent, width: '100%' }} />
      </Box>

      {/* ── BODY ── */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Alert
            severity="info"
            sx={{
              borderRadius: '12px',
              background: alpha('#3b82f6', 0.08),
              border: `1px solid ${alpha('#3b82f6', 0.22)}`,
            }}
          >
            <strong>Sin pérdida de notas:</strong> Las calificaciones reales registradas por los docentes no se borrarán. La materia volverá a evaluación directa (100% su propia nota).
          </Alert>

          {destino && (
            <Box
              sx={{
                p: 2,
                borderRadius: '14px',
                background: bgField,
                border: `1px solid ${borderField}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                <Avatar
                  sx={{
                    width: 40,
                    height: 40,
                    bgcolor: isDark ? '#facc15' : '#0288d1',
                    color: isDark ? '#000' : '#fff',
                    fontWeight: 800,
                    fontSize: '0.8rem',
                  }}
                >
                  {getMateriaInitials(destino.nombre_oficial || destino.materia_nombre, destino.materia_codigo)}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                    {destino.nombre_oficial || destino.materia_nombre}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {getCampoCorto(destino.campo_titulo)} · Cód: {destino.materia_codigo}
                  </Typography>
                </Box>
              </Box>

              <Chip
                label="Directa 100%"
                size="small"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  bgcolor: alpha(accent, 0.14),
                  color: accent,
                  border: `1px solid ${alpha(accent, 0.28)}`,
                  flexShrink: 0,
                }}
              />
            </Box>
          )}

          <Box
            sx={{
              p: 1.75,
              borderRadius: '14px',
              background: bgField,
              border: `1px solid ${borderField}`,
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={aplicarNivel}
                  onChange={(e) => setAplicarNivel(e.target.checked)}
                  color="error"
                />
              }
              label={
                <Typography variant="body2" fontWeight={600}>
                  Quitar también en todos los grados de {nivelNombre || 'este nivel'}
                </Typography>
              }
              sx={{ m: 0 }}
            />
          </Box>
        </Box>
      </DialogContent>

      {/* ── FOOTER (Estilo exacto NuevoHorarioModal) ── */}
      <Box
        sx={{
          px: 3,
          pb: 3,
          pt: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderTop: `1px solid ${borderField}`,
        }}
      >
        <Box sx={{ flex: 1 }} />
        <Button
          onClick={handleClose}
          disabled={eliminando}
          sx={{
            borderRadius: '10px',
            color: 'text.secondary',
            px: 2,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { background: 'rgba(255,255,255,0.05)' },
          }}
        >
          Cancelar
        </Button>

        <Button
          variant="contained"
          disabled={eliminando}
          onClick={handleConfirmar}
          startIcon={eliminando ? <CircularProgress size={16} color="inherit" /> : <DeleteIcon />}
          sx={{
            borderRadius: '10px',
            px: 3,
            fontWeight: 700,
            textTransform: 'none',
            background: accent,
            color: '#fff',
            boxShadow: `0 4px 16px ${alpha(accent, 0.4)}`,
            '&:hover': {
              background: '#dc2626',
              boxShadow: `0 6px 20px ${alpha(accent, 0.5)}`,
            },
            '&.Mui-disabled': { opacity: 0.35, background: accent, color: '#fff' },
          }}
        >
          {eliminando ? 'Quitando...' : 'Quitar regla'}
        </Button>
      </Box>
    </Dialog>
  );
};
