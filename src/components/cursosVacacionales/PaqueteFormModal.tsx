// components/cursosVacacionales/PaqueteFormModal.tsx
'use client';
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Button,
  TextField,
  Grid,
  MenuItem,
  FormControlLabel,
  Switch,
  Typography,
  InputAdornment,
  Box,
  Chip,
  CircularProgress,
  alpha,
} from '@mui/material';
import {
  LocalOffer as LocalOfferIcon,
  Save as SaveIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { usePaquetesVacacionalesAdmin, usePeriodosVacacionales } from '@/hooks/useCursosVacacionales';
import {
  PaqueteVacacional,
  PaqueteVacacionalCreate,
  TipoReglaPaquete,
} from '@/types/cursoVacacionalTypes';
import {
  useVacacionalModalTheme,
  VacacionalModalHeader,
  VacacionalModalFooter,
} from './VacacionalModalShell';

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
  const {
    isDark,
    brand,
    bgField,
    borderField,
    paperSx,
    fieldSx,
    primaryBtnSx,
    cancelBtnSx,
  } = useVacacionalModalTheme();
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

  const handleClose = () => {
    if (!isLoading) onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: paperSx }}
    >
      <VacacionalModalHeader
        eyebrow="Cursos vacacionales · Tarifas y paquetes"
        title={paquete ? 'Editar paquete' : 'Nuevo paquete'}
        subtitle="Define paquetes fijos o tarifas rebajadas por volumen acumulables en el periodo."
        icon={<LocalOfferIcon />}
        onClose={handleClose}
        disabled={isLoading}
      />

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          flex: 1,
          minHeight: 0,
        }}
      >
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                select
                fullWidth
                label="Periodo Vacacional *"
                value={periodoVacacionalId}
                onChange={(e) => setPeriodoVacacionalId(e.target.value === '' ? '' : Number(e.target.value))}
                error={!!errors.periodo_vacacional_id}
                helperText={errors.periodo_vacacional_id}
                sx={fieldSx}
              >
                {periodos.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">
                        {p.nombre} ({p.anio})
                      </Typography>
                      {p.activo && (
                        <Chip
                          label="Activo"
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: '0.6rem',
                            fontWeight: 700,
                            bgcolor: alpha(brand, 0.15),
                            color: brand,
                            border: `1px solid ${alpha(brand, 0.3)}`,
                          }}
                        />
                      )}
                    </Box>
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
                sx={fieldSx}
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
                sx={fieldSx}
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
                sx={fieldSx}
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
                sx={fieldSx}
              />
            </Grid>

            {precioPorCurso && (
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: '12px',
                    background: alpha(esVolumen ? '#8b5cf6' : '#10b981', isDark ? 0.12 : 0.08),
                    border: `1px solid ${alpha(esVolumen ? '#8b5cf6' : '#10b981', 0.25)}`,
                  }}
                >
                  {esVolumen ? (
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{
                          color: isDark ? '#c4b5fd' : '#6d28d9',
                          fontWeight: 700,
                          mb: 0.4,
                        }}
                      >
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
                    <Typography
                      variant="body2"
                      sx={{
                        color: isDark ? '#6ee7b7' : '#047857',
                        fontWeight: 700,
                      }}
                    >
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
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  px: 2,
                  py: 1.25,
                  borderRadius: '12px',
                  bgcolor: bgField,
                  border: `1px solid ${borderField}`,
                }}
              >
                <FormControlLabel
                  sx={{ m: 0, width: '100%' }}
                  control={
                    <Switch
                      checked={activo}
                      onChange={(e) => setActivo(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: brand },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: brand,
                        },
                      }}
                    />
                  }
                  label={
                    <Typography variant="body2" fontWeight={600}>
                      {activo ? 'Paquete activo (visible para inscripciones)' : 'Paquete inactivo'}
                    </Typography>
                  }
                />
              </Box>
            </Grid>
          </Grid>
        </DialogContent>

        <VacacionalModalFooter>
          <Button onClick={handleClose} disabled={isLoading} sx={cancelBtnSx}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isLoading}
            startIcon={
              isLoading ? (
                <CircularProgress size={16} color="inherit" />
              ) : paquete ? (
                <SaveIcon sx={{ fontSize: 18 }} />
              ) : (
                <AddIcon sx={{ fontSize: 18 }} />
              )
            }
            sx={primaryBtnSx}
          >
            {isLoading ? 'Guardando...' : paquete ? 'Guardar cambios' : 'Crear paquete'}
          </Button>
        </VacacionalModalFooter>
      </Box>
    </Dialog>
  );
};
