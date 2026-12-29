import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  TextField,
  Typography,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Chip,
  Stack,
  Paper,
  Card,
  CardContent,
  Avatar,
  Divider,
  useTheme,
  alpha,
  IconButton,
  Collapse,
  Grid,
  CircularProgress
} from '@mui/material';
import {
  Close as CloseIcon,
  ArrowBack,
  ArrowForward,
  CheckCircle,
  Person,
  FamilyRestroom,
  AttachMoney,
  School,
  CalendarMonth,
  AccessTime,
  EventSeat,
  Receipt,
  Savings,
  ExpandMore,
  ExpandLess,
  Info,
  QrCode2,
  Refresh,
  Download,
  LocalOffer,
  Badge,
} from '@mui/icons-material';
import { keyframes } from '@mui/system';

import {
  useCursosVacacionales,
  usePaquetesVacacionalesAdmin,
  usePeriodosVacacionales,
  usePeriodoActivo,
  useInscripcionesVacacionales,
  useEstadoQRVacacional,
  useCotizacionVacacional,
} from '@/hooks/useCursosVacacionales';
import { InscripcionGrupalResponse } from '@/types/cursoVacacionalTypes';
import {
  verificarCruceHorarioCursos,
  calcularCotizacionLocal,
} from '@/utils/cursoVacacionalHelpers';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

interface InscripcionFormModalProps {
  open: boolean;
  onClose: () => void;
}

