// components/cursosVacacionales/PeriodoFormModal.tsx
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
  Box,
  CircularProgress,
} from '@mui/material';
import {
  CalendarMonth as CalendarIcon,
  EventNote as EventNoteIcon,
  SettingsOutlined as SettingsIcon,
  InfoOutlined as InfoIcon,
  Save as SaveIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { usePeriodosVacacionales } from '@/hooks/useCursosVacacionales';
import { PeriodoVacacional, PeriodoVacacionalCreate } from '@/types/cursoVacacionalTypes';
import {
  useVacacionalModalTheme,
  VacacionalModalHeader,
  VacacionalModalFooter,
  ModalSectionLabel,
} from './VacacionalModalShell';

interface PeriodoFormModalProps {
  open: boolean;
  onClose: () => void;
  periodo: PeriodoVacacional | null;
}

interface FormErrors {
  nombre?: string;
  tipo?: string;
  anio?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  fecha_inicio_inscripciones?: string;
  fecha_fin_inscripciones?: string;
}

export const PeriodoFormModal: React.FC<PeriodoFormModalProps> = ({
  open,
  onClose,
  periodo,
}) => {
  const {
    brand,
    bgField,
    borderField,
    paperSx,
    fieldSx,
    primaryBtnSx,
    cancelBtnSx,
  } = useVacacionalModalTheme();
  const { crear, actualizar, isCreating, isUpdating } = usePeriodosVacacionales();

  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [tipo, setTipo] = useState<'verano' | 'invierno'>('verano');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [fechaInicioInscripciones, setFechaInicioInscripciones] = useState('');
  const [fechaFinInscripciones, setFechaFinInscripciones] = useState('');
  const [activo, setActivo] = useState(true);
  const [permiteInscripciones, setPermiteInscripciones] = useState(true);
  const [descripcion, setDescripcion] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  // Resetear formulario cuando cambia el periodo o se abre/cierra
  useEffect(() => {
    if (open) {
      if (periodo) {
        setNombre(periodo.nombre);
        setCodigo(periodo.codigo || '');
        setTipo(periodo.tipo);
        setAnio(periodo.anio);
        setFechaInicio(periodo.fecha_inicio.split('T')[0]);
        setFechaFin(periodo.fecha_fin.split('T')[0]);
        setFechaInicioInscripciones(periodo.fecha_inicio_inscripciones.split('T')[0]);
        setFechaFinInscripciones(periodo.fecha_fin_inscripciones.split('T')[0]);
        setActivo(periodo.activo);
        setPermiteInscripciones(periodo.permite_inscripciones);
        setDescripcion(periodo.descripcion || '');
      } else {
        // Resetear a valores por defecto
        setNombre('');
        setCodigo('');
        setTipo('verano');
        setAnio(new Date().getFullYear());
        setFechaInicio('');
        setFechaFin('');
        setFechaInicioInscripciones('');
        setFechaFinInscripciones('');
        setActivo(true);
        setPermiteInscripciones(true);
        setDescripcion('');
      }
      setErrors({});
    }
  }, [periodo, open]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!tipo) {
      newErrors.tipo = 'El tipo es requerido';
    }

    if (!anio || anio < 2020 || anio > 2100) {
      newErrors.anio = 'El año debe estar entre 2020 y 2100';
    }

    if (!fechaInicio) {
      newErrors.fecha_inicio = 'La fecha de inicio es requerida';
    }

    if (!fechaFin) {
      newErrors.fecha_fin = 'La fecha de fin es requerida';
    }

    if (!fechaInicioInscripciones) {
      newErrors.fecha_inicio_inscripciones = 'La fecha de inicio de inscripciones es requerida';
    }

    if (!fechaFinInscripciones) {
      newErrors.fecha_fin_inscripciones = 'La fecha de fin de inscripciones es requerida';
    }

    // Validar que fecha_fin sea posterior a fecha_inicio
    if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
      newErrors.fecha_fin = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    // Validar que fecha_fin_inscripciones sea posterior a fecha_inicio_inscripciones
    if (fechaInicioInscripciones && fechaFinInscripciones && fechaFinInscripciones < fechaInicioInscripciones) {
      newErrors.fecha_fin_inscripciones = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const periodoData: PeriodoVacacionalCreate = {
      nombre: nombre.trim(),
      codigo: codigo.trim() || undefined,
      tipo,
      anio,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      fecha_inicio_inscripciones: fechaInicioInscripciones,
      fecha_fin_inscripciones: fechaFinInscripciones,
      activo,
      permite_inscripciones: permiteInscripciones,
      descripcion: descripcion.trim() || undefined,
    };

    if (periodo) {
      actualizar({ id: periodo.id, data: periodoData });
    } else {
      crear(periodoData);
    }

    onClose();
  };

  const handleClose = () => {
    if (!isCreating && !isUpdating) {
      onClose();
    }
  };

  const isLoading = isCreating || isUpdating;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: paperSx }}
    >
      <VacacionalModalHeader
        eyebrow="Cursos vacacionales · Gestión de periodos"
        title={periodo ? 'Editar periodo vacacional' : 'Nuevo periodo vacacional'}
        subtitle="Establece las fechas del periodo, ventana de inscripciones y visibilidad."
        icon={<CalendarIcon />}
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
            {/* Información Básica */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Información básica" icon={<InfoIcon />} />
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Nombre del Periodo"
                fullWidth
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                error={!!errors.nombre}
                helperText={errors.nombre}
                placeholder="Ej: Vacaciones de Verano 2025"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Código (Opcional)"
                fullWidth
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ej: VER-2025"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select
                label="Tipo de Periodo"
                fullWidth
                value={tipo}
                onChange={(e) => setTipo(e.target.value as 'verano' | 'invierno')}
                error={!!errors.tipo}
                helperText={errors.tipo}
                sx={fieldSx}
              >
                <MenuItem value="verano">Verano</MenuItem>
                <MenuItem value="invierno">Invierno</MenuItem>
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="number"
                label="Año"
                fullWidth
                value={anio}
                onChange={(e) => setAnio(parseInt(e.target.value))}
                error={!!errors.anio}
                helperText={errors.anio}
                inputProps={{ min: 2020, max: 2100 }}
                sx={fieldSx}
              />
            </Grid>

            {/* Fechas del Periodo */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Fechas del periodo" icon={<CalendarIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="date"
                label="Fecha de Inicio del Curso"
                fullWidth
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                error={!!errors.fecha_inicio}
                helperText={errors.fecha_inicio}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="date"
                label="Fecha de Fin del Curso"
                fullWidth
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                error={!!errors.fecha_fin}
                helperText={errors.fecha_fin}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            {/* Fechas de Inscripción */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Periodo de inscripciones" icon={<EventNoteIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="date"
                label="Inicio de Inscripciones"
                fullWidth
                value={fechaInicioInscripciones}
                onChange={(e) => setFechaInicioInscripciones(e.target.value)}
                error={!!errors.fecha_inicio_inscripciones}
                helperText={errors.fecha_inicio_inscripciones}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="date"
                label="Fin de Inscripciones"
                fullWidth
                value={fechaFinInscripciones}
                onChange={(e) => setFechaFinInscripciones(e.target.value)}
                error={!!errors.fecha_fin_inscripciones}
                helperText={errors.fecha_fin_inscripciones}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            {/* Descripción */}
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Descripción (Opcional)"
                fullWidth
                multiline
                rows={3}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Descripción del periodo vacacional..."
                sx={fieldSx}
              />
            </Grid>

            {/* Estados */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Configuración" icon={<SettingsIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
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
                  label="Periodo activo"
                />
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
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
                      checked={permiteInscripciones}
                      onChange={(e) => setPermiteInscripciones(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: brand },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: brand,
                        },
                      }}
                    />
                  }
                  label="Permite inscripciones"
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
              ) : periodo ? (
                <SaveIcon sx={{ fontSize: 18 }} />
              ) : (
                <AddIcon sx={{ fontSize: 18 }} />
              )
            }
            sx={primaryBtnSx}
          >
            {isLoading
              ? periodo
                ? 'Actualizando...'
                : 'Creando...'
              : periodo
              ? 'Actualizar periodo'
              : 'Crear periodo'}
          </Button>
        </VacacionalModalFooter>
      </Box>
    </Dialog>
  );
};