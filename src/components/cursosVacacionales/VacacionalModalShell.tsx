// components/cursosVacacionales/VacacionalModalShell.tsx
'use client';
import React from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Alert,
  CircularProgress,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Close as CloseIcon,
  DeleteOutline as DeleteOutlineIcon,
} from '@mui/icons-material';

export type ModalVariant = 'brand' | 'danger';

export const useVacacionalModalTheme = (variant: ModalVariant = 'brand') => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const brand = isDark ? '#facc15' : '#0288d1';
  const accent = variant === 'danger' ? '#ef4444' : brand;
  const accentDim =
    variant === 'danger'
      ? isDark
        ? 'rgba(239,68,68,0.12)'
        : 'rgba(239,68,68,0.08)'
      : isDark
      ? 'rgba(250,204,21,0.12)'
      : 'rgba(2,136,209,0.10)';
  const accentBorder =
    variant === 'danger'
      ? isDark
        ? 'rgba(239,68,68,0.30)'
        : 'rgba(239,68,68,0.25)'
      : isDark
      ? 'rgba(250,204,21,0.25)'
      : 'rgba(2,136,209,0.25)';

  const bgModal = isDark ? '#09101dff' : '#ffffff';
  const bgField = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const borderField = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
  const R = '14px';

  const paperSx = {
    borderRadius: '20px !important',
    overflow: 'hidden',
    background: bgModal,
    border: `1.5px solid ${accentBorder}`,
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: isDark
      ? `0 0 0 1px ${alpha(accent, 0.06)}, 0 32px 64px rgba(0,0,0,0.8)`
      : '0 32px 64px rgba(0,0,0,0.18)',
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: R,
      background: bgField,
      '& fieldset': {
        borderColor: borderField,
        borderRadius: R,
      },
      '&:hover fieldset': {
        borderColor: alpha(brand, 0.5),
      },
      '&.Mui-focused fieldset': {
        borderColor: brand,
        borderWidth: '1.5px',
        borderRadius: R,
      },
      '&.Mui-focused': {
        boxShadow: `0 0 0 3px ${alpha(brand, 0.12)}`,
        borderRadius: R,
      },
    },
    '& .MuiInputLabel-root': {
      color: 'text.secondary',
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: brand,
    },
    '& .MuiSelect-select': {
      borderRadius: `${R} !important`,
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderRadius: `${R} !important`,
    },
  };

  const cancelBtnSx = {
    borderRadius: '10px',
    color: 'text.secondary',
    px: 2,
    textTransform: 'none',
    fontWeight: 600,
    '&:hover': {
      background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
    },
  };

  const primaryBtnSx = {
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
    '&.Mui-disabled': {
      opacity: 0.35,
      background: brand,
      color: isDark ? '#000' : '#fff',
      boxShadow: 'none',
    },
  };

  const dangerBtnSx = {
    borderRadius: '10px',
    px: 3,
    fontWeight: 700,
    textTransform: 'none',
    background: '#ef4444',
    color: '#fff',
    boxShadow: `0 4px 16px ${alpha('#ef4444', 0.38)}`,
    '&:hover': {
      background: '#dc2626',
      boxShadow: `0 6px 20px ${alpha('#ef4444', 0.48)}`,
    },
    '&.Mui-disabled': {
      opacity: 0.35,
      background: '#ef4444',
      color: '#fff',
      boxShadow: 'none',
    },
  };

  return {
    theme,
    isDark,
    brand,
    accent,
    accentDim,
    accentBorder,
    bgModal,
    bgField,
    borderField,
    R,
    paperSx,
    fieldSx,
    primaryBtnSx,
    dangerBtnSx,
    cancelBtnSx,
  };
};

interface VacacionalModalHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onClose: () => void;
  disabled?: boolean;
  variant?: ModalVariant;
  rightExtra?: React.ReactNode;
}