export default function InscripcionFormModal({
  open,
  onClose,
}: InscripcionFormModalProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  // ✅ HOOKS CON DATOS REALES DE LA BD
  const { periodo: periodoPublicoActivo, isLoading: loadingPeriodoActivo } = usePeriodoActivo();
  const { periodos: periodosActivos, isLoading: loadingPeriodos } = usePeriodosVacacionales({
    activo: true,
    limit: 100,
  });

  // Estados
  const [activeStep, setActiveStep] = useState(0);
  const [periodoSeleccionadoId, setPeriodoSeleccionadoId] = useState<number | null>(null);
  const [cursosSeleccionados, setCursosSeleccionados] = useState<number[]>([]);
  const [ciDebounced, setCiDebounced] = useState('');
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'qr'>('efectivo');
  const [qrGenerado, setQrGenerado] = useState<InscripcionGrupalResponse | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedCurso, setExpandedCurso] = useState<number | null>(null);

  const periodoEfectivoId =
    periodoSeleccionadoId ??
    periodoPublicoActivo?.id ??
    periodosActivos[0]?.id ??
    null;

  const periodoActual =
    periodosActivos.find((p) => p.id === periodoEfectivoId) ||
    periodoPublicoActivo ||
    null;

  const { paquetes, isLoading: loadingPaquetes } = usePaquetesVacacionalesAdmin(
    periodoEfectivoId
      ? { periodo_vacacional_id: periodoEfectivoId, activo: true }
      : { activo: true }
  );
  const {
    cursos,
    isLoading: loadingCursos,
    actualizarFiltros: actualizarFiltrosCursos,
  } = useCursosVacacionales({
    periodo_vacacional_id: periodoEfectivoId || undefined,
    activo: true,
    con_cupos: true,
    limit: 100,
  });
  const { inscribirAsync, isInscribiendo } = useInscripcionesVacacionales();

  useEffect(() => {
    if (periodoEfectivoId) {
      actualizarFiltrosCursos({
        periodo_vacacional_id: periodoEfectivoId,
        activo: true,
        con_cupos: true,
        limit: 100,
      });
    }
  }, [periodoEfectivoId, actualizarFiltrosCursos]);

  const { estadoQR, refetch: refetchQR } = useEstadoQRVacacional(
    qrGenerado?.codigo_grupo || null,
    !!qrGenerado
  );

  const [formData, setFormData] = useState({
    // Estudiante
    nombres: '',
    apellido_paterno: '',
    apellido_materno: '',
    fecha_nacimiento: '',
    ci: '',
    genero: 'masculino',
    telefono: '',
    email: '',
    
    // Tutor
    nombre_tutor: '',
    ci_tutor: '',
    telefono_tutor: '',
    parentesco_tutor: 'padre',
    
    // Pago
    monto_pagado: 0,
    observaciones_pago: '',
    observaciones: '',
  });

  // Debounce de CI para consultar cursos previos pagados del estudiante en el periodo
  useEffect(() => {
    const t = setTimeout(() => {
      setCiDebounced(formData.ci.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [formData.ci]);

  const { cotizacion: cotizacionServidor, isLoading: loadingCotizacion } = useCotizacionVacacional({
    cursos: cursosSeleccionados,
    periodo_vacacional_id: periodoEfectivoId,
    ci: ciDebounced,
    esPublico: false,
    enabled: open && !!periodoEfectivoId,
  });

  const cursosSeleccionadosData = cursos.filter((c) => cursosSeleccionados.includes(c.id));
  const paquetesPeriodo = paquetes.filter(
    (p) => p.activo !== false && (!periodoEfectivoId || p.periodo_vacacional_id === periodoEfectivoId)
  );
  const cursosPrevios = cotizacionServidor?.cursos_previos ?? 0;

  const cotizacion = calcularCotizacionLocal({
    cursosSeleccionados: cursosSeleccionadosData,
    reglas: paquetesPeriodo,
    cursosPrevios,
  });

  // Steps
  const steps = ['Seleccionar Cursos', 'Datos del Estudiante y Tutor', 'Confirmar y Pagar'];

  // Resetear form al cerrar
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setActiveStep(0);
        setPeriodoSeleccionadoId(null);
        setCursosSeleccionados([]);
        setCiDebounced('');
        setMetodoPago('efectivo');
        setQrGenerado(null);
        setFormData({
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
          monto_pagado: 0,
          observaciones_pago: '',
          observaciones: '',
        });
        setErrors({});
      }, 300);
    }
  }, [open]);

  // Sincronizar monto_pagado con cotización dinámica
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      monto_pagado: cotizacion.monto_final,
    }));
  }, [cotizacion.monto_final]);

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleCambiarPeriodo = (nuevoPeriodoId: number) => {
    setPeriodoSeleccionadoId(nuevoPeriodoId);
    setCursosSeleccionados([]);
    setErrors((prev) => ({ ...prev, cursos: '' }));
  };

  const handleCursoToggle = (cursoId: number) => {
    if (cursosSeleccionados.includes(cursoId)) {
      setCursosSeleccionados((prev) => prev.filter((id) => id !== cursoId));
      setErrors((prev) => ({ ...prev, cursos: '' }));
      return;
    }

    const cursoNuevo = cursos.find((c) => c.id === cursoId);
    if (cursoNuevo) {
      const conflicto = cursos
        .filter((c) => cursosSeleccionados.includes(c.id))
        .map((c) => ({ curso: c, cruce: verificarCruceHorarioCursos(cursoNuevo, c) }))
        .find((item) => item.cruce !== null);

      if (conflicto && conflicto.cruce) {
        setErrors((prev) => ({
          ...prev,
          cursos: `Cruce de horario entre "${cursoNuevo.nombre}" y "${conflicto.curso.nombre}" (${conflicto.cruce!.diasComunes.join(', ')})`,
        }));
        return;
      }
    }

    setErrors((prev) => ({ ...prev, cursos: '' }));
    setCursosSeleccionados((prev) => [...prev, cursoId]);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (cursosSeleccionados.length === 0) {
        newErrors.cursos = 'Debes seleccionar al menos un curso';
      }
    }

    if (step === 1) {
      if (!formData.nombres.trim()) newErrors.nombres = 'Campo requerido';
      if (!formData.apellido_paterno.trim()) newErrors.apellido_paterno = 'Campo requerido';
      if (!formData.fecha_nacimiento) newErrors.fecha_nacimiento = 'Campo requerido';
      if (!formData.nombre_tutor.trim()) newErrors.nombre_tutor = 'Campo requerido';
      if (!formData.telefono_tutor.trim()) newErrors.telefono_tutor = 'Campo requerido';
      else if (formData.telefono_tutor.length < 7)
        newErrors.telefono_tutor = 'Mínimo 7 dígitos';
    }

    if (step === 2) {
      if (!cotizacion.monto_final || cotizacion.monto_final <= 0)
        newErrors.monto_pagado = 'Monto inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(activeStep)) return;

    try {
      const resp = await inscribirAsync({
        cursos: cursosSeleccionados,
        nombres: formData.nombres,
        apellido_paterno: formData.apellido_paterno,
        apellido_materno: formData.apellido_materno || undefined,
        fecha_nacimiento: formData.fecha_nacimiento,
        ci: formData.ci.trim() || undefined,
        genero: formData.genero as any,
        telefono: formData.telefono || undefined,
        email: formData.email || undefined,
        nombre_tutor: formData.nombre_tutor,
        ci_tutor: formData.ci_tutor || undefined,
        telefono_tutor: formData.telefono_tutor,
        parentesco_tutor: formData.parentesco_tutor || undefined,
        monto_pagado: Number(cotizacion.monto_final) || 0,
        metodo_pago: metodoPago,
        observaciones: formData.observaciones || undefined,
        observaciones_pago: formData.observaciones_pago || undefined,
      });

      if (metodoPago === 'qr' && resp.qr) {
        setQrGenerado(resp);
      } else {
        onClose();
      }
    } catch (error) {
      console.error('Error al inscribir:', error);
    }
  };

  const textFieldStyle = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 3,
      transition: 'all 0.3s',
      backgroundColor: isDark ? alpha('#facc15', 0.03) : alpha('#facc15', 0.02),
      '&:hover': {
        backgroundColor: isDark ? alpha('#facc15', 0.06) : alpha('#facc15', 0.04),
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: isDark ? '#facc15' : '#f59e0b',
        },
      },
      '&.Mui-focused': {
        backgroundColor: isDark ? alpha('#facc15', 0.08) : alpha('#facc15', 0.05),
        '& .MuiOutlinedInput-notchedOutline': {
          borderWidth: '2px',
          borderColor: isDark ? '#facc15' : '#f59e0b',
        },
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: isDark ? '#facc15' : '#f59e0b',
    },
  };

  // ✅ LOADING STATES
  if (loadingPeriodoActivo || loadingPeriodos || loadingPaquetes) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
        <DialogContent sx={{ p: 8, textAlign: 'center' }}>
          <CircularProgress size={60} sx={{ color: isDark ? '#facc15' : '#f59e0b' }} />
          <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>
            Cargando información...
          </Typography>
        </DialogContent>
      </Dialog>
    );
  }

  // ✅ VALIDACIÓN: Sin periodos activos
  if (!periodoActual && periodosActivos.length === 0) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogContent sx={{ p: 4, textAlign: 'center' }}>
          <CalendarMonth sx={{ fontSize: 80, color: 'error.main', mb: 2 }} />
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
            No hay periodo activo
          </Typography>
          <Typography color="text.secondary">
            Activa un periodo vacacional para poder registrar inscripciones.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={onClose} variant="contained" sx={{ borderRadius: 2 }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 5,
          maxHeight: '90vh',
          background: isDark 
            ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.98) 0%, rgba(30, 41, 59, 0.98) 100%)'
            : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(254, 252, 232, 0.98) 100%)',
          backdropFilter: 'blur(20px)',
          border: isDark ? `1px solid ${alpha('#facc15', 0.2)}` : `1px solid ${alpha('#f59e0b', 0.1)}`,
          boxShadow: isDark 
            ? `0 24px 48px ${alpha('#000', 0.4)}, 0 0 0 1px ${alpha('#facc15', 0.1)}`
            : `0 24px 48px ${alpha('#f59e0b', 0.15)}, 0 0 0 1px ${alpha('#f59e0b', 0.05)}`,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: isDark 
            ? `2px solid ${alpha('#facc15', 0.2)}`
            : `2px solid ${alpha('#f59e0b', 0.15)}`,
          pb: 2.5,
          pt: 3,
          px: 3,
          background: isDark
            ? `linear-gradient(135deg, ${alpha('#facc15', 0.08)} 0%, ${alpha('#f59e0b', 0.08)} 100%)`
            : `linear-gradient(135deg, ${alpha('#facc15', 0.05)} 0%, ${alpha('#fef3c7', 1)} 100%)`,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar 
            sx={{ 
              width: 56,
              height: 56,
              background: isDark
                ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              boxShadow: isDark
                ? `0 8px 16px ${alpha('#facc15', 0.3)}`
                : `0 8px 16px ${alpha('#f59e0b', 0.3)}`,
            }}
          >
            <Receipt sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 800,
                background: isDark
                  ? 'linear-gradient(135deg, #facc15 0%, #fef3c7 100%)'
                  : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.5px',
              }}
            >
              Nueva Inscripción
            </Typography>
            <Typography 
              variant="caption" 
              sx={{ 
                color: isDark ? alpha('#facc15', 0.7) : alpha('#f59e0b', 0.8),
                fontWeight: 600,
              }}
            >
              {metodoPago === 'efectivo'
                ? '💵 Pago en Efectivo - Verificación Automática'
                : '📱 Pago con QR SIP (Banco BISA) - Válido 30 min'}
            </Typography>
          </Box>
        </Stack>
        <IconButton 
          onClick={onClose} 
          size="small"
          sx={{
            color: isDark ? '#facc15' : '#f59e0b',
            '&:hover': {
              backgroundColor: isDark ? alpha('#facc15', 0.1) : alpha('#f59e0b', 0.1),
              transform: 'rotate(90deg)',
            },
            transition: 'all 0.3s',
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 4, px: 4 }}>
        <Alert
          severity={metodoPago === 'efectivo' ? 'warning' : 'info'}
          icon={metodoPago === 'efectivo' ? <Receipt /> : <QrCode2 />}
          sx={{ 
            mb: 4, 
            borderRadius: 3,
            border:
              metodoPago === 'efectivo'
                ? isDark
                  ? `1px solid ${alpha('#facc15', 0.3)}`
                  : `1px solid ${alpha('#f59e0b', 0.3)}`
                : `1px solid ${alpha('#0288d1', 0.3)}`,
          }}
        >
          {metodoPago === 'efectivo' ? (
            <>
              <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#facc15' : '#b45309' }}>
                💵 Pago en Efectivo - Verificación Automática
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Se generará un <strong>recibo interno</strong> automáticamente y el pago se marcará como verificado al momento.
              </Typography>
            </>
          ) : (
            <>
              <Typography variant="body2" sx={{ fontWeight: 700, color: isDark ? '#38bdf8' : '#01579b' }}>
                📱 Pago con QR SIP (Banco BISA) - Válido 30 min
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Al confirmar se generará un código QR en pantalla para que el tutor lo escanee desde cualquier banco.
              </Typography>
            </>
          )}
        </Alert>

        <Stepper 
          activeStep={activeStep} 
          sx={{ 
            mb: 5,
            '& .MuiStepLabel-root .Mui-completed': {
              color: isDark ? '#facc15' : '#f59e0b',
            },
            '& .MuiStepLabel-root .Mui-active': {
              color: isDark ? '#facc15' : '#f59e0b',
            },
            '& .MuiStepConnector-line': {
              borderColor: isDark ? alpha('#facc15', 0.3) : alpha('#f59e0b', 0.3),
            },
            '& .MuiStepConnector-root.Mui-completed .MuiStepConnector-line': {
              borderColor: isDark ? '#facc15' : '#f59e0b',
            },
            '& .MuiStepConnector-root.Mui-active .MuiStepConnector-line': {
              borderColor: isDark ? '#facc15' : '#f59e0b',
            },
          }}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel sx={{ '& .MuiStepLabel-label': { fontWeight: 600 } }}>
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ animation: `${fadeIn} 0.4s ease-out` }}>
          {/* Step 0: Selección de Cursos (Carrito Libre + Tarifas Dinámicas) */}
          {activeStep === 0 && (
            <Box>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', md: 'center' }}
                spacing={2}
                sx={{ mb: 3 }}
              >
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 800,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #fef3c7 100%)'
                      : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  📚 Selecciona Cursos (Carrito Libre)
                </Typography>

                {periodosActivos.length > 1 && (
                  <TextField
                    select
                    size="small"
                    label="Periodo Vacacional"
                    value={periodoEfectivoId || ''}
                    onChange={(e) => handleCambiarPeriodo(Number(e.target.value))}
                    SelectProps={{ native: true }}
                    sx={{ minWidth: 240, ...textFieldStyle }}
                  >
                    {periodosActivos.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombre} ({p.anio})
                      </option>
                    ))}
                  </TextField>
                )}
              </Stack>

              {/* CI opcional para acumular cursos previos del estudiante */}
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  mb: 3,
                  borderRadius: 3,
                  bgcolor: isDark ? alpha('#3b82f6', 0.08) : alpha('#eff6ff', 1),
                  border: `1px solid ${alpha('#3b82f6', 0.25)}`,
                }}
              >
                <Grid container spacing={2} alignItems="center">
                  <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="CI del Estudiante (opcional para acumular descuento)"
                      placeholder="Ej: 12345678"
                      value={formData.ci}
                      onChange={(e) => handleChange('ci', e.target.value)}
                      InputProps={{
                        startAdornment: <Badge sx={{ mr: 1, fontSize: 18, color: '#3b82f6' }} />,
                      }}
                      sx={textFieldStyle}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 7 }}>
                    {loadingCotizacion && ciDebounced.length >= 5 ? (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <CircularProgress size={16} />
                        <Typography variant="caption" color="text.secondary">
                          Verificando cursos previos del estudiante en este periodo...
                        </Typography>
                      </Stack>
                    ) : cursosPrevios > 0 ? (
                      <Alert severity="success" sx={{ py: 0.3, borderRadius: 2 }}>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>
                          Estudiante con {cursosPrevios} curso(s) pagado(s) en este periodo — se acumulan automáticamente para alcanzar tarifas por volumen.
                        </Typography>
                      </Alert>
                    ) : (
                      <Typography variant="caption" color="text.secondary">
                        Si el estudiante ya tiene cursos pagados en este periodo, ingresa su CI para aplicar automáticamente el descuento acumulativo.
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </Paper>

              {/* Tarifas y Paquetes (referencia informativa) */}
              {paquetesPeriodo.length > 0 && (
                <Box sx={{ mb: 4 }}>
                  <Typography 
                    variant="subtitle1" 
                    sx={{ 
                      fontWeight: 700, 
                      mb: 2,
                      color: isDark ? '#facc15' : '#f59e0b',
                    }}
                  >
                    🎁 Tarifas y Paquetes del Periodo (se aplican automáticamente)
                  </Typography>
                  <Grid container spacing={2}>
                    {paquetesPeriodo.map((paquete) => {
                      const esVolumen = paquete.tipo_regla === 'precio_unitario_desde';
                      const esAplicada = cotizacion.regla_aplicada?.id === paquete.id;
                      const accent = esVolumen ? '#8b5cf6' : isDark ? '#facc15' : '#f59e0b';

                      return (
                        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={paquete.id}>
                          <Card
                            elevation={0}
                            sx={{
                              height: '100%',
                              border: esAplicada
                                ? `2.5px solid #10b981`
                                : `1px solid ${alpha(accent, 0.3)}`,
                              borderRadius: 3,
                              background: esAplicada
                                ? alpha('#10b981', isDark ? 0.12 : 0.08)
                                : isDark
                                ? alpha('#1e293b', 0.6)
                                : '#fff',
                            }}
                          >
                            <CardContent sx={{ p: 2.2 }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
                                <Box>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                                    {paquete.nombre}
                                  </Typography>
                                  <Chip
                                    label={
                                      esVolumen
                                        ? `Desde ${paquete.cantidad_cursos}+ cursos`
                                        : `${paquete.cantidad_cursos} curso(s)`
                                    }
                                    size="small"
                                    sx={{
                                      mt: 0.5,
                                      height: 20,
                                      fontSize: '0.68rem',
                                      bgcolor: alpha(accent, 0.16),
                                      color: esVolumen && isDark ? '#c4b5fd' : accent,
                                      fontWeight: 700,
                                    }}
                                  />
                                </Box>
                                {esAplicada && (
                                  <Chip
                                    icon={<CheckCircle sx={{ fontSize: '14px !important' }} />}
                                    label="Aplicada"
                                    size="small"
                                    color="success"
                                    sx={{ fontWeight: 700, height: 22 }}
                                  />
                                )}
                              </Stack>
                              <Typography variant="h5" sx={{ fontWeight: 900, color: esAplicada ? '#10b981' : (esVolumen && isDark ? '#c4b5fd' : accent) }}>
                                Bs. {Number(paquete.precio).toFixed(2)}
                                {esVolumen ? ' / curso' : ''}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                                {esVolumen
                                  ? `Acumulable · Ej: ${paquete.cantidad_cursos} × Bs. ${Number(paquete.precio).toFixed(0)} = Bs. ${(Number(paquete.precio) * paquete.cantidad_cursos).toFixed(0)}`
                                  : `Bs. ${(Number(paquete.precio) / paquete.cantidad_cursos).toFixed(2)} por curso`}
                              </Typography>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              )}

              {/* Banner resumen en vivo */}
              {(cursosSeleccionados.length > 0 || cotizacion.siguiente_nivel) && (
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.2,
                    mb: 3,
                    borderRadius: 3,
                    bgcolor: cotizacion.ahorro > 0
                      ? alpha('#10b981', isDark ? 0.12 : 0.08)
                      : isDark
                      ? alpha('#facc15', 0.08)
                      : alpha('#fef3c7', 0.7),
                    border: `1.5px solid ${
                      cotizacion.ahorro > 0 ? alpha('#10b981', 0.4) : alpha('#f59e0b', 0.35)
                    }`,
                  }}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    spacing={1.5}
                  >
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {cursosSeleccionados.length} curso(s) seleccionado(s)
                        {cursosPrevios > 0 ? ` + ${cursosPrevios} previo(s) = ${cotizacion.total_acumulado} acumulado(s)` : ''}
                      </Typography>
                      {cotizacion.regla_aplicada && (
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                          <Chip
                            icon={<LocalOffer sx={{ fontSize: 13 }} />}
                            label={`${cotizacion.regla_aplicada.nombre}${cotizacion.aplico_acumulativo ? ' (acumulativo)' : ''}`}
                            size="small"
                            color="success"
                            sx={{ height: 22, fontWeight: 700 }}
                          />
                          {cotizacion.ahorro > 0 && (
                            <Typography variant="caption" sx={{ color: '#10b981', fontWeight: 800 }}>
                              Ahorras Bs. {cotizacion.ahorro.toFixed(2)} ({cotizacion.porcentaje_ahorro}% OFF)
                            </Typography>
                          )}
                        </Stack>
                      )}
                      {cotizacion.siguiente_nivel && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.6 }}>
                          💡 Agrega <strong>{cotizacion.siguiente_nivel.faltan_cursos}</strong> curso(s) más para aplicar{' '}
                          <strong>{cotizacion.siguiente_nivel.nombre}</strong> (
                          {cotizacion.siguiente_nivel.tipo_regla === 'precio_unitario_desde'
                            ? `todos a Bs. ${cotizacion.siguiente_nivel.precio_objetivo.toFixed(2)} c/u`
                            : `Bs. ${cotizacion.siguiente_nivel.precio_objetivo.toFixed(2)} total`}
                          ).
                        </Typography>
                      )}
                    </Box>

                    {cursosSeleccionados.length > 0 && (
                      <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        {cotizacion.ahorro > 0 && (
                          <Typography
                            variant="caption"
                            sx={{ textDecoration: 'line-through', color: 'text.secondary', display: 'block' }}
                          >
                            Antes: Bs. {cotizacion.precio_original.toFixed(2)}
                          </Typography>
                        )}
                        <Typography variant="h5" sx={{ fontWeight: 900, color: cotizacion.ahorro > 0 ? '#10b981' : (isDark ? '#facc15' : '#b45309') }}>
                          Bs. {cotizacion.monto_final.toFixed(2)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Bs. {cotizacion.precio_unitario_efectivo.toFixed(2)} c/u
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </Paper>
              )}

              <Divider 
                sx={{ 
                  my: 3,
                  borderColor: isDark ? alpha('#facc15', 0.2) : alpha('#f59e0b', 0.15),
                }} 
              />

              {/* Cursos Disponibles */}
              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2.5 }}>
                  <Typography 
                    variant="subtitle1" 
                    sx={{ 
                      fontWeight: 700,
                      color: isDark ? '#facc15' : '#f59e0b',
                    }}
                  >
                    📖 Cursos Disponibles
                  </Typography>
                  <Chip
                    label={`${cursosSeleccionados.length} seleccionado(s)`}
                    sx={{
                      background: isDark
                        ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                        : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                      color: isDark ? '#000' : '#fff',
                      fontWeight: 700,
                    }}
                    size="small"
                  />
                </Stack>

                {errors.cursos && (
                  <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
                    {errors.cursos}
                  </Alert>
                )}

                {loadingCursos ? (
                  <Box sx={{ textAlign: 'center', py: 5 }}>
                    <CircularProgress size={36} />
                  </Box>
                ) : cursos.length === 0 ? (
                  <Alert severity="warning" sx={{ borderRadius: 3 }}>
                    No hay cursos activos con cupos disponibles para este periodo.
                  </Alert>
                ) : (
                  <Grid container spacing={2.5}>
                    {cursos.map((curso) => {
                      const isSelected = cursosSeleccionados.includes(curso.id);
                      const isExpanded = expandedCurso === curso.id;
                      const usaTarifaVolumen =
                        isSelected &&
                        cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde';

                      return (
                        <Grid size={{ xs: 12, sm: 6 }} key={curso.id}>
                          <Card
                            sx={{
                              border: isSelected
                                ? isDark ? `3px solid #facc15` : `3px solid #f59e0b`
                                : isDark ? `1px solid ${alpha('#facc15', 0.2)}` : `1px solid ${alpha('#f59e0b', 0.15)}`,
                              borderRadius: 3,
                              transition: 'all 0.3s',
                              background: isSelected
                                ? isDark
                                  ? `linear-gradient(135deg, ${alpha('#facc15', 0.12)} 0%, ${alpha('#f59e0b', 0.12)} 100%)`
                                  : `linear-gradient(135deg, ${alpha('#fef3c7', 0.8)} 0%, ${alpha('#fed7aa', 0.8)} 100%)`
                                : isDark ? alpha('#1e293b', 0.6) : '#fff',
                              '&:hover': {
                                boxShadow: isDark
                                  ? `0 8px 24px ${alpha('#facc15', 0.25)}`
                                  : `0 8px 24px ${alpha('#f59e0b', 0.25)}`,
                              },
                            }}
                          >
                            <Box
                              onClick={() => handleCursoToggle(curso.id)}
                              sx={{ cursor: 'pointer', p: 2.5 }}
                            >
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Box sx={{ flex: 1 }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 1.2 }}>
                                    {curso.nombre}
                                  </Typography>
                                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                                    <Chip
                                      icon={<EventSeat />}
                                      label={`${curso.cupos_disponibles} cupos`}
                                      size="small"
                                      sx={{ 
                                        fontSize: '0.7rem',
                                        background: isDark ? alpha('#10b981', 0.2) : alpha('#10b981', 0.15),
                                        color: '#10b981',
                                        fontWeight: 600,
                                      }}
                                    />
                                    {usaTarifaVolumen ? (
                                      <Stack direction="row" spacing={0.6} alignItems="center">
                                        <Typography
                                          variant="caption"
                                          sx={{ textDecoration: 'line-through', color: 'text.secondary' }}
                                        >
                                          Bs. {curso.costo}
                                        </Typography>
                                        <Chip
                                          icon={<AttachMoney />}
                                          label={`Bs. ${cotizacion.regla_aplicada!.precio.toFixed(0)}`}
                                          size="small"
                                          color="success"
                                          sx={{ fontSize: '0.72rem', fontWeight: 800 }}
                                        />
                                      </Stack>
                                    ) : (
                                      <Chip
                                        icon={<AttachMoney />}
                                        label={`Bs. ${curso.costo}`}
                                        size="small"
                                        sx={{ 
                                          fontSize: '0.7rem',
                                          background: isDark ? alpha('#facc15', 0.2) : alpha('#f59e0b', 0.2),
                                          color: isDark ? '#facc15' : '#f59e0b',
                                          fontWeight: 600,
                                        }}
                                      />
                                    )}
                                  </Stack>
                                </Box>
                                {isSelected && (
                                  <CheckCircle sx={{ color: isDark ? '#facc15' : '#f59e0b', fontSize: 32, ml: 1 }} />
                                )}
                              </Stack>
                            </Box>

                            <Box sx={{ px: 2.5, pb: 1 }}>
                              <Button
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setExpandedCurso(isExpanded ? null : curso.id);
                                }}
                                endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
                                sx={{ 
                                  textTransform: 'none', 
                                  fontSize: '0.75rem',
                                  color: isDark ? '#facc15' : '#f59e0b',
                                  fontWeight: 600,
                                  '&:hover': {
                                    backgroundColor: isDark ? alpha('#facc15', 0.1) : alpha('#f59e0b', 0.1),
                                  },
                                }}
                              >
                                {isExpanded ? 'Menos detalles' : 'Más detalles'}
                              </Button>
                            </Box>

                            <Collapse in={isExpanded}>
                              <Box sx={{ px: 2.5, pb: 2.5 }}>
                                <Divider sx={{ mb: 2 }} />
                                <Stack spacing={1.5}>
                                  {curso.dias_semana && (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                      <CalendarMonth sx={{ fontSize: 18, color: isDark ? '#facc15' : '#f59e0b' }} />
                                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                        {curso.dias_semana}
                                      </Typography>
                                    </Stack>
                                  )}
                                  {curso.hora_inicio && (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                      <AccessTime sx={{ fontSize: 18, color: isDark ? '#10b981' : '#059669' }} />
                                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                        {curso.hora_inicio} - {curso.hora_fin}
                                      </Typography>
                                    </Stack>
                                  )}
                                  {curso.descripcion && (
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                                      {curso.descripcion}
                                    </Typography>
                                  )}
                                </Stack>
                              </Box>
                            </Collapse>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                )}
              </Box>
            </Box>
          )}

          {/* Step 1: Datos del Estudiante y Tutor (UNIFICADO) */}
          {activeStep === 1 && (
            <Box>
              {/* Sección Estudiante */}
              <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                <Avatar 
                  sx={{ 
                    width: 56,
                    height: 56,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    boxShadow: isDark
                      ? `0 8px 16px ${alpha('#facc15', 0.3)}`
                      : `0 8px 16px ${alpha('#f59e0b', 0.3)}`,
                  }}
                >
                  <Person sx={{ fontSize: 28 }} />
                </Avatar>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 800,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #fef3c7 100%)'
                      : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  👤 Datos del Estudiante
                </Typography>
              </Stack>

              <Grid container spacing={3} sx={{ mb: 5 }}>
                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Nombres *"
                    fullWidth
                    value={formData.nombres}
                    onChange={(e) => handleChange('nombres', e.target.value)}
                    error={!!errors.nombres}
                    helperText={errors.nombres}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Apellido Paterno *"
                    fullWidth
                    value={formData.apellido_paterno}
                    onChange={(e) => handleChange('apellido_paterno', e.target.value)}
                    error={!!errors.apellido_paterno}
                    helperText={errors.apellido_paterno}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Apellido Materno"
                    fullWidth
                    value={formData.apellido_materno}
                    onChange={(e) => handleChange('apellido_materno', e.target.value)}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Fecha de Nacimiento *"
                    type="date"
                    fullWidth
                    value={formData.fecha_nacimiento}
                    onChange={(e) => handleChange('fecha_nacimiento', e.target.value)}
                    error={!!errors.fecha_nacimiento}
                    helperText={errors.fecha_nacimiento}
                    InputLabelProps={{ shrink: true }}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="CI"
                    fullWidth
                    value={formData.ci}
                    onChange={(e) => handleChange('ci', e.target.value)}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Género"
                    fullWidth
                    select
                    value={formData.genero}
                    onChange={(e) => handleChange('genero', e.target.value)}
                    sx={textFieldStyle}
                    SelectProps={{ native: true }}
                  >
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                  </TextField>
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Teléfono"
                    fullWidth
                    value={formData.telefono}
                    onChange={(e) => handleChange('telefono', e.target.value)}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Email"
                    fullWidth
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    sx={textFieldStyle}
                  />
                </Grid>
              </Grid>

              <Divider 
                sx={{ 
                  my: 4,
                  borderColor: isDark ? alpha('#facc15', 0.2) : alpha('#f59e0b', 0.15),
                }} 
              />

              {/* Sección Tutor */}
              <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                <Avatar 
                  sx={{ 
                    width: 56,
                    height: 56,
                    background: isDark
                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                      : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    boxShadow: isDark
                      ? `0 8px 16px ${alpha('#10b981', 0.3)}`
                      : `0 8px 16px ${alpha('#059669', 0.3)}`,
                  }}
                >
                  <FamilyRestroom sx={{ fontSize: 28 }} />
                </Avatar>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 800,
                    background: isDark
                      ? 'linear-gradient(135deg, #10b981 0%, #6ee7b7 100%)'
                      : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  👨‍👩‍👧 Datos del Tutor/Responsable
                </Typography>
              </Stack>

              <Grid container spacing={3}>
                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Nombre Completo del Tutor *"
                    fullWidth
                    value={formData.nombre_tutor}
                    onChange={(e) => handleChange('nombre_tutor', e.target.value)}
                    error={!!errors.nombre_tutor}
                    helperText={errors.nombre_tutor}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Parentesco"
                    fullWidth
                    select
                    value={formData.parentesco_tutor}
                    onChange={(e) => handleChange('parentesco_tutor', e.target.value)}
                    sx={textFieldStyle}
                    SelectProps={{ native: true }}
                  >
                    <option value="padre">Padre</option>
                    <option value="madre">Madre</option>
                    <option value="tutor">Tutor Legal</option>
                    <option value="abuelo">Abuelo/a</option>
                    <option value="tio">Tío/a</option>
                    <option value="hermano">Hermano/a Mayor</option>
                    <option value="otro">Otro</option>
                  </TextField>
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="Teléfono del Tutor *"
                    fullWidth
                    value={formData.telefono_tutor}
                    onChange={(e) => handleChange('telefono_tutor', e.target.value)}
                    error={!!errors.telefono_tutor}
                    helperText={errors.telefono_tutor}
                    sx={textFieldStyle}
                  />
                </Grid>

                <Grid size={{xs:12, sm:6}}>
                  <TextField
                    label="C.I. del Tutor"
                    fullWidth
                    value={formData.ci_tutor}
                    onChange={(e) => handleChange('ci_tutor', e.target.value)}
                    sx={textFieldStyle}
                  />
                </Grid>
              </Grid>
            </Box>
          )}

          {/* Step 2: Confirmación y Pago */}
          {activeStep === 2 && !qrGenerado && (
            <Box>
              <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
                <Avatar 
                  sx={{ 
                    width: 56,
                    height: 56,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    boxShadow: isDark
                      ? `0 8px 16px ${alpha('#facc15', 0.3)}`
                      : `0 8px 16px ${alpha('#f59e0b', 0.3)}`,
                  }}
                >
                  <AttachMoney sx={{ fontSize: 28 }} />
                </Avatar>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    fontWeight: 800,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #fef3c7 100%)'
                      : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  ✅ Confirmar Inscripción y Pago
                </Typography>
              </Stack>

              <Stack spacing={3}>
                {/* Cursos Seleccionados */}
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: isDark 
                      ? `linear-gradient(135deg, ${alpha('#facc15', 0.1)} 0%, ${alpha('#f59e0b', 0.1)} 100%)`
                      : `linear-gradient(135deg, ${alpha('#fef3c7', 1)} 0%, ${alpha('#fed7aa', 0.5)} 100%)`,
                    border: isDark 
                      ? `2px solid ${alpha('#facc15', 0.3)}` 
                      : `2px solid ${alpha('#f59e0b', 0.3)}`,
                  }}
                >
                  <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                    <School sx={{ color: isDark ? '#facc15' : '#f59e0b', fontSize: 28 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: isDark ? '#facc15' : '#f59e0b' }}>
                      📚 Cursos Seleccionados ({cursosSeleccionadosData.length})
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    {cotizacion.regla_aplicada && (
                      <Chip
                        icon={<Savings />}
                        label={`${cotizacion.regla_aplicada.nombre}${cotizacion.aplico_acumulativo ? ' (acumulativo)' : ''}`}
                        color="success"
                        sx={{ fontWeight: 700 }}
                      />
                    )}
                    {cursosPrevios > 0 && (
                      <Chip
                        label={`${cursosPrevios} curso(s) previo(s) en el periodo`}
                        size="small"
                        variant="outlined"
                        color="info"
                        sx={{ fontWeight: 600 }}
                      />
                    )}
                  </Stack>
                  <Stack spacing={1}>
                    {cursosSeleccionadosData.map((curso) => (
                      <Box
                        key={curso.id}
                        sx={{
                          p: 1.5,
                          background: isDark ? alpha('#fff', 0.05) : alpha('#fff', 0.8),
                          borderRadius: 2,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {curso.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {curso.dias_semana} {curso.hora_inicio ? `• ${curso.hora_inicio} - ${curso.hora_fin}` : ''}
                          </Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                          {cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde' ? (
                            <>
                              <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary', display: 'block' }}>
                                Bs. {Number(curso.costo).toFixed(2)}
                              </Typography>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#10b981' }}>
                                Bs. {cotizacion.regla_aplicada.precio.toFixed(2)}
                              </Typography>
                            </>
                          ) : (
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              Bs. {Number(curso.costo).toFixed(2)}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    ))}
                  </Stack>
                </Paper>

                {/* Resumen del Estudiante */}
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: isDark 
                      ? alpha('#facc15', 0.08)
                      : alpha('#eff6ff', 1),
                    border: isDark 
                      ? `1px solid ${alpha('#facc15', 0.2)}` 
                      : `1px solid ${alpha('#0288d1', 0.2)}`,
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: isDark ? '#facc15' : '#0288d1' }}>
                    👤 Estudiante
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {formData.nombres} {formData.apellido_paterno} {formData.apellido_materno}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    📅 {new Date(formData.fecha_nacimiento + 'T00:00:00').toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </Typography>
                </Paper>

                {/* Resumen del Tutor */}
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: isDark 
                      ? alpha('#10b981', 0.08)
                      : alpha('#d1fae5', 1),
                    border: isDark 
                      ? `1px solid ${alpha('#10b981', 0.2)}` 
                      : `1px solid ${alpha('#10b981', 0.3)}`,
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#10b981' }}>
                    👨‍👩‍👧 Tutor/Responsable
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {formData.nombre_tutor}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    📞 {formData.telefono_tutor} • {formData.parentesco_tutor}
                  </Typography>
                </Paper>

                {/* Pago */}
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    background: isDark 
                      ? `linear-gradient(135deg, ${alpha('#facc15', 0.12)} 0%, ${alpha('#f59e0b', 0.12)} 100%)`
                      : `linear-gradient(135deg, ${alpha('#fef3c7', 1)} 0%, ${alpha('#fed7aa', 0.6)} 100%)`,
                    border: isDark 
                      ? `2px solid ${alpha('#facc15', 0.3)}` 
                      : `2px solid ${alpha('#f59e0b', 0.3)}`,
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      {metodoPago === 'efectivo' ? (
                        <Receipt sx={{ color: isDark ? '#facc15' : '#f59e0b', fontSize: 28 }} />
                      ) : (
                        <QrCode2 sx={{ color: isDark ? '#facc15' : '#f59e0b', fontSize: 28 }} />
                      )}
                      <Typography variant="subtitle1" sx={{ fontWeight: 700, color: isDark ? '#facc15' : '#f59e0b' }}>
                        {metodoPago === 'efectivo' ? '💵 Pago en Efectivo' : '📱 Pago con QR SIP (Banco BISA)'}
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={1}>
                      <Button
                        size="small"
                        variant={metodoPago === 'efectivo' ? 'contained' : 'outlined'}
                        onClick={() => setMetodoPago('efectivo')}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                      >
                        Efectivo
                      </Button>
                      <Button
                        size="small"
                        variant={metodoPago === 'qr' ? 'contained' : 'outlined'}
                        startIcon={<QrCode2 />}
                        onClick={() => setMetodoPago('qr')}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
                      >
                        QR SIP
                      </Button>
                    </Stack>
                  </Stack>

                  <Grid container spacing={2}>
                    <Grid size={{xs:12, sm:6}}>
                      <TextField
                        label="Monto a Pagar"
                        type="number"
                        fullWidth
                        value={formData.monto_pagado}
                        InputProps={{
                          readOnly: true,
                          startAdornment: <Typography sx={{ mr: 1, fontWeight: 600 }}>Bs.</Typography>
                        }}
                        sx={textFieldStyle}
                      />
                    </Grid>

                    <Grid size={{xs:12, sm:6}}>
                      <Box
                        sx={{
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          p: 2,
                          borderRadius: 2,
                          background: isDark ? alpha('#10b981', 0.15) : alpha('#d1fae5', 1),
                          border: isDark ? `1px solid ${alpha('#10b981', 0.3)}` : `1px solid ${alpha('#10b981', 0.2)}`,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" align="center" sx={{ fontWeight: 600 }}>
                          💡 Monto calculado automáticamente según selección
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid size={{xs:12, sm:6}}>
                      <TextField
                        label="Observaciones del Pago"
                        fullWidth
                        multiline
                        rows={2}
                        value={formData.observaciones_pago}
                        onChange={(e) => handleChange('observaciones_pago', e.target.value)}
                        placeholder="Ej: Pago completo en efectivo, entregado por el padre..."
                        sx={textFieldStyle}
                      />
                    </Grid>

                    <Grid size={{xs:12, sm:6}}>
                      <TextField
                        label="Observaciones Generales"
                        fullWidth
                        multiline
                        rows={2}
                        value={formData.observaciones}
                        onChange={(e) => handleChange('observaciones', e.target.value)}
                        placeholder="Cualquier nota adicional sobre la inscripción..."
                        sx={textFieldStyle}
                      />
                    </Grid>
                  </Grid>

                  {metodoPago === 'efectivo' ? (
                    <Alert 
                      severity="success" 
                      icon={<CheckCircle />} 
                      sx={{ 
                        mt: 3,
                        borderRadius: 2,
                        border: isDark ? `1px solid ${alpha('#10b981', 0.3)}` : `1px solid ${alpha('#10b981', 0.2)}`,
                      }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ✅ Pago en Efectivo Verificado Automáticamente
                      </Typography>
                      <Typography variant="caption">
                        Se generará un <strong>recibo interno</strong> automáticamente y el ingreso quedará registrado al confirmar.
                      </Typography>
                    </Alert>
                  ) : (
                    <Alert severity="info" icon={<QrCode2 />} sx={{ mt: 3, borderRadius: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        📱 QR SIP de Banco BISA (30 minutos)
                      </Typography>
                      <Typography variant="caption">
                        Al confirmar se generará un código QR en pantalla para que el padre/tutor lo escanee desde su banco.
                      </Typography>
                    </Alert>
                  )}
                </Paper>

                {/* Resumen Total */}
                <Paper
                  sx={{
                    p: 4,
                    borderRadius: 3,
                    background: isDark 
                      ? `linear-gradient(135deg, ${alpha('#facc15', 0.15)} 0%, ${alpha('#f59e0b', 0.15)} 100%)`
                      : `linear-gradient(135deg, ${alpha('#fef3c7', 1)} 0%, ${alpha('#fed7aa', 1)} 100%)`,
                    border: isDark 
                      ? `2px solid ${alpha('#facc15', 0.4)}` 
                      : `2px solid ${alpha('#f59e0b', 0.4)}`,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          fontWeight: 700,
                          color: isDark ? alpha('#facc15', 0.7) : alpha('#f59e0b', 0.8),
                          letterSpacing: 1,
                        }}
                      >
                        TOTAL A PAGAR
                      </Typography>
                      {cotizacion.ahorro > 0 && (
                        <Typography
                          variant="body2"
                          sx={{ textDecoration: 'line-through', color: 'text.secondary' }}
                        >
                          Precio regular: Bs. {cotizacion.precio_original.toFixed(2)}
                        </Typography>
                      )}
                      <Typography 
                        variant="h3" 
                        sx={{ 
                          fontWeight: 900,
                          background: isDark
                            ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                            : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                        }}
                      >
                        Bs. {cotizacion.monto_final.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {cursosSeleccionados.length} curso{cursosSeleccionados.length !== 1 ? 's' : ''} (Bs. {cotizacion.precio_unitario_efectivo.toFixed(2)} c/u)
                        {cotizacion.ahorro > 0
                          ? ` • Ahorro: Bs. ${cotizacion.ahorro.toFixed(2)} (${cotizacion.porcentaje_ahorro}% OFF)`
                          : ''}
                      </Typography>
                    </Box>
                    <Info sx={{ fontSize: 64, color: isDark ? alpha('#facc15', 0.3) : alpha('#f59e0b', 0.3) }} />
                  </Stack>
                </Paper>
              </Stack>
            </Box>
          )}

          {/* Vista QR SIP generado en ventanilla */}
          {qrGenerado && qrGenerado.qr && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              {estadoQR?.estado === 'PAGADO' ? (
                <Alert severity="success" sx={{ borderRadius: 3, p: 3, textAlign: 'center' }}>
                  <CheckCircle sx={{ fontSize: 64, color: '#10b981', mb: 1 }} />
                  <Typography variant="h5" sx={{ fontWeight: 800, color: '#10b981', mb: 1 }}>
                    ¡Pago QR Confirmado!
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Código de grupo: <strong>{qrGenerado.codigo_grupo}</strong> • Bs. {Number(qrGenerado.monto_pagado).toFixed(2)}
                  </Typography>
                </Alert>
              ) : (
                <Stack spacing={2.5} alignItems="center">
                  <Chip
                    icon={<QrCode2 />}
                    label={`QR SIP — Código ${qrGenerado.codigo_grupo}`}
                    color="warning"
                    sx={{ fontWeight: 700 }}
                  />
                  <Typography variant="h4" sx={{ fontWeight: 900, color: '#f59e0b' }}>
                    Bs. {Number(qrGenerado.monto_pagado).toFixed(2)}
                  </Typography>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: '#fff',
                      borderRadius: 3,
                      border: '4px solid #f59e0b',
                      maxWidth: 260,
                    }}
                  >
                    <img
                      src={`data:image/png;base64,${qrGenerado.qr.imagenQr}`}
                      alt="QR SIP"
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CircularProgress size={16} color="warning" />
                    <Typography variant="caption" color="text.secondary">
                      Esperando confirmación automática de Banco BISA (expira en 30 min)...
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1.5}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Download />}
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = `data:image/png;base64,${qrGenerado.qr!.imagenQr}`;
                        link.download = `qr-${qrGenerado.codigo_grupo}.png`;
                        link.click();
                      }}
                      sx={{ textTransform: 'none', borderRadius: 2 }}
                    >
                      Descargar QR
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={() => refetchQR()}
                      sx={{ textTransform: 'none', borderRadius: 2 }}
                    >
                      Verificar ahora
                    </Button>
                  </Stack>
                </Stack>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          p: 3,
          borderTop: isDark 
            ? `2px solid ${alpha('#facc15', 0.2)}`
            : `2px solid ${alpha('#f59e0b', 0.15)}`,
          background: isDark
            ? alpha('#facc15', 0.03)
            : alpha('#fef3c7', 0.3),
        }}
      >
        <Button
          onClick={onClose}
          sx={{ 
            textTransform: 'none', 
            fontWeight: 600,
            color: 'text.secondary',
            '&:hover': {
              backgroundColor: isDark ? alpha('#fff', 0.05) : alpha('#000', 0.05),
            },
          }}
        >
          {qrGenerado ? 'Cerrar' : 'Cancelar'}
        </Button>

        {!qrGenerado && activeStep > 0 && (
          <Button
            onClick={handleBack}
            startIcon={<ArrowBack />}
            sx={{ 
              textTransform: 'none', 
              fontWeight: 600,
              color: isDark ? '#facc15' : '#f59e0b',
              '&:hover': {
                backgroundColor: isDark ? alpha('#facc15', 0.1) : alpha('#f59e0b', 0.1),
              },
            }}
          >
            Atrás
          </Button>
        )}

        {!qrGenerado && (activeStep < steps.length - 1 ? (
          <Button
            variant="contained"
            onClick={handleNext}
            endIcon={<ArrowForward />}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              px: 4,
              py: 1.2,
              borderRadius: 3,
              background: isDark
                ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                : 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: isDark ? '#000' : '#fff',
              boxShadow: isDark
                ? `0 8px 16px ${alpha('#facc15', 0.3)}`
                : `0 8px 16px ${alpha('#f59e0b', 0.3)}`,
              '&:hover': {
                background: isDark
                  ? 'linear-gradient(135deg, #fef3c7 0%, #facc15 100%)'
                  : 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
                transform: 'translateY(-2px)',
                boxShadow: isDark
                  ? `0 12px 24px ${alpha('#facc15', 0.4)}`
                  : `0 12px 24px ${alpha('#f59e0b', 0.4)}`,
              },
              transition: 'all 0.3s',
            }}
          >
            Siguiente
          </Button>
        ) : (
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={isInscribiendo}
            startIcon={isInscribiendo ? <CircularProgress size={20} color="inherit" /> : <CheckCircle />}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              px: 4,
              py: 1.2,
              borderRadius: 3,
              background: isDark
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : 'linear-gradient(135deg, #059669 0%, #047857 100%)',
              boxShadow: isDark
                ? `0 8px 16px ${alpha('#10b981', 0.3)}`
                : `0 8px 16px ${alpha('#059669', 0.3)}`,
              '&:hover': {
                background: isDark
                  ? 'linear-gradient(135deg, #6ee7b7 0%, #10b981 100%)'
                  : 'linear-gradient(135deg, #047857 0%, #065f46 100%)',
                transform: 'translateY(-2px)',
                boxShadow: isDark
                  ? `0 12px 24px ${alpha('#10b981', 0.4)}`
                  : `0 12px 24px ${alpha('#059669', 0.4)}`,
              },
              '&:disabled': {
                background: isDark ? alpha('#10b981', 0.3) : alpha('#059669', 0.3),
              },
              transition: 'all 0.3s',
            }}
          >
            {isInscribiendo
              ? 'Procesando...'
              : metodoPago === 'qr'
              ? '📱 Generar QR SIP'
              : '✅ Confirmar Inscripción'}
          </Button>
        ))}
      </DialogActions>
    </Dialog>
  );
}