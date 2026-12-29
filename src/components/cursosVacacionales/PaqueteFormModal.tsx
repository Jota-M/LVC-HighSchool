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
import {
  PaqueteVacacional,
  PaqueteVacacionalCreate,
  TipoReglaPaquete,
} from '@/types/cursoVacacionalTypes';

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
  const [tipoRegla, setTipoRegla] = useState<TipoReglaPaquete>('paquete_fijo');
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
        setTipoRegla(paquete.tipo_regla || 'paquete_fijo');
        setCantidadCursos(paquete.cantidad_cursos);
        setPrecio(Number(paquete.precio));
        setDescripcion(paquete.descripcion || '');
        setActivo(paquete.activo);
      } else {
        const periodoActivo = periodos.find((p) => p.activo);
        setPeriodoVacacionalId(periodoActivo?.id ?? '');
        setNombre('');
        setTipoRegla('paquete_fijo');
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
      tipo_regla: tipoRegla,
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
  const esVolumen = tipoRegla === 'precio_unitario_desde';
  const cantNum = cantidadCursos !== '' ? Number(cantidadCursos) : 0;
  const precioNum = precio !== '' ? Number(precio) : -1;
  const precioPorCurso =
    cantNum > 0 && precioNum >= 0
      ? esVolumen
        ? precioNum.toFixed(2)
        : (precioNum / cantNum).toFixed(2)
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
            {paquete ? 'Editar Paquete / Tarifa' : 'Nuevo Paquete o Tarifa'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Define paquetes fijos o tarifas rebajadas por volumen acumulables en el periodo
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
                select
                fullWidth
                label="Tipo de Regla *"
                value={tipoRegla}
                onChange={(e) => setTipoRegla(e.target.value as TipoReglaPaquete)}
                helperText={
                  esVolumen
                    ? 'A partir de N cursos acumulados (por CI en el periodo), cada curso nuevo cobra este precio unitario.'
                    : 'Precio total fijo cuando el estudiante inscribe exactamente N cursos en una misma operación.'
                }
              >
                <MenuItem value="paquete_fijo">
                  Paquete fijo (cantidad exacta de cursos)
                </MenuItem>
                <MenuItem value="precio_unitario_desde">
                  Tarifa por volumen (desde N cursos, precio por cada curso)
                </MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Nombre del Paquete / Tarifa *"
                placeholder={
                  esVolumen ? 'Ej: Tarifa Especial 4+ Cursos' : 'Ej: Paquete 3 Cursos'
                }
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
                label={esVolumen ? 'A partir de cuántos cursos *' : 'Cantidad de Cursos *'}
                value={cantidadCursos}
                onChange={(e) => setCantidadCursos(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                error={!!errors.cantidad_cursos}
                helperText={
                  errors.cantidad_cursos ||
                  (esVolumen ? 'Ej: 4 (aplica desde el 4to curso acumulado)' : undefined)
                }
                inputProps={{ min: 1, step: 1 }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="number"
                label={esVolumen ? 'Precio por cada curso *' : 'Precio Total del Paquete *'}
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
                    p: 1.8,
                    borderRadius: '12px',
                    bgcolor: isDark
                      ? alpha(esVolumen ? '#8b5cf6' : '#10b981', 0.12)
                      : alpha(esVolumen ? '#8b5cf6' : '#10b981', 0.08),
                    border: `1px solid ${alpha(esVolumen ? '#8b5cf6' : '#10b981', 0.35)}`,
                  }}
                >
                  {esVolumen ? (
                    <Box>
                      <Typography variant="body2" sx={{ color: isDark ? '#c4b5fd' : '#6d28d9', fontWeight: 700, mb: 0.5 }}>
                        Vista previa — Tarifa por volumen (Bs. {precioNum.toFixed(2)} c/u desde {cantNum} cursos)
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        • {cantNum} cursos = Bs. {(precioNum * cantNum).toFixed(2)} &nbsp;|&nbsp; {cantNum + 1} cursos = Bs. {(precioNum * (cantNum + 1)).toFixed(2)}
                      </Typography>
                      {cantNum > 1 && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          • Acumulativo: si ya tiene {cantNum - 1} previos (pagados por CI) y suma 1 nuevo = Bs. {precioNum.toFixed(2)}
                        </Typography>
                      )}
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ color: '#10b981', fontWeight: 600 }}>
                      Precio equivalente por curso: Bs. {precioPorCurso}
                    </Typography>
                  )}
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