export const VacacionalModalHeader: React.FC<VacacionalModalHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  icon,
  onClose,
  disabled = false,
  variant = 'brand',
  rightExtra,
}) => {
  const { isDark, accent, accentDim, borderField } = useVacacionalModalTheme(variant);

  return (
    <Box
      sx={{
        px: 3,
        pt: 2.5,
        pb: 2,
        borderBottom: `1px solid ${borderField}`,
        background: accentDim,
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '0.65rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: isDark ? alpha(accent, 0.8) : alpha(accent, 0.85),
              mb: 0.4,
            }}
          >
            {eyebrow}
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
                color: accent,
                '& svg': { fontSize: 18 },
              }}
            >
              {icon}
            </Box>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: '1.35rem',
                lineHeight: 1.15,
                color: 'text.primary',
              }}
            >
              {title}
            </Typography>
          </Box>
          {subtitle && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.65, display: 'block', lineHeight: 1.4 }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
          {rightExtra}
          <Box
            component="button"
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) onClose();
            }}
            aria-label="Cerrar modal"
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              cursor: disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.65)',
              border: `1px solid ${borderField}`,
              color: 'text.secondary',
              opacity: disabled ? 0.5 : 1,
              transition: 'all 0.15s',
              p: 0,
              '&:hover': disabled
                ? undefined
                : {
                    background: alpha(accent, 0.12),
                    borderColor: alpha(accent, 0.4),
                    color: accent,
                  },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

interface VacacionalModalFooterProps {
  left?: React.ReactNode;
  children: React.ReactNode;
}

export const VacacionalModalFooter: React.FC<VacacionalModalFooterProps> = ({
  left,
  children,
}) => {
  const { borderField } = useVacacionalModalTheme();

  return (
    <Box
      sx={{
        px: 3,
        pb: 3,
        pt: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        borderTop: `1px solid ${borderField}`,
        flexShrink: 0,
      }}
    >
      {left}
      <Box sx={{ flex: 1 }} />
      {children}
    </Box>
  );
};

interface ModalSectionLabelProps {
  label: string;
  icon?: React.ReactNode;
  mt?: number;
}

export const ModalSectionLabel: React.FC<ModalSectionLabelProps> = ({
  label,
  icon,
  mt = 0,
}) => {
  const { brand, borderField } = useVacacionalModalTheme();

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mt,
        mb: 0.25,
      }}
    >
      {icon && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            color: brand,
            '& svg': { fontSize: 15 },
          }}
        >
          {icon}
        </Box>
      )}
      <Typography
        sx={{
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: brand,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </Typography>
      <Box sx={{ flex: 1, height: '1px', bgcolor: borderField, ml: 0.5 }} />
    </Box>
  );
};

interface VacacionalConfirmDeleteDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  eyebrow?: string;
  description: React.ReactNode;
  warning?: React.ReactNode;
  warningSeverity?: 'warning' | 'error';
  isLoading?: boolean;
  confirmDisabled?: boolean;
  confirmLabel?: string;
}

export const VacacionalConfirmDeleteDialog: React.FC<
  VacacionalConfirmDeleteDialogProps
> = ({
  open,
  onClose,
  onConfirm,
  title,
  eyebrow = 'Confirmar acción',
  description,
  warning,
  warningSeverity = 'warning',
  isLoading = false,
  confirmDisabled = false,
  confirmLabel = 'Eliminar',
}) => {
  const { isDark, paperSx, cancelBtnSx, dangerBtnSx } =
    useVacacionalModalTheme('danger');
  const warnColor = warningSeverity === 'error' ? '#ef4444' : '#f59e0b';

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isLoading) onClose();
      }}
      maxWidth="xs"
      fullWidth
      PaperProps={{ sx: paperSx }}
    >
      <VacacionalModalHeader
        eyebrow={eyebrow}
        title={title}
        icon={<DeleteOutlineIcon />}
        onClose={onClose}
        disabled={isLoading}
        variant="danger"
      />
      <DialogContent sx={{ px: 3, py: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
          {description}
        </Typography>
        {warning && (
          <Alert
            severity={warningSeverity}
            sx={{
              mt: 2,
              borderRadius: '12px',
              background: alpha(warnColor, isDark ? 0.12 : 0.08),
              color: isDark ? (warningSeverity === 'error' ? '#fca5a5' : '#fcd34d') : warningSeverity === 'error' ? '#b91c1c' : '#92400e',
              border: `1px solid ${alpha(warnColor, 0.25)}`,
              '& .MuiAlert-icon': { color: warnColor },
            }}
          >
            {warning}
          </Alert>
        )}
      </DialogContent>
      <VacacionalModalFooter>
        <Button onClick={onClose} disabled={isLoading} sx={cancelBtnSx}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          disabled={isLoading || confirmDisabled}
          startIcon={
            isLoading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            )
          }
          sx={dangerBtnSx}
        >
          {isLoading ? 'Eliminando...' : confirmLabel}
        </Button>
      </VacacionalModalFooter>
    </Dialog>
  );
};
