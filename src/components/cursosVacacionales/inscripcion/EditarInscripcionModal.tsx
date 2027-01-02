// components/cursosVacacionales/inscripcion/EditarInscripcionModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Button,
  Box,
  TextField,
  Typography,
  Alert,
  Grid,
  MenuItem,
  CircularProgress,
  alpha,
} from '@mui/material';
import {
  Save as SaveIcon,
  Person,
  FamilyRestroom,
  Edit as EditIcon,
  School as SchoolIcon,
} from '@mui/icons-material';
import { useInscripcionesVacacionales } from '@/hooks/useCursosVacacionales';
import { InscripcionVacacional } from '@/types/cursoVacacionalTypes';
import {
  useVacacionalModalTheme,
  VacacionalModalHeader,
  VacacionalModalFooter,
  ModalSectionLabel,
} from '../VacacionalModalShell';

interface EditarInscripcionModalProps {
  open: boolean;
  onClose: () => void;
  inscripcion: InscripcionVacacional | null;
}

export default function EditarInscripcionModal({
  open,
  onClose,
  inscripcion,
}: EditarInscripcionModalProps) {
  const {
    isDark,
    brand,
    paperSx,
    fieldSx,
    primaryBtnSx,
    cancelBtnSx,
  } = useVacacionalModalTheme();
  const { actualizar, isUpdating } = useInscripcionesVacacionales();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    nombres: '',
    apellido_paterno: '',
    apellido_materno: '',
    fecha_nacimiento: '',
    ci: '',
    genero: 'masculino',
    telefono: '',
    email: '',
    nombre_tutor: '',
    ci_tutor: '',
    telefono_tutor: '',
    parentesco_tutor: 'padre',
    observaciones: '',
  });

  // Cargar datos cuando cambia la inscripción
  useEffect(() => {
    if (inscripcion) {
      setFormData({
        nombres: inscripcion.nombres || '',
        apellido_paterno: inscripcion.apellido_paterno || '',
        apellido_materno: inscripcion.apellido_materno || '',
        fecha_nacimiento: inscripcion.fecha_nacimiento ? inscripcion.fecha_nacimiento.split('T')[0] : '',
        ci: inscripcion.ci || '',
        genero: inscripcion.genero || 'masculino',
        telefono: inscripcion.telefono || '',
        email: inscripcion.email || '',
        nombre_tutor: inscripcion.nombre_tutor || '',
        ci_tutor: inscripcion.ci_tutor || '',
        telefono_tutor: inscripcion.telefono_tutor || '',
        parentesco_tutor: inscripcion.parentesco_tutor || 'padre',
        observaciones: inscripcion.observaciones || '',
      });
      setErrors({});
    }
  }, [inscripcion]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.nombres.trim()) {
      newErrors.nombres = 'El nombre es requerido';
    }
    if (!formData.apellido_paterno.trim()) {
      newErrors.apellido_paterno = 'El apellido paterno es requerido';
    }
    if (!formData.fecha_nacimiento) {
      newErrors.fecha_nacimiento = 'La fecha de nacimiento es requerida';
    }
    if (!formData.nombre_tutor.trim()) {
      newErrors.nombre_tutor = 'El nombre del tutor es requerido';
    }
    if (!formData.telefono_tutor.trim()) {
      newErrors.telefono_tutor = 'El teléfono del tutor es requerido';
    } else if (formData.telefono_tutor.length < 7) {
      newErrors.telefono_tutor = 'El teléfono debe tener al menos 7 dígitos';
    }

    // Validar email si se proporciona
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!inscripcion || !validate()) return;

    try {
      // ✅ CORRECCIÓN: Pasar como un objeto con id y data
      await actualizar({
        id: inscripcion.id,
        data: {
          nombres: formData.nombres,
          apellido_paterno: formData.apellido_paterno,
          apellido_materno: formData.apellido_materno || undefined,
          fecha_nacimiento: formData.fecha_nacimiento,
          ci: formData.ci || undefined,
          genero: formData.genero as any,
          telefono: formData.telefono || undefined,
          email: formData.email || undefined,
          nombre_tutor: formData.nombre_tutor,
          ci_tutor: formData.ci_tutor || undefined,
          telefono_tutor: formData.telefono_tutor,
          parentesco_tutor: formData.parentesco_tutor || undefined,
          observaciones: formData.observaciones || undefined,
        }
      });
      onClose();
    } catch (error) {
      console.error('Error al actualizar inscripción:', error);
    }
  };

  const handleClose = () => {
    if (!isUpdating) {
      onClose();
    }
  };

  if (!inscripcion) return null;

  // Verificar si la inscripción puede ser editada
  const puedeEditar = !['completado', 'rechazado'].includes(inscripcion.estado);

  const generoOptions = [
    { value: 'masculino', label: 'Masculino' },
    { value: 'femenino', label: 'Femenino' },
    { value: 'otro', label: 'Otro' },
  ];
  const hasCustomGenero =
    formData.genero && !generoOptions.some((o) => o.value === formData.genero);

  const parentescoOptions = [
    { value: 'padre', label: 'Padre' },
    { value: 'madre', label: 'Madre' },
    { value: 'tutor', label: 'Tutor Legal' },
    { value: 'abuelo', label: 'Abuelo/a' },
    { value: 'tio', label: 'Tío/a' },
    { value: 'hermano', label: 'Hermano/a Mayor' },
    { value: 'otro', label: 'Otro' },
  ];
  const hasCustomParentesco =
    formData.parentesco_tutor &&
    !parentescoOptions.some((o) => o.value === formData.parentesco_tutor);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: paperSx }}
    >
      <VacacionalModalHeader
        eyebrow={`Inscripción · ${inscripcion.codigo_inscripcion}`}
        title="Editar inscripción"
        icon={<EditIcon />}
        onClose={handleClose}
        disabled={isUpdating}
      />

      <DialogContent sx={{ px: 3, py: 3 }}>
        {!puedeEditar && (
          <Alert
            severity="warning"
            sx={{
              mb: 2.5,
              borderRadius: '12px',
              background: alpha('#f59e0b', isDark ? 0.12 : 0.08),
              color: isDark ? '#fcd34d' : '#92400e',
              border: `1px solid ${alpha('#f59e0b', 0.25)}`,
              '& .MuiAlert-icon': { color: '#f59e0b' },
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Esta inscripción está en estado &quot;{inscripcion.estado}&quot; y no puede ser editada.
            </Typography>
          </Alert>
        )}

        {/* Curso inscrito (solo lectura) — estilo resumen de NuevoHorarioModal */}
        <Box
          sx={{
            p: 1.75,
            mb: 3,
            borderRadius: '12px',
            background: alpha(brand, 0.08),
            border: `1px solid ${alpha(brand, 0.2)}`,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
          }}
        >
          <SchoolIcon sx={{ color: brand, fontSize: 20, flexShrink: 0 }} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} sx={{ color: brand }}>
              {inscripcion.curso_nombre}
            </Typography>
            <Typography variant="caption" sx={{ color: alpha(brand, 0.78) }}>
              {inscripcion.curso_codigo
                ? `Código del curso: ${inscripcion.curso_codigo}`
                : 'Curso asignado (solo lectura)'}
            </Typography>
          </Box>
        </Box>

        {/* SECCIÓN: Datos del Estudiante */}
        <Box sx={{ mb: 2 }}>
          <ModalSectionLabel label="Datos del estudiante" icon={<Person />} />
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Nombres *"
              fullWidth
              value={formData.nombres}
              onChange={(e) => handleChange('nombres', e.target.value)}
              error={!!errors.nombres}
              helperText={errors.nombres}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Apellido Paterno *"
              fullWidth
              value={formData.apellido_paterno}
              onChange={(e) => handleChange('apellido_paterno', e.target.value)}
              error={!!errors.apellido_paterno}
              helperText={errors.apellido_paterno}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Apellido Materno"
              fullWidth
              value={formData.apellido_materno}
              onChange={(e) => handleChange('apellido_materno', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Fecha de Nacimiento *"
              type="date"
              fullWidth
              value={formData.fecha_nacimiento}
              onChange={(e) => handleChange('fecha_nacimiento', e.target.value)}
              error={!!errors.fecha_nacimiento}
              helperText={errors.fecha_nacimiento}
              disabled={!puedeEditar || isUpdating}
              InputLabelProps={{ shrink: true }}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="CI"
              fullWidth
              value={formData.ci}
              onChange={(e) => handleChange('ci', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Género"
              fullWidth
              select
              value={formData.genero}
              onChange={(e) => handleChange('genero', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            >
              {generoOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
              {hasCustomGenero && (
                <MenuItem value={formData.genero}>{formData.genero}</MenuItem>
              )}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Teléfono"
              fullWidth
              value={formData.telefono}
              onChange={(e) => handleChange('telefono', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Email"
              fullWidth
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              error={!!errors.email}
              helperText={errors.email}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>
        </Grid>

        {/* SECCIÓN: Datos del Tutor */}
        <Box sx={{ mb: 2 }}>
          <ModalSectionLabel label="Datos del tutor / responsable" icon={<FamilyRestroom />} />
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Nombre Completo del Tutor *"
              fullWidth
              value={formData.nombre_tutor}
              onChange={(e) => handleChange('nombre_tutor', e.target.value)}
              error={!!errors.nombre_tutor}
              helperText={errors.nombre_tutor}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Parentesco"
              fullWidth
              select
              value={formData.parentesco_tutor}
              onChange={(e) => handleChange('parentesco_tutor', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            >
              {parentescoOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
              {hasCustomParentesco && (
                <MenuItem value={formData.parentesco_tutor}>
                  {formData.parentesco_tutor}
                </MenuItem>
              )}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Teléfono del Tutor *"
              fullWidth
              value={formData.telefono_tutor}
              onChange={(e) => handleChange('telefono_tutor', e.target.value)}
              error={!!errors.telefono_tutor}
              helperText={errors.telefono_tutor}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="C.I. del Tutor"
              fullWidth
              value={formData.ci_tutor}
              onChange={(e) => handleChange('ci_tutor', e.target.value)}
              error={!!errors.ci_tutor}
              helperText={errors.ci_tutor}
              disabled={!puedeEditar || isUpdating}
              sx={fieldSx}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              label="Observaciones"
              fullWidth
              multiline
              rows={3}
              value={formData.observaciones}
              onChange={(e) => handleChange('observaciones', e.target.value)}
              disabled={!puedeEditar || isUpdating}
              placeholder="Notas adicionales sobre la inscripción..."
              sx={fieldSx}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <VacacionalModalFooter>
        <Button onClick={handleClose} disabled={isUpdating} sx={cancelBtnSx}>
          Cancelar
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={!puedeEditar || isUpdating}
          startIcon={
            isUpdating ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <SaveIcon sx={{ fontSize: 18 }} />
            )
          }
          sx={primaryBtnSx}
        >
          {isUpdating ? 'Guardando...' : 'Guardar cambios'}
        </Button>
      </VacacionalModalFooter>
    </Dialog>
  );
}