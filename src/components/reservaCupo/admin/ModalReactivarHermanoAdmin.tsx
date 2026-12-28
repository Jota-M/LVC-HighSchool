// src/components/reservaCupo/admin/ModalReactivarHermanoAdmin.tsx
import React from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Alert,
  Avatar,
  Chip,
  TextField,
  Button,
  CircularProgress,
  useTheme,
  alpha,
  Stack,
} from '@mui/material';
import {
  RestartAlt as RestartAltIcon,
  Close as CloseIcon,
  SchoolRounded as SchoolIcon,
  PersonRounded as PersonIcon,
} from '@mui/icons-material';
import { ReservaCupoHermanoData } from '@/types/reservaCupoTypes';
import { getInitials } from './common';

interface ModalReactivarHermanoAdminProps {
  open: boolean;
  hermano: ReservaCupoHermanoData | null;
  motivo: string;
  isProcesando: boolean;
  onClose: () => void;
  onMotivoChange: (val: string) => void;
  onConfirmar: () => void;
}

export const ModalReactivarHermanoAdmin: React.FC<ModalReactivarHermanoAdminProps> = ({
  open,
  hermano,
  motivo,
  isProcesando,
  onClose,
  onMotivoChange,
  onConfirmar,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  if (!hermano) return null;

  const nombreHermano = `${hermano.nombres} ${hermano.apellido_paterno} ${hermano.apellido_materno || ''}`.trim();

  return (
    <Dialog
      open={open}
      onClose={() => !isProcesando && onClose()}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          bgcolor: isDark ? '#09101d' : '#ffffff',
          border: `1px solid ${alpha('#10b981', 0.35)}`,
          boxShadow: isDark
            ? '0 24px 64px rgba(0,0,0,0.75)'
            : '0 24px 64px rgba(0,0,0,0.12)',
          overflow: 'hidden',
        },
      }}
    >
      {/* HEADER */}
      <Box sx={{ px: 3, pt: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '13px',
                bgcolor: alpha('#10b981', 0.12),
                border: `1px solid ${alpha('#10b981', 0.3)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#10b981',
                flexShrink: 0,
              }}
            >
              <RestartAltIcon sx={{ fontSize: 24 }} />
            </Box>
            <Box>
              <Typography
                sx={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: '#10b981',
                }}
              >
                Restablecimiento Oficial · Prioridad Familiar
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: '1.25rem', lineHeight: 1.2, color: 'text.primary' }}>
                Reactivar Cupo de Hermano
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={() => !isProcesando && onClose()}
            sx={{
              borderRadius: '9px',
              bgcolor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box
          sx={{
            height: 3,
            borderRadius: 2,
            background: 'linear-gradient(90deg, #10b981, #059669)',
            width: '100%',
          }}
        />
      </Box>

      <DialogContent sx={{ px: 3, pt: 0, pb: 3 }}>
        <Alert
          severity="success"
          sx={{
            mb: 2.5,
            borderRadius: '14px',
            bgcolor: alpha('#10b981', 0.1),
            border: `1px solid ${alpha('#10b981', 0.25)}`,
            color: isDark ? '#34d399' : '#047857',
            '& .MuiAlert-icon': { color: '#10b981' },
          }}
        >
          El sistema verificará la disponibilidad actual en el grado y turno solicitado. Si hay vacante volverá a <strong>Cupo Confirmado</strong>; de lo contrario pasará a <strong>Lista de Espera con Prioridad Familiar</strong>.
        </Alert>

        <Box
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: '16px',
            bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
            border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Avatar
              sx={{
                width: 42,
                height: 42,
                bgcolor: alpha('#10b981', 0.16),
                color: '#10b981',
                fontWeight: 800,
                fontSize: '0.9rem',
                border: `1.5px solid ${alpha('#10b981', 0.4)}`,
              }}
            >
              {getInitials(hermano.nombres, hermano.apellido_paterno)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" fontWeight={800} noWrap sx={{ color: 'text.primary' }}>
                {nombreHermano}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center', mt: 0.3 }}>
                <Chip
                  size="small"
                  label={`Cód: ${hermano.codigo_reserva}`}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    bgcolor: alpha('#0288d1', 0.12),
                    color: '#0288d1',
                  }}
                />
                <Chip
                  size="small"
                  label="Anulada (Liberado)"
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    bgcolor: alpha('#64748b', 0.15),
                    color: isDark ? '#cbd5e1' : '#475569',
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  CI: {hermano.ci || 'Sin CI'}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Stack spacing={0.6} sx={{ pt: 1, borderTop: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <SchoolIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                Curso Solicitado: <strong>{hermano.grado_solicitado_nombre || hermano.grado_nombre}</strong> ({hermano.turno_solicitado_nombre || hermano.turno_nombre || 'Mañana'})
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                Hermano de: <strong>{hermano.regular_nombre_completo || 'Estudiante Regular'}</strong> (Cód: {hermano.regular_codigo})
              </Typography>
            </Box>
          </Stack>
        </Box>

        <TextField
          fullWidth
          multiline
          rows={2}
          label="Notas de reactivación / justificación (opcional)"
          placeholder="Ej. Familia justificó inasistencia y reprogramó entrevista en Secretaría..."
          value={motivo}
          onChange={(e) => onMotivoChange(e.target.value)}
          disabled={isProcesando}
          helperText="Anotación interna para constancia de restitución del cupo"
          sx={{
            mb: 3,
            '& .MuiOutlinedInput-root': {
              borderRadius: '14px',
            },
          }}
        />

        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            onClick={onClose}
            disabled={isProcesando}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 700,
              px: 2.5,
              borderColor: alpha(isDark ? '#fff' : '#000', 0.2),
              color: 'text.primary',
            }}
          >
            Cancelar
          </Button>

          <Button
            variant="contained"
            onClick={onConfirmar}
            disabled={isProcesando}
            startIcon={isProcesando ? <CircularProgress size={18} color="inherit" /> : <RestartAltIcon />}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 800,
              px: 3,
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.35)',
              '&:hover': {
                background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              },
            }}
          >
            {isProcesando ? 'Reactivando...' : 'Confirmar Reactivación'}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ModalReactivarHermanoAdmin;
