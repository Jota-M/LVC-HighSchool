// components/cursosVacacionales/CursoFormModal.tsx
'use client';
import React, { useState, useEffect, useRef } from 'react';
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
  Chip,
  Box,
  InputAdornment,
  CircularProgress,
  alpha,
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  School as SchoolIcon,
  CalendarMonth as CalendarIcon,
  AttachMoney as MoneyIcon,
  Image as ImageIcon,
  InfoOutlined as InfoIcon,
  Save as SaveIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useCursosVacacionales, usePeriodosVacacionales } from '@/hooks/useCursosVacacionales';
import { CursoVacacional, FormCursoVacacional } from '@/types/cursoVacacionalTypes';
import {
  useVacacionalModalTheme,
  VacacionalModalHeader,
  VacacionalModalFooter,
  ModalSectionLabel,
} from './VacacionalModalShell';

interface CursoFormModalProps {
  open: boolean;
  onClose: () => void;
  curso: CursoVacacional | null;
}

interface FormErrors {
  nombre?: string;
  periodo_vacacional_id?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  cupos_totales?: string;
  costo?: string;
  foto?: string;
}

const diasSemanaOpciones = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
];

export const CursoFormModal: React.FC<CursoFormModalProps> = ({
  open,
  onClose,
  curso,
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
  const { crear, actualizar, isCreating, isUpdating } = useCursosVacacionales();
  const { periodos } = usePeriodosVacacionales({ activo: true });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Estados del formulario
  const [periodoVacacionalId, setPeriodoVacacionalId] = useState<number | ''>('');
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [diasSemana, setDiasSemana] = useState<string[]>([]);
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');
  const [cuposTotales, setCuposTotales] = useState<number | ''>('');
  const [costo, setCosto] = useState<number | ''>('');
  const [aula, setAula] = useState('');
  const [requisitos, setRequisitos] = useState('');
  const [activo, setActivo] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});

  // Estados para foto
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoActualUrl, setFotoActualUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Resetear formulario
  useEffect(() => {
    if (open) {
      if (curso) {
        setPeriodoVacacionalId(curso.periodo_vacacional_id);
        setNombre(curso.nombre);
        setCodigo(curso.codigo || '');
        setDescripcion(curso.descripcion || '');
        setFechaInicio(curso.fecha_inicio.split('T')[0]);
        setFechaFin(curso.fecha_fin.split('T')[0]);
        setDiasSemana(curso.dias_semana ? curso.dias_semana.split(',') : []);
        setHoraInicio(curso.hora_inicio || '');
        setHoraFin(curso.hora_fin || '');
        setCuposTotales(curso.cupos_totales);
        setCosto(curso.costo);
        setAula(curso.aula || '');
        setRequisitos(curso.requisitos || '');
        setActivo(curso.activo);
        
        // ⬇️ Cargar foto actual
        setFotoActualUrl(curso.foto_url || null);
        setFoto(null);
        setFotoPreview(null);
      } else {
        // Resetear a valores por defecto
        setPeriodoVacacionalId('');
        setNombre('');
        setCodigo('');
        setDescripcion('');
        setFechaInicio('');
        setFechaFin('');
        setDiasSemana([]);
        setHoraInicio('');
        setHoraFin('');
        setCuposTotales('');
        setCosto('');
        setAula('');
        setRequisitos('');
        setActivo(true);
        setFoto(null);
        setFotoPreview(null);
        setFotoActualUrl(null);
      }
      setIsDragging(false);
      setErrors({});
    }
  }, [curso, open]);

  // Procesar archivo de foto (input o drag-and-drop)
  const processFotoFile = (file: File | undefined) => {
    if (!file) return;

    // Validar tipo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setErrors((prev) => ({ ...prev, foto: 'Solo se permiten imágenes (jpg, png, gif, webp)' }));
      return;
    }

    // Validar tamaño (5MB máximo)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setErrors((prev) => ({ ...prev, foto: 'La imagen es muy grande (máximo 5MB)' }));
      return;
    }

    // Todo bien
    setErrors((prev) => ({ ...prev, foto: undefined }));
    setFoto(file);

    // Crear preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setFotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Manejar selección de foto
  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFotoFile(e.target.files?.[0]);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processFotoFile(e.dataTransfer.files?.[0]);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Eliminar foto seleccionada
  const handleRemoverFoto = () => {
    setFoto(null);
    setFotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }

    if (!periodoVacacionalId) {
      newErrors.periodo_vacacional_id = 'Debe seleccionar un periodo';
    }

    if (!fechaInicio) {
      newErrors.fecha_inicio = 'La fecha de inicio es requerida';
    }

    if (!fechaFin) {
      newErrors.fecha_fin = 'La fecha de fin es requerida';
    }

    if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
      newErrors.fecha_fin = 'La fecha de fin debe ser posterior a la fecha de inicio';
    }

    if (!cuposTotales || cuposTotales <= 0) {
      newErrors.cupos_totales = 'Los cupos deben ser mayor a 0';
    }

    if (!costo || costo <= 0) {
      newErrors.costo = 'El costo debe ser mayor a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const cursoData: FormCursoVacacional = {
      periodo_vacacional_id: periodoVacacionalId as number,
      nombre: nombre.trim(),
      codigo: codigo.trim() || undefined,
      descripcion: descripcion.trim() || undefined,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      dias_semana: diasSemana.length > 0 ? diasSemana.join(',') : undefined,
      hora_inicio: horaInicio || undefined,
      hora_fin: horaFin || undefined,
      cupos_totales: cuposTotales as number,
      costo: costo as number,
      aula: aula.trim() || undefined,
      requisitos: requisitos.trim() || undefined,
      activo,
      foto: foto || undefined, // ⬅️ Agregar foto
    };

    if (curso) {
      actualizar({ id: curso.id, data: cursoData });
    } else {
      crear(cursoData);
    }

    onClose();
  };

  const handleClose = () => {
    if (!isCreating && !isUpdating) {
      onClose();
    }
  };

  const handleDiaToggle = (dia: string) => {
    setDiasSemana((prev) => {
      if (prev.includes(dia)) {
        return prev.filter((d) => d !== dia);
      } else {
        return [...prev, dia];
      }
    });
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
        eyebrow={curso ? 'Cursos vacacionales · Editar curso' : 'Cursos vacacionales · Nuevo curso'}
        title={curso ? 'Editar curso vacacional' : 'Nuevo curso vacacional'}
        subtitle="Configura los datos generales, imagen, fechas, horarios y tarifa del taller."
        icon={<SchoolIcon />}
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
              <ModalSectionLabel label="Información básica" icon={<SchoolIcon />} />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                select
                label="Periodo Vacacional"
                fullWidth
                value={periodoVacacionalId}
                onChange={(e) => setPeriodoVacacionalId(e.target.value ? parseInt(e.target.value) : '')}
                error={!!errors.periodo_vacacional_id}
                helperText={errors.periodo_vacacional_id}
                disabled={!!curso}
                sx={fieldSx}
              >
                <MenuItem value="">Seleccionar periodo</MenuItem>
                {periodos.map((periodo) => (
                  <MenuItem key={periodo.id} value={periodo.id}>
                    {periodo.nombre} - {periodo.tipo === 'verano' ? '☀️ Verano' : '❄️ Invierno'} {periodo.anio}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Nombre del Curso"
                fullWidth
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                error={!!errors.nombre}
                helperText={errors.nombre}
                placeholder="Ej: Matemáticas Avanzadas"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Código (Opcional)"
                fullWidth
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Ej: MAT-ADV-01"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Descripción (Opcional)"
                fullWidth
                multiline
                rows={3}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Descripción del curso..."
                sx={fieldSx}
              />
            </Grid>

            {/* Sección de Foto */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Foto del curso (opcional)" icon={<ImageIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={handleFotoChange}
                style={{ display: 'none' }}
              />

              {fotoPreview || (curso && fotoActualUrl) ? (
                <Box
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  sx={{
                    width: '100%',
                    p: 1.75,
                    borderRadius: '14px',
                    bgcolor: isDragging ? alpha(brand, 0.08) : bgField,
                    border: `1px solid ${isDragging ? brand : errors.foto ? '#ef4444' : borderField}`,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    gap: 2,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {/* Thumbnail 16:9 */}
                  <Box
                    sx={{
                      position: 'relative',
                      width: { xs: '100%', sm: 176 },
                      aspectRatio: '16 / 9',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      flexShrink: 0,
                      border: `1.5px solid ${alpha(brand, 0.35)}`,
                      bgcolor: isDark ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.05)',
                    }}
                  >
                    <Box
                      component="img"
                      src={fotoPreview || fotoActualUrl || ''}
                      alt={fotoPreview ? 'Vista previa' : 'Imagen actual del curso'}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        px: 1,
                        py: 0.25,
                        borderRadius: '999px',
                        fontSize: '0.62rem',
                        fontWeight: 700,
                        letterSpacing: '0.03em',
                        bgcolor: fotoPreview ? brand : 'rgba(15, 23, 42, 0.78)',
                        color: fotoPreview ? (isDark ? '#000' : '#fff') : '#fff',
                        backdropFilter: 'blur(4px)',
                      }}
                    >
                      {fotoPreview ? 'Nueva' : 'Actual'}
                    </Box>
                  </Box>

                  {/* Info + acciones */}
                  <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {foto?.name || 'Imagen actual del curso'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        {foto
                          ? `${formatFileSize(foto.size)} · `
                          : ''}
                        JPG, PNG, WEBP o GIF · Máx. 5MB
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Button
                        type="button"
                        variant="outlined"
                        size="small"
                        startIcon={<CloudUpload sx={{ fontSize: 16 }} />}
                        onClick={() => fileInputRef.current?.click()}
                        sx={{
                          borderRadius: '10px',
                          textTransform: 'none',
                          fontWeight: 700,
                          px: 1.75,
                          borderColor: alpha(brand, 0.45),
                          color: brand,
                          '&:hover': {
                            borderColor: brand,
                            bgcolor: alpha(brand, 0.1),
                          },
                        }}
                      >
                        Cambiar imagen
                      </Button>

                      {fotoPreview && (
                        <Button
                          type="button"
                          variant="outlined"
                          size="small"
                          startIcon={<Delete sx={{ fontSize: 16 }} />}
                          onClick={handleRemoverFoto}
                          sx={{
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            px: 1.75,
                            borderColor: alpha('#ef4444', 0.45),
                            color: '#ef4444',
                            '&:hover': {
                              borderColor: '#ef4444',
                              bgcolor: alpha('#ef4444', 0.08),
                            },
                          }}
                        >
                          Quitar
                        </Button>
                      )}
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  sx={{
                    width: '100%',
                    py: 3,
                    px: 2.5,
                    borderRadius: '14px',
                    border: `1.5px dashed ${
                      errors.foto
                        ? '#ef4444'
                        : isDragging
                        ? brand
                        : alpha(brand, 0.35)
                    }`,
                    bgcolor: isDragging ? alpha(brand, 0.08) : bgField,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 1,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: errors.foto ? '#ef4444' : brand,
                      bgcolor: alpha(brand, 0.06),
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: '11px',
                      bgcolor: alpha(errors.foto ? '#ef4444' : brand, 0.14),
                      border: `1px solid ${alpha(errors.foto ? '#ef4444' : brand, 0.3)}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CloudUpload sx={{ color: errors.foto ? '#ef4444' : brand, fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography variant="body2" fontWeight={700} color="text.primary">
                      Subir imagen del curso
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                      Haz clic o arrastra una imagen aquí
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem', opacity: 0.85 }}>
                    JPG, PNG, WEBP o GIF · Máx. 5MB · Recomendado 16:9
                  </Typography>
                </Box>
              )}

              {errors.foto && (
                <Typography variant="caption" color="error" sx={{ mt: 0.75, display: 'block', fontWeight: 600 }}>
                  {errors.foto}
                </Typography>
              )}
            </Grid>

            {/* Fechas y Horarios */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Fechas y horarios" icon={<CalendarIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="date"
                label="Fecha de Inicio"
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
                label="Fecha de Fin"
                fullWidth
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                error={!!errors.fecha_fin}
                helperText={errors.fecha_fin}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant="caption" sx={{ mb: 1, display: 'block', fontWeight: 700, color: 'text.secondary' }}>
                Días de la semana (opcional)
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                {diasSemanaOpciones.map((dia) => {
                  const selected = diasSemana.includes(dia);
                  return (
                    <Chip
                      key={dia}
                      label={dia}
                      onClick={() => handleDiaToggle(dia)}
                      sx={{
                        cursor: 'pointer',
                        borderRadius: '10px',
                        fontWeight: selected ? 700 : 500,
                        bgcolor: selected ? alpha(brand, 0.16) : bgField,
                        color: selected ? brand : 'text.secondary',
                        border: `1px solid ${selected ? alpha(brand, 0.4) : borderField}`,
                        transition: 'all 0.15s',
                        '&:hover': {
                          bgcolor: selected ? alpha(brand, 0.24) : alpha(brand, 0.08),
                          borderColor: alpha(brand, 0.5),
                          color: brand,
                        },
                      }}
                    />
                  );
                })}
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="time"
                label="Hora de Inicio (Opcional)"
                fullWidth
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="time"
                label="Hora de Fin (Opcional)"
                fullWidth
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={fieldSx}
              />
            </Grid>

            {/* Cupos y Costos */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Cupos y costos" icon={<MoneyIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="number"
                label="Cupos Totales"
                fullWidth
                value={cuposTotales}
                onChange={(e) => setCuposTotales(e.target.value ? parseInt(e.target.value) : '')}
                error={!!errors.cupos_totales}
                helperText={errors.cupos_totales}
                inputProps={{ min: 1 }}
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                type="number"
                label="Costo (Bs.)"
                fullWidth
                value={costo}
                onChange={(e) => setCosto(e.target.value ? parseFloat(e.target.value) : '')}
                error={!!errors.costo}
                helperText={errors.costo}
                inputProps={{ min: 0, step: 0.01 }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">Bs.</InputAdornment>,
                }}
                sx={fieldSx}
              />
            </Grid>

            {/* Información Adicional */}
            <Grid size={{ xs: 12 }}>
              <ModalSectionLabel label="Información adicional" icon={<InfoIcon />} mt={1.5} />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Aula (Opcional)"
                fullWidth
                value={aula}
                onChange={(e) => setAula(e.target.value)}
                placeholder="Ej: Aula 101"
                sx={fieldSx}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Requisitos (Opcional)"
                fullWidth
                multiline
                rows={2}
                value={requisitos}
                onChange={(e) => setRequisitos(e.target.value)}
                placeholder="Requisitos previos para el curso..."
                sx={fieldSx}
              />
            </Grid>

            {/* Estado */}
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
                      {activo ? 'Curso activo (visible en la oferta)' : 'Curso inactivo'}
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
              ) : curso ? (
                <SaveIcon sx={{ fontSize: 18 }} />
              ) : (
                <AddIcon sx={{ fontSize: 18 }} />
              )
            }
            sx={primaryBtnSx}
          >
            {isLoading
              ? curso
                ? 'Actualizando...'
                : 'Creando...'
              : curso
              ? 'Actualizar curso'
              : 'Crear curso'}
          </Button>
        </VacacionalModalFooter>
      </Box>
    </Dialog>
  );
};