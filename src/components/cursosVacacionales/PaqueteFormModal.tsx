// components/cursosVacacionales/PaqueteFormModal.tsx
'use client';
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  FormControlLabel,
  Switch,
  useTheme,
  Typography,
  Divider,
  InputAdornment,
  Box,
  alpha,
} from '@mui/material';
import { usePaquetesVacacionalesAdmin, usePeriodosVacacionales } from '@/hooks/useCursosVacacionales';
import { PaqueteVacacional, PaqueteVacacionalCreate } from '@/types/cursoVacacionalTypes';

interface PaqueteFormModalProps {
  open: boolean;
  onClose: () => void;
  paquete: PaqueteVacacional | null;
}

interface FormErrors {
  periodo_vacacional_id?: string;
  nombre?: string;
  cantidad_cursos?: string;
  precio?: string;
}

export const PaqueteFormModal: React.FC<PaqueteFormModalProps> = ({
  open,
  onClose,
  paquete,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { crear, actualizar, isCreating, isUpdating } = usePaquetesVacacionalesAdmin();
  const { periodos } = usePeriodosVacacionales({ limit: 100 });

  const [periodoVacacionalId, setPeriodoVacacionalId] = useState<number | ''>('');
  const [nombre, setNombre] = useState('');
  const [cantidadCursos, setCantidadCursos] = useState<number | ''>(1);
  const [precio, setPrecio] = useState<number | ''>('');
  const [descripcion, setDescripcion] = useState('');
  const [activo, setActivo] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (open) {
      if (paquete) {
        setPeriodoVacacionalId(paquete.periodo_vacacional_id ?? '');
        setNombre(paquete.nombre);
        setCantidadCursos(paquete.cantidad_cursos);
        setPrecio(Number(paquete.precio));
        setDescripcion(paquete.descripcion || '');
        setActivo(paquete.activo);
      } else {
        const periodoActivo = periodos.find((p) => p.activo);
        setPeriodoVacacionalId(periodoActivo?.id ?? '');
        setNombre('');
        setCantidadCursos(1);
        setPrecio('');
        setDescripcion('');
        setActivo(true);
      }
      setErrors({});
    }
  }, [paquete, open, periodos]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!periodoVacacionalId) {
      newErrors.periodo_vacacional_id = 'El periodo vacacional es requerido';
    }

    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (cantidadCursos === '' || Number(cantidadCursos) <= 0 || !Number.isInteger(Number(cantidadCursos))) {
      newErrors.cantidad_cursos = 'Ingresa un número entero mayor a 0';
    }

    if (precio === '' || Number(precio) < 0) {
      newErrors.precio = 'Ingresa un precio válido (mayor o igual a 0)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload: PaqueteVacacionalCreate = {
      periodo_vacacional_id: Number(periodoVacacionalId),
      nombre: nombre.trim(),
      cantidad_cursos: Number(cantidadCursos),
      precio: Number(precio),
      descripcion: descripcion.trim() || undefined,
      activo,
    };

    if (paquete) {
      actualizar(
        { id: paquete.id, data: payload },
        { onSuccess: () => onClose() }
      );
    } else {
      crear(payload, { onSuccess: () => onClose() });
    }
  };

  const isLoading = isCreating || isUpdating;
  const precioPorCurso =
    cantidadCursos && Number(cantidadCursos) > 0 && precio !== '' && Number(precio) >= 0
      ? (Number(precio) / Number(cantidadCursos)).toFixed(2)
      : null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {paquete ? 'Editar Paquete' : 'Nuevo Paquete Vacacional'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define la cantidad de cursos y el precio promocional del paquete
          </Typography>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Periodo Vacacional *"
                value={periodoVacacionalId}
                onChange={(e) => setPeriodoVacacionalId(e.target.value === '' ? '' : Number(e.target.value))}
                error={!!errors.periodo_vacacional_id}
                helperText={errors.periodo_vacacional_id}
              >
                {periodos.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.nombre} ({p.anio}) {p.activo ? '— Activo' : ''}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Nombre del Paquete *"
                placeholder="Ej: Paquete 3 Cursos"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                error={!!errors.nombre}
                helperText={errors.nombre}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Cantidad de Cursos *"
                value={cantidadCursos}
                onChange={(e) => setCantidadCursos(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                error={!!errors.cantidad_cursos}
                helperText={errors.cantidad_cursos}
                inputProps={{ min: 1, step: 1 }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="Precio Total *"
                value={precio}
                onChange={(e) => setPrecio(e.target.value === '' ? '' : parseFloat(e.target.value))}
                error={!!errors.precio}
                helperText={errors.precio}
                inputProps={{ min: 0, step: '0.50' }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">Bs.</InputAdornment>,
                }}
              />
            </Grid>

            {precioPorCurso && (
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: '12px',
                    bgcolor: isDark ? alpha('#10b981', 0.1) : alpha('#10b981', 0.08),
                    border: `1px solid ${alpha('#10b981', 0.3)}`,
                  }}
                >
                  <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 600 }}>
                    Precio equivalente por curso: Bs. {precioPorCurso}
                  </Typography>
                </Box>
              </Grid>
            )}

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Descripción (Opcional)"
                placeholder="Ej: Ideal para combinar deporte, arte y refuerzo escolar..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={activo}
                    onChange={(e) => setActivo(e.target.checked)}
                    color="success"
                  />
                }
                label={activo ? 'Paquete activo (visible para inscripciones)' : 'Paquete inactivo'}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={onClose}
            variant="outlined"
            disabled={isLoading}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
            }}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
            sx={{
              borderRadius: '12px',
              textTransform: 'none',
              fontWeight: 600,
              px: 4,
              background: isDark
                ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
              color: isDark ? '#000' : '#fff',
            }}
          >
            {isLoading ? 'Guardando...' : paquete ? 'Guardar Cambios' : 'Crear Paquete'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
