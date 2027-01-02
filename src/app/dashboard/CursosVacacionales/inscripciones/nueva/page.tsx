'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  TextField,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
  Paper,
  Alert,
  Chip,
  Stack,
  Divider,
  useTheme,
  useMediaQuery,
  alpha,
  Skeleton,
  CircularProgress,
  Fade,
  IconButton,
  Tooltip,
  InputAdornment,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,
  School,
  Person,
  QrCode2,
  CalendarMonth,
  AccessTime,
  LocalOffer,
  Phone,
  FamilyRestroom,
  Download,
  Refresh,
  Verified,
  MenuBook,
  Close,
  Badge,
  Search,
  Add,
  WarningAmber,
  ShoppingCart,
  Bolt,
  Payments,
  Print as PrintIcon,
  WhatsApp as WhatsAppIcon,
  PersonAdd,
  ReceiptLong,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCursosVacacionales,
  usePaquetesVacacionalesAdmin,
  usePeriodosVacacionales,
  usePeriodoActivo,
  useInscripcionesVacacionales,
  useEstadoQRVacacional,
  useCotizacionVacacional,
  useConfigPagoVacacional,
  useInscripcionPDF,
} from '@/hooks/useCursosVacacionales';
import { InscripcionGrupalResponse } from '@/types/cursoVacacionalTypes';
import {
  verificarCruceHorarioCursos,
  calcularCotizacionLocal,
} from '@/utils/cursoVacacionalHelpers';

// ─── Helpers de formato ───────────────────────────────────────────────────────
const DIA_ABREV: Record<string, string> = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  miércoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
  sábado: 'Sáb',
  domingo: 'Dom',
};

const formatDiasCortos = (dias?: string | null): string => {
  if (!dias) return '';
  return dias
    .split(',')
    .map((d) => {
      const clean = d.trim();
      const key = clean.toLowerCase();
      return (
        DIA_ABREV[key] ||
        (clean ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase() : '')
      );
    })
    .filter(Boolean)
    .join(' · ');
};

const formatHoraCorta = (hora?: string | null): string => {
  if (!hora) return '';
  const match = hora.trim().match(/^(\d{1,2}:\d{2})/);
  return match ? match[1] : hora.trim();
};

const formatPrecio = (valor: number | string): string => {
  const num = Number(valor);
  if (!Number.isFinite(num)) return String(valor);
  return num % 1 === 0 ? num.toFixed(0) : num.toFixed(2);
};

const normalizarTexto = (texto?: string | null): string =>
  (texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

// ─── Stepper horizontal compacto ──────────────────────────────────────────────
interface StepItem {
  label: string;
  icon: React.ElementType;
  color: string;
}

const STEPS: StepItem[] = [
  { label: 'Seleccionar Cursos', icon: MenuBook, color: '#0288d1' },
  { label: 'Estudiante y Tutor', icon: Person, color: '#10b981' },
  { label: 'Confirmar y Cobrar', icon: Payments, color: '#f59e0b' },
];

function AdminVacacionalStepper({
  activeStep,
  steps,
}: {
  activeStep: number;
  steps: StepItem[];
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Stepper
      activeStep={activeStep}
      alternativeLabel
      connector={
        <StepConnector
          sx={{
            top: isMobile ? 18 : 20,
            '& .MuiStepConnector-line': {
              borderTopWidth: 2,
              borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(1, 87, 155, 0.18)',
            },
            '&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line': {
              borderColor: '#10b981',
            },
          }}
        />
      }
    >
      {steps.map((step, index) => {
        const isActive = index === activeStep;
        const isCompleted = index < activeStep;
        const StepIcon = step.icon;

        return (
          <Step key={step.label}>
            <StepLabel
              sx={{
                '& .MuiStepLabel-label': {
                  mt: 0.75,
                  color: isCompleted
                    ? step.color
                    : isActive
                      ? isDark
                        ? '#ffffff'
                        : '#0f172a'
                      : theme.palette.text.secondary,
                  fontWeight: isActive || isCompleted ? 800 : 500,
                  fontSize: isMobile ? '0.7rem' : '0.8rem',
                },
              }}
              StepIconComponent={() => (
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: isMobile ? 36 : 40,
                    height: isMobile ? 36 : 40,
                    borderRadius: '50%',
                    background: isActive
                      ? `linear-gradient(135deg, ${step.color}, ${step.color}dd)`
                      : isCompleted
                        ? alpha(step.color, 0.16)
                        : isDark
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(255,255,255,0.9)',
                    color: isActive
                      ? '#fff'
                      : isCompleted
                        ? step.color
                        : theme.palette.text.secondary,
                    border: isActive
                      ? `2px solid ${step.color}`
                      : isCompleted
                        ? `2px solid ${alpha(step.color, 0.5)}`
                        : `1.5px solid ${isDark ? 'rgba(255,255,255,0.16)' : 'rgba(1, 87, 155, 0.2)'}`,
                    boxShadow: isActive ? `0 6px 18px ${alpha(step.color, 0.35)}` : 'none',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <StepIcon sx={{ fontSize: isMobile ? 18 : 20 }} />
                </Box>
              )}
            >
              {step.label}
            </StepLabel>
          </Step>
        );
      })}
    </Stepper>
  );
}

const INITIAL_FORM = {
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
  observaciones_pago: '',
  observaciones: '',
};

export default function NuevaInscripcionVacacionalAdminPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const router = useRouter();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();

  const { periodo: periodoPublicoActivo, isLoading: loadingPeriodoActivo } = usePeriodoActivo();
  const { periodos: periodosActivos, isLoading: loadingPeriodos } = usePeriodosVacacionales({
    activo: true,
    limit: 100,
  });
  const { configPago } = useConfigPagoVacacional();
  const sipActivo = configPago.sip_activo === true;

  const [activeStep, setActiveStep] = useState(0);
  const [periodoSeleccionadoId, setPeriodoSeleccionadoId] = useState<number | null>(null);
  const [cursosSeleccionados, setCursosSeleccionados] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [diasFiltro, setDiasFiltro] = useState<string>('todos');
  const [ciDebounced, setCiDebounced] = useState('');
  const [metodoPago, setMetodoPago] = useState<'efectivo' | 'qr'>('efectivo');
  const [inscripcionCreada, setInscripcionCreada] =
    useState<InscripcionGrupalResponse | null>(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  // Si SIP no está activo, forzar efectivo
  useEffect(() => {
    if (!sipActivo && metodoPago !== 'efectivo') {
      setMetodoPago('efectivo');
    }
  }, [sipActivo, metodoPago]);

  const { inscribirAsync, isInscribiendo } = useInscripcionesVacacionales();
  const {
    descargarPDF,
    previsualizarPDF,
    enviarReciboWhatsApp,
    isDownloading,
    isSendingWhatsApp,
  } = useInscripcionPDF();

  const { estadoQR, refetch: refetchEstadoQR } = useEstadoQRVacacional(
    inscripcionCreada?.codigo_grupo || null,
    !!inscripcionCreada && inscripcionCreada.metodo_pago === 'qr'
  );

  // Debounce del CI para consultar cursos previos pagados del estudiante
  useEffect(() => {
    const t = setTimeout(() => {
      setCiDebounced(formData.ci.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [formData.ci]);

  const { cotizacion: cotizacionServidor, isLoading: loadingCotizacion } =
    useCotizacionVacacional({
      cursos: cursosSeleccionados,
      periodo_vacacional_id: periodoEfectivoId,
      ci: ciDebounced,
      esPublico: false,
      enabled: !!periodoEfectivoId,
    });

  const cursosSeleccionadosData = useMemo(
    () => cursos.filter((c) => cursosSeleccionados.includes(c.id)),
    [cursos, cursosSeleccionados]
  );

  const cursosRestantes = useMemo(
    () => cursos.filter((c) => !cursosSeleccionados.includes(c.id)),
    [cursos, cursosSeleccionados]
  );

  const opcionesDias = useMemo(() => {
    const set = new Set<string>();
    cursosRestantes.forEach((c) => {
      const label = formatDiasCortos(c.dias_semana);
      if (label) set.add(label);
    });
    return Array.from(set);
  }, [cursosRestantes]);

  const cursosRestantesFiltrados = useMemo(() => {
    const q = normalizarTexto(searchQuery);
    return cursosRestantes.filter((curso) => {
      if (diasFiltro !== 'todos' && formatDiasCortos(curso.dias_semana) !== diasFiltro) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizarTexto(
        `${curso.nombre} ${curso.descripcion || ''} ${curso.dias_semana || ''} ${formatDiasCortos(
          curso.dias_semana
        )} ${formatHoraCorta(curso.hora_inicio)} ${formatHoraCorta(curso.hora_fin)}`
      );
      return haystack.includes(q);
    });
  }, [cursosRestantes, searchQuery, diasFiltro]);

  const paquetesPeriodo = useMemo(
    () =>
      paquetes.filter(
        (p) =>
          p.activo !== false &&
          (!periodoEfectivoId || p.periodo_vacacional_id === periodoEfectivoId)
      ),
    [paquetes, periodoEfectivoId]
  );

  const cursosPrevios = cotizacionServidor?.cursos_previos ?? 0;

  const cotizacion = calcularCotizacionLocal({
    cursosSeleccionados: cursosSeleccionadosData,
    reglas: paquetesPeriodo,
    cursosPrevios,
  });

  const handleChange = (field: keyof typeof INITIAL_FORM, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleCambiarPeriodo = (nuevoPeriodoId: number) => {
    setPeriodoSeleccionadoId(nuevoPeriodoId);
    setCursosSeleccionados([]);
    setSearchQuery('');
    setDiasFiltro('todos');
  };

  const handleCursoToggle = (cursoId: number) => {
    if (cursosSeleccionados.includes(cursoId)) {
      setCursosSeleccionados((prev) => prev.filter((id) => id !== cursoId));
      return;
    }

    const cursoNuevo = cursos.find((c) => c.id === cursoId);
    if (cursoNuevo) {
      const conflicto = cursosSeleccionadosData
        .map((c) => ({ curso: c, cruce: verificarCruceHorarioCursos(cursoNuevo, c) }))
        .find((item) => item.cruce !== null);

      if (conflicto && conflicto.cruce) {
        enqueueSnackbar(
          `El horario de "${cursoNuevo.nombre}" se cruza con "${
            conflicto.curso.nombre
          }" (${conflicto.cruce.diasComunes.join(', ')})`,
          { variant: 'warning' }
        );
        return;
      }
    }

    setCursosSeleccionados((prev) => [...prev, cursoId]);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 0) {
      if (cursosSeleccionados.length === 0) {
        enqueueSnackbar('Debes seleccionar al menos un curso para continuar', {
          variant: 'warning',
        });
        return false;
      }
    }

    if (step === 1) {
      if (!formData.nombres.trim()) newErrors.nombres = 'Campo requerido';
      if (!formData.apellido_paterno.trim())
        newErrors.apellido_paterno = 'Campo requerido';
      if (!formData.fecha_nacimiento)
        newErrors.fecha_nacimiento = 'Campo requerido';
      if (!formData.nombre_tutor.trim()) newErrors.nombre_tutor = 'Campo requerido';
      if (!formData.telefono_tutor.trim())
        newErrors.telefono_tutor = 'Campo requerido';
      else if (formData.telefono_tutor.trim().length < 7)
        newErrors.telefono_tutor = 'Mínimo 7 dígitos';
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

  const invalidarQueriesDashboard = () => {
    queryClient.invalidateQueries({ queryKey: ['inscripciones-vacacionales'] });
    queryClient.invalidateQueries({ queryKey: ['cursos-vacacionales'] });
    queryClient.invalidateQueries({ queryKey: ['estadisticas-periodo'] });
    queryClient.invalidateQueries({ queryKey: ['inscripciones-recientes'] });
    queryClient.invalidateQueries({ queryKey: ['inscripciones-pendientes-panel'] });
    queryClient.invalidateQueries({ queryKey: ['cursos-populares'] });
    queryClient.invalidateQueries({ queryKey: ['cursos-ocupacion-panel'] });
  };

  const handleSubmit = async () => {
    if (!validateStep(0) || !validateStep(1)) return;

    try {
      const resp = await inscribirAsync({
        cursos: cursosSeleccionados,
        nombres: formData.nombres.trim(),
        apellido_paterno: formData.apellido_paterno.trim(),
        apellido_materno: formData.apellido_materno.trim() || undefined,
        fecha_nacimiento: formData.fecha_nacimiento,
        ci: formData.ci.trim() || undefined,
        genero: formData.genero as 'masculino' | 'femenino' | 'otro',
        telefono: formData.telefono.trim() || undefined,
        email: formData.email.trim() || undefined,
        nombre_tutor: formData.nombre_tutor.trim(),
        ci_tutor: formData.ci_tutor.trim() || undefined,
        telefono_tutor: formData.telefono_tutor.trim(),
        parentesco_tutor: formData.parentesco_tutor || undefined,
        monto_pagado: Number(cotizacion.monto_final) || 0,
        metodo_pago: metodoPago,
        observaciones: formData.observaciones.trim() || undefined,
        observaciones_pago: formData.observaciones_pago.trim() || undefined,
      });

      invalidarQueriesDashboard();
      setInscripcionCreada(resp);
    } catch (error) {
      console.error('Error al registrar inscripción:', error);
    }
  };

  const handleRegistrarOtra = () => {
    setInscripcionCreada(null);
    setActiveStep(0);
    setCursosSeleccionados([]);
    setSearchQuery('');
    setDiasFiltro('todos');
    setCiDebounced('');
    setMetodoPago('efectivo');
    setFormData(INITIAL_FORM);
    setErrors({});
  };

  const handleDescargarQR = () => {
    if (!inscripcionCreada?.qr?.imagenQr) return;
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${inscripcionCreada.qr.imagenQr}`;
    link.download = `qr-vacacional-${inscripcionCreada.codigo_grupo}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const priceColor = isDark ? '#facc15' : '#01579b';

  const paperStyle = {
    borderRadius: '20px',
    bgcolor: isDark ? 'rgba(15, 23, 42, 0.78)' : '#ffffff',
    border: `1px solid ${isDark ? 'rgba(255,255,255,0.09)' : 'rgba(1, 87, 155, 0.12)'}`,
    boxShadow: isDark
      ? '0 14px 36px rgba(0, 0, 0, 0.35)'
      : '0 12px 32px -12px rgba(1, 87, 155, 0.12)',
  };

  const textFieldStyle = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      transition: 'all 0.2s ease',
      '&:hover .MuiOutlinedInput-notchedOutline': {
        borderColor: isDark ? '#facc15' : '#0288d1',
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderWidth: '1.5px',
        borderColor: isDark ? '#facc15' : '#01579b',
      },
    },
  };

  const buttonStyle = {
    borderRadius: '12px',
    textTransform: 'none' as const,
    fontWeight: 800,
    px: 3,
    py: 1.2,
    transition: 'all 0.2s ease',
  };

  // Loading inicial
  if (loadingPeriodoActivo || loadingPeriodos || loadingPaquetes) {
    return (
      <Box sx={{ width: '100%' }}>
        <Skeleton variant="rectangular" height={116} sx={{ borderRadius: '20px', mb: 3 }} />
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Skeleton variant="rectangular" height={520} sx={{ borderRadius: '20px' }} />
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Skeleton variant="rectangular" height={380} sx={{ borderRadius: '20px' }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  // Sin periodo activo
  if (!periodoActual && periodosActivos.length === 0) {
    return (
      <Paper elevation={0} sx={{ ...paperStyle, p: 6, textAlign: 'center', maxWidth: 640, mx: 'auto', mt: 4 }}>
        <CalendarMonth sx={{ fontSize: 72, color: 'warning.main', mb: 2 }} />
        <Typography variant="h5" fontWeight={800} mb={1}>
          No hay periodo vacacional activo
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Crea o activa un periodo vacacional antes de registrar inscripciones.
        </Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBack />}
          onClick={() => router.push('/dashboard/CursosVacacionales/periodos')}
          sx={{
            ...buttonStyle,
            background: isDark
              ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
              : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
            color: isDark ? '#000' : '#fff',
          }}
        >
          Ir a Periodos
        </Button>
      </Paper>
    );
  }

  // ─── Pantalla de éxito: EFECTIVO ────────────────────────────────────────────
  if (inscripcionCreada && inscripcionCreada.metodo_pago === 'efectivo') {
    const idPrincipal = inscripcionCreada.inscripciones[0]?.id;

    return (
      <Box sx={{ width: '100%', maxWidth: 820, mx: 'auto', py: 2 }}>
        <Fade in timeout={400}>
          <Paper
            elevation={0}
            sx={{
              ...paperStyle,
              p: { xs: 3.5, md: 5 },
              textAlign: 'center',
              border: '2px solid #10b981',
            }}
          >
            <Verified sx={{ fontSize: 80, color: '#10b981', mb: 1.5 }} />
            <Typography variant="h4" fontWeight={900} color="#10b981" mb={1}>
              ¡Inscripción registrada y cobrada!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 560, mx: 'auto', mb: 3 }}>
              El pago en efectivo quedó <strong>verificado automáticamente</strong>, se centralizó en
              ingresos y se envió el recibo PDF por WhatsApp al tutor{' '}
              <strong>{formData.telefono_tutor}</strong>.
            </Typography>

            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 4 }}
            >
              <Chip
                label={`Código: ${inscripcionCreada.codigo_grupo}`}
                color="primary"
                sx={{ fontWeight: 700 }}
              />
              {inscripcionCreada.recibo_interno && (
                <Chip
                  icon={<ReceiptLong />}
                  label={`Recibo: ${inscripcionCreada.recibo_interno}`}
                  color="success"
                  sx={{ fontWeight: 700 }}
                />
              )}
              <Chip
                label={`Total: Bs. ${formatPrecio(inscripcionCreada.monto_pagado)}`}
                variant="outlined"
                color="success"
                sx={{ fontWeight: 800 }}
              />
              <Chip
                label={`${inscripcionCreada.total_cursos} ${
                  inscripcionCreada.total_cursos === 1 ? 'curso' : 'cursos'
                }`}
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
            </Stack>

            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mb: 3 }}
            >
              {idPrincipal && (
                <>
                  <Button
                    variant="contained"
                    startIcon={<PrintIcon />}
                    onClick={() => previsualizarPDF(idPrincipal)}
                    sx={{
                      ...buttonStyle,
                      bgcolor: '#01579b',
                      color: '#fff',
                      '&:hover': { bgcolor: '#0277bd' },
                    }}
                  >
                    Ver / Imprimir Recibo PDF
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Download />}
                    disabled={isDownloading}
                    onClick={() => descargarPDF(idPrincipal)}
                    sx={buttonStyle}
                  >
                    {isDownloading ? 'Descargando...' : 'Descargar PDF'}
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<WhatsAppIcon />}
                    disabled={isSendingWhatsApp}
                    onClick={() => enviarReciboWhatsApp(idPrincipal)}
                    sx={{
                      ...buttonStyle,
                      bgcolor: '#25D366',
                      color: '#fff',
                      '&:hover': { bgcolor: '#1da851' },
                    }}
                  >
                    {isSendingWhatsApp ? 'Enviando...' : 'Reenviar por WhatsApp'}
                  </Button>
                </>
              )}
            </Stack>

            <Divider sx={{ my: 3 }} />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center">
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={handleRegistrarOtra}
                sx={{
                  ...buttonStyle,
                  bgcolor: '#facc15',
                  color: '#111827',
                  '&:hover': { bgcolor: '#f59e0b' },
                }}
              >
                Registrar Otra Inscripción
              </Button>
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={() => router.push('/dashboard/CursosVacacionales/inscripciones')}
                sx={buttonStyle}
              >
                Volver a Inscripciones
              </Button>
            </Stack>
          </Paper>
        </Fade>
      </Box>
    );
  }

  // ─── Pantalla de espera: QR SIP (si se reactiva en .env) ────────────────────
  if (inscripcionCreada && inscripcionCreada.metodo_pago === 'qr' && inscripcionCreada.qr) {
    const pagado = estadoQR?.estado === 'PAGADO';
    const idPrincipal =
      estadoQR?.inscripcion_id_principal || inscripcionCreada.inscripciones[0]?.id;

    return (
      <Box sx={{ width: '100%', maxWidth: 760, mx: 'auto', py: 2 }}>
        <Paper
          elevation={0}
          sx={{
            ...paperStyle,
            p: { xs: 3, md: 5 },
            textAlign: 'center',
            border: pagado ? '2px solid #10b981' : `2px solid ${alpha('#0288d1', 0.35)}`,
          }}
        >
          <Stack spacing={2.5} alignItems="center">
            {pagado ? (
              <>
                <Verified sx={{ fontSize: 72, color: '#10b981' }} />
                <Typography variant="h4" fontWeight={900} color="#10b981">
                  ¡Pago QR confirmado!
                </Typography>
              </>
            ) : (
              <>
                <Chip icon={<QrCode2 />} label="QR SIP — Banco BISA" color="warning" sx={{ fontWeight: 700 }} />
                <Typography variant="h4" fontWeight={900}>
                  Escanea el QR para cobrar
                </Typography>
                <Typography variant="h3" fontWeight={900} color={priceColor}>
                  Bs. {formatPrecio(inscripcionCreada.monto_pagado)}
                </Typography>
                <Box
                  sx={{
                    p: 2,
                    bgcolor: '#fff',
                    borderRadius: '18px',
                    border: '3px solid #facc15',
                    maxWidth: 280,
                    width: '100%',
                  }}
                >
                  <img
                    src={`data:image/png;base64,${inscripcionCreada.qr.imagenQr}`}
                    alt="QR SIP Banco BISA"
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  />
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={16} color="warning" />
                  <Typography variant="body2" color="text.secondary">
                    Esperando confirmación del banco...
                  </Typography>
                </Stack>
              </>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" justifyContent="center">
              {!pagado && (
                <>
                  <Button variant="contained" startIcon={<Download />} onClick={handleDescargarQR} sx={{ ...buttonStyle, bgcolor: '#facc15', color: '#111827' }}>
                    Descargar QR
                  </Button>
                  <Button variant="outlined" startIcon={<Refresh />} onClick={() => refetchEstadoQR()} sx={buttonStyle}>
                    Verificar estado
                  </Button>
                </>
              )}
              {pagado && idPrincipal && (
                <Button variant="contained" startIcon={<PrintIcon />} onClick={() => previsualizarPDF(idPrincipal)} sx={{ ...buttonStyle, bgcolor: '#10b981', color: '#fff' }}>
                  Ver / Imprimir Recibo PDF
                </Button>
              )}
              <Button variant="outlined" onClick={handleRegistrarOtra} sx={buttonStyle}>
                Nueva Inscripción
              </Button>
              <Button variant="text" onClick={() => router.push('/dashboard/CursosVacacionales/inscripciones')} sx={buttonStyle}>
                Volver a Inscripciones
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    );
  }

  // ─── Flujo principal (2 columnas estilo público) ────────────────────────────
  return (
    <Box sx={{ width: '100%', pb: 4 }}>
      {/* Header compacto con título, selector de periodo y stepper */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: '20px',
          background: isDark
            ? 'linear-gradient(135deg, rgba(2, 12, 27, 0.9) 0%, rgba(7, 27, 51, 0.9) 100%)'
            : 'linear-gradient(135deg, #edf6ff 0%, #e0f2fe 55%, #f8fafc 100%)',
          border: `1px solid ${
            isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(1, 87, 155, 0.14)'
          }`,
        }}
      >
        <Grid container spacing={{ xs: 2.5, lg: 3 }} alignItems="center">
          <Grid size={{ xs: 12, lg: 6 }}>
            <Button
              variant="text"
              size="small"
              startIcon={<ArrowBack />}
              onClick={() => router.push('/dashboard/CursosVacacionales/inscripciones')}
              sx={{
                fontWeight: 700,
                textTransform: 'none',
                color: isDark ? '#facc15' : '#01579b',
                px: 1,
                ml: -1,
                mb: 0.5,
              }}
            >
              Volver a Inscripciones
            </Button>

            <Typography
              variant="h4"
              fontWeight={900}
              sx={{
                color: isDark ? '#ffffff' : '#01579b',
                fontSize: { xs: '1.4rem', md: '1.75rem' },
                letterSpacing: '-0.02em',
                lineHeight: 1.15,
                mb: 0.75,
              }}
            >
              Nueva Inscripción Vacacional
            </Typography>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              {periodosActivos.length > 1 ? (
                <TextField
                  select
                  size="small"
                  label="Periodo"
                  value={periodoEfectivoId || ''}
                  onChange={(e) => handleCambiarPeriodo(Number(e.target.value))}
                  sx={{
                    minWidth: 240,
                    ...textFieldStyle,
                    '& .MuiOutlinedInput-root': {
                      ...textFieldStyle['& .MuiOutlinedInput-root'],
                      bgcolor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
                    },
                  }}
                >
                  {periodosActivos.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.nombre}
                    </MenuItem>
                  ))}
                </TextField>
              ) : (
                periodoActual && (
                  <Chip
                    size="small"
                    icon={<CalendarMonth sx={{ fontSize: 15 }} />}
                    label={periodoActual.nombre}
                    sx={{
                      fontWeight: 700,
                      bgcolor: isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(1, 87, 155, 0.1)',
                      color: isDark ? '#7dd3fc' : '#01579b',
                    }}
                  />
                )
              )}

              <Chip
                size="small"
                icon={<Payments sx={{ fontSize: 15 }} />}
                label="Registro en caja · Efectivo por defecto"
                sx={{
                  fontWeight: 700,
                  bgcolor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ecfdf5',
                  color: isDark ? '#6ee7b7' : '#047857',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                }}
              />
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <AdminVacacionalStepper activeStep={activeStep} steps={STEPS} />
          </Grid>
        </Grid>
      </Paper>

      {/* Grid principal 2 columnas */}
      <Grid container spacing={3} alignItems="flex-start">
        {/* Columna izquierda: formulario / catálogo */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Paper elevation={0} sx={{ ...paperStyle, p: { xs: 2.5, md: 3.5 } }}>
            <Fade in key={activeStep} timeout={280}>
              <Box>
                {/* ══ PASO 0: SELECCIONAR CURSOS ══ */}
                {activeStep === 0 && (
                  <Box>
                    {/* Cursos elegidos (siempre arriba) */}
                    {cursosSeleccionadosData.length > 0 ? (
                      <Box
                        sx={{
                          p: { xs: 2, sm: 2.5 },
                          mb: 3,
                          borderRadius: '18px',
                          border: '1.5px solid #10b981',
                          bgcolor: isDark
                            ? 'rgba(16, 185, 129, 0.07)'
                            : 'rgba(16, 185, 129, 0.04)',
                        }}
                      >
                        <Stack
                          direction={{ xs: 'column', sm: 'row' }}
                          alignItems={{ xs: 'flex-start', sm: 'center' }}
                          justifyContent="space-between"
                          spacing={1.5}
                          sx={{ mb: 2 }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <CheckCircle sx={{ color: '#10b981', fontSize: 22 }} />
                            <Typography variant="subtitle1" fontWeight={800}>
                              Cursos elegidos ({cursosSeleccionadosData.length})
                            </Typography>
                            {cursosPrevios > 0 && (
                              <Chip
                                label={`${cotizacion.total_acumulado} acumulados`}
                                size="small"
                                color="info"
                                variant="outlined"
                                sx={{ fontWeight: 700, height: 22 }}
                              />
                            )}
                          </Stack>

                          <Button
                            variant="contained"
                            size="small"
                            endIcon={<ArrowForward />}
                            onClick={handleNext}
                            sx={{
                              borderRadius: '10px',
                              textTransform: 'none',
                              fontWeight: 800,
                              px: 2.2,
                              py: 0.75,
                              bgcolor: '#01579b',
                              color: '#fff',
                              boxShadow: 'none',
                              '&:hover': { bgcolor: '#0277bd' },
                            }}
                          >
                            Continuar
                          </Button>
                        </Stack>

                        <Stack spacing={1.25}>
                          {cursosSeleccionadosData.map((curso) => {
                            const usaTarifaVolumen =
                              cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde';
                            return (
                              <Box
                                key={curso.id}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: { xs: 1.5, sm: 2 },
                                  p: { xs: 1.25, sm: 1.5 },
                                  borderRadius: '14px',
                                  bgcolor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
                                  border: `1px solid ${
                                    isDark
                                      ? 'rgba(16, 185, 129, 0.28)'
                                      : 'rgba(16, 185, 129, 0.22)'
                                  }`,
                                  flexWrap: { xs: 'wrap', sm: 'nowrap' },
                                }}
                              >
                                <Box
                                  sx={{
                                    width: { xs: 88, sm: 120 },
                                    flexShrink: 0,
                                    aspectRatio: '16 / 9',
                                    borderRadius: '10px',
                                    overflow: 'hidden',
                                    bgcolor: isDark ? '#0b1426' : '#f1f5f9',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                  }}
                                >
                                  {curso.foto_url ? (
                                    <Box
                                      component="img"
                                      src={curso.foto_url}
                                      alt={curso.nombre}
                                      sx={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'contain',
                                        display: 'block',
                                      }}
                                    />
                                  ) : (
                                    <School sx={{ fontSize: 30, color: '#0288d1', opacity: 0.6 }} />
                                  )}
                                </Box>

                                <Box sx={{ flex: 1, minWidth: 140 }}>
                                  <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25, mb: 0.6 }}>
                                    {curso.nombre}
                                  </Typography>
                                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                    {curso.dias_semana && (
                                      <Box
                                        sx={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.45,
                                          px: 1,
                                          py: 0.25,
                                          borderRadius: '7px',
                                          bgcolor: isDark
                                            ? 'rgba(56, 189, 248, 0.12)'
                                            : 'rgba(1, 87, 155, 0.07)',
                                          color: isDark ? '#7dd3fc' : '#01579b',
                                          fontSize: '0.72rem',
                                          fontWeight: 700,
                                        }}
                                      >
                                        <CalendarMonth sx={{ fontSize: 13 }} />
                                        {formatDiasCortos(curso.dias_semana)}
                                      </Box>
                                    )}
                                    {curso.hora_inicio && (
                                      <Box
                                        sx={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.45,
                                          px: 1,
                                          py: 0.25,
                                          borderRadius: '7px',
                                          bgcolor: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                                          color: isDark ? '#cbd5e1' : '#475569',
                                          fontSize: '0.72rem',
                                          fontWeight: 700,
                                        }}
                                      >
                                        <AccessTime sx={{ fontSize: 13 }} />
                                        {`${formatHoraCorta(curso.hora_inicio)}${
                                          curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ''
                                        }`}
                                      </Box>
                                    )}
                                  </Stack>
                                </Box>

                                <Stack
                                  direction={{ xs: 'row', sm: 'column' }}
                                  alignItems={{ xs: 'center', sm: 'flex-end' }}
                                  justifyContent="space-between"
                                  spacing={0.5}
                                  sx={{ width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}
                                >
                                  {usaTarifaVolumen ? (
                                    <Stack direction="row" spacing={0.8} alignItems="baseline">
                                      <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                                        Bs. {formatPrecio(curso.costo)}
                                      </Typography>
                                      <Typography variant="subtitle1" fontWeight={900} color="#10b981">
                                        Bs. {formatPrecio(cotizacion.regla_aplicada!.precio)}
                                      </Typography>
                                    </Stack>
                                  ) : (
                                    <Typography variant="subtitle1" fontWeight={900} color={priceColor}>
                                      Bs. {formatPrecio(curso.costo)}
                                    </Typography>
                                  )}

                                  <Button
                                    size="small"
                                    color="error"
                                    startIcon={<Close sx={{ fontSize: '15px !important' }} />}
                                    onClick={() => handleCursoToggle(curso.id)}
                                    sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.75rem', px: 1, py: 0.25, minWidth: 'auto' }}
                                  >
                                    Quitar
                                  </Button>
                                </Stack>
                              </Box>
                            );
                          })}
                        </Stack>
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          p: 2.5,
                          mb: 3,
                          borderRadius: '16px',
                          border: `1.5px dashed ${
                            isDark ? 'rgba(56, 189, 248, 0.32)' : 'rgba(1, 87, 155, 0.25)'
                          }`,
                          bgcolor: isDark ? 'rgba(2, 136, 209, 0.06)' : 'rgba(1, 87, 155, 0.03)',
                          textAlign: 'center',
                        }}
                      >
                        <Typography variant="body2" fontWeight={600} color="text.secondary">
                          Selecciona uno o más cursos del catálogo inferior para iniciar la inscripción.
                        </Typography>
                      </Box>
                    )}

                    {/* Tarjeta CI para acumular cursos previos */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: { xs: 2, sm: 2.25 },
                        mb: 3,
                        borderRadius: '16px',
                        bgcolor: isDark ? 'rgba(2, 136, 209, 0.08)' : 'rgba(240, 249, 255, 0.9)',
                        border: `1px solid ${
                          isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(2, 136, 209, 0.2)'
                        }`,
                        borderLeft: '4px solid #0288d1',
                      }}
                    >
                      <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        alignItems={{ xs: 'stretch', md: 'center' }}
                        justifyContent="space-between"
                        spacing={2}
                      >
                        <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ flex: 1 }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: '12px',
                              flexShrink: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: isDark
                                ? 'rgba(56, 189, 248, 0.16)'
                                : 'rgba(2, 136, 209, 0.12)',
                              color: isDark ? '#38bdf8' : '#01579b',
                            }}
                          >
                            <Badge sx={{ fontSize: 20 }} />
                          </Box>
                          <Box>
                            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" sx={{ mb: 0.3 }}>
                              <Typography variant="body2" fontWeight={800}>
                                ¿El estudiante ya pagó cursos en este periodo?
                              </Typography>
                              <Chip label="Opcional" size="small" sx={{ height: 20, fontSize: '0.66rem', fontWeight: 700 }} />
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              Ingresa su CI para acumular sus cursos previos y aplicar descuento por volumen.
                            </Typography>
                          </Box>
                        </Stack>

                        <TextField
                          size="small"
                          fullWidth
                          value={formData.ci}
                          onChange={(e) => handleChange('ci', e.target.value)}
                          placeholder="Ej: 12345678 (CI)"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Search sx={{ fontSize: 18, color: isDark ? '#38bdf8' : '#0288d1' }} />
                              </InputAdornment>
                            ),
                            endAdornment:
                              loadingCotizacion && ciDebounced.length >= 5 ? (
                                <InputAdornment position="end">
                                  <CircularProgress size={16} />
                                </InputAdornment>
                              ) : formData.ci ? (
                                <InputAdornment position="end">
                                  <IconButton size="small" onClick={() => handleChange('ci', '')}>
                                    <Close sx={{ fontSize: 16 }} />
                                  </IconButton>
                                </InputAdornment>
                              ) : null,
                          }}
                          sx={{
                            width: { xs: '100%', md: 260 },
                            flexShrink: 0,
                            ...textFieldStyle,
                            '& .MuiOutlinedInput-root': {
                              ...textFieldStyle['& .MuiOutlinedInput-root'],
                              bgcolor: isDark ? 'rgba(15, 23, 42, 0.75)' : '#ffffff',
                            },
                          }}
                        />
                      </Stack>

                      {cursosPrevios > 0 ? (
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          sx={{
                            mt: 1.5,
                            px: 1.5,
                            py: 0.9,
                            borderRadius: '10px',
                            bgcolor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ecfdf5',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                          }}
                        >
                          <CheckCircle sx={{ fontSize: 18, color: '#10b981' }} />
                          <Typography variant="caption" fontWeight={700} color={isDark ? '#6ee7b7' : '#047857'}>
                            ¡Detectamos {cursosPrevios} curso(s) pagado(s) previamente! Ya se suman a la tarifa por volumen.
                          </Typography>
                        </Stack>
                      ) : null}
                    </Paper>

                    {/* Catálogo de cursos restantes */}
                    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5} sx={{ mb: 2 }}>
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <Typography variant="h6" fontWeight={800}>
                          {cursosSeleccionados.length > 0 ? 'Agregar más cursos' : 'Catálogo de cursos'}
                        </Typography>
                        <Chip
                          label={`${cursosRestantesFiltrados.length}`}
                          size="small"
                          sx={{
                            fontWeight: 800,
                            height: 22,
                            bgcolor: alpha('#0288d1', 0.12),
                            color: isDark ? '#38bdf8' : '#01579b',
                          }}
                        />
                      </Stack>
                    </Stack>

                    {/* Buscador + chips de días */}
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', md: 'row' },
                        alignItems: { xs: 'stretch', md: 'center' },
                        justifyContent: 'space-between',
                        gap: 1.5,
                        mb: 2.5,
                      }}
                    >
                      <TextField
                        size="small"
                        fullWidth
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar taller, materia o nivel..."
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search sx={{ fontSize: 18, color: isDark ? '#94a3b8' : '#64748b' }} />
                            </InputAdornment>
                          ),
                          endAdornment: searchQuery ? (
                            <InputAdornment position="end">
                              <IconButton size="small" onClick={() => setSearchQuery('')}>
                                <Close sx={{ fontSize: 16 }} />
                              </IconButton>
                            </InputAdornment>
                          ) : null,
                        }}
                        sx={{ maxWidth: { md: 360 }, ...textFieldStyle }}
                      />

                      {opcionesDias.length > 1 && (
                        <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                          <Chip
                            label="Todos"
                            size="small"
                            onClick={() => setDiasFiltro('todos')}
                            sx={{
                              fontWeight: 700,
                              borderRadius: '8px',
                              cursor: 'pointer',
                              bgcolor:
                                diasFiltro === 'todos'
                                  ? isDark
                                    ? '#facc15'
                                    : '#01579b'
                                  : isDark
                                    ? 'rgba(255,255,255,0.06)'
                                    : 'rgba(1, 87, 155, 0.08)',
                              color:
                                diasFiltro === 'todos'
                                  ? isDark
                                    ? '#111827'
                                    : '#ffffff'
                                  : isDark
                                    ? '#cbd5e1'
                                    : '#01579b',
                            }}
                          />
                          {opcionesDias.map((dia) => {
                            const activo = diasFiltro === dia;
                            return (
                              <Chip
                                key={dia}
                                label={dia}
                                size="small"
                                onClick={() => setDiasFiltro(activo ? 'todos' : dia)}
                                sx={{
                                  fontWeight: 700,
                                  borderRadius: '8px',
                                  cursor: 'pointer',
                                  bgcolor: activo
                                    ? isDark
                                      ? '#facc15'
                                      : '#01579b'
                                    : isDark
                                      ? 'rgba(255,255,255,0.06)'
                                      : 'rgba(1, 87, 155, 0.08)',
                                  color: activo
                                    ? isDark
                                      ? '#111827'
                                      : '#ffffff'
                                    : isDark
                                      ? '#cbd5e1'
                                      : '#01579b',
                                }}
                              />
                            );
                          })}
                        </Stack>
                      )}
                    </Box>

                    {loadingCursos ? (
                      <Grid container spacing={2}>
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                          <Grid size={{ xs: 12, sm: 6, xl: 4 }} key={i}>
                            <Skeleton variant="rectangular" height={250} sx={{ borderRadius: '16px' }} />
                          </Grid>
                        ))}
                      </Grid>
                    ) : cursosRestantesFiltrados.length === 0 ? (
                      <Paper
                        elevation={0}
                        sx={{
                          p: 4,
                          textAlign: 'center',
                          borderRadius: '16px',
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(1,87,155,0.12)'}`,
                        }}
                      >
                        <Typography variant="subtitle2" fontWeight={800} mb={0.5}>
                          No encontramos cursos para tu búsqueda
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                          Prueba con otro término o limpia los filtros.
                        </Typography>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setSearchQuery('');
                            setDiasFiltro('todos');
                          }}
                          sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '50px' }}
                        >
                          Limpiar filtros
                        </Button>
                      </Paper>
                    ) : (
                      <Grid container spacing={2}>
                        {cursosRestantesFiltrados.map((curso) => {
                          const conflicto = cursosSeleccionadosData.find(
                            (sel) => verificarCruceHorarioCursos(curso, sel) !== null
                          );

                          return (
                            <Grid size={{ xs: 12, sm: 6, xl: 4 }} key={curso.id}>
                              <Card
                                elevation={0}
                                onClick={() => handleCursoToggle(curso.id)}
                                sx={{
                                  height: '100%',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  position: 'relative',
                                  cursor: conflicto ? 'not-allowed' : 'pointer',
                                  opacity: conflicto ? 0.62 : 1,
                                  borderRadius: '18px',
                                  overflow: 'hidden',
                                  border: `1px solid ${
                                    conflicto
                                      ? alpha('#f59e0b', 0.5)
                                      : isDark
                                        ? 'rgba(255,255,255,0.08)'
                                        : 'rgba(15,23,42,0.08)'
                                  }`,
                                  bgcolor: isDark ? 'rgba(255,255,255,0.025)' : '#ffffff',
                                  transition: 'all 0.2s ease',
                                  '&:hover': conflicto
                                    ? {}
                                    : {
                                        transform: 'translateY(-4px)',
                                        borderColor: isDark ? '#facc15' : '#01579b',
                                        boxShadow: isDark
                                          ? '0 14px 28px -12px rgba(250, 204, 21, 0.2)'
                                          : '0 14px 28px -12px rgba(1, 87, 155, 0.16)',
                                        '& .add-admin-curso-btn': {
                                          bgcolor: '#facc15',
                                          color: '#111827',
                                          borderColor: '#facc15',
                                        },
                                      },
                                }}
                              >
                                <Box
                                  sx={{
                                    position: 'relative',
                                    width: '100%',
                                    aspectRatio: '16 / 9',
                                    overflow: 'hidden',
                                    bgcolor: isDark ? '#0b1426' : '#f1f5f9',
                                  }}
                                >
                                  {curso.foto_url ? (
                                    <>
                                      <Box
                                        component="img"
                                        src={curso.foto_url}
                                        alt=""
                                        aria-hidden="true"
                                        sx={{
                                          position: 'absolute',
                                          inset: 0,
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                          transform: 'scale(1.16)',
                                          filter: isDark
                                            ? 'blur(14px) brightness(0.45)'
                                            : 'blur(14px) brightness(0.92)',
                                          opacity: isDark ? 0.8 : 0.4,
                                          pointerEvents: 'none',
                                        }}
                                      />
                                      <CardMedia
                                        component="img"
                                        image={curso.foto_url}
                                        alt={curso.nombre}
                                        sx={{
                                          position: 'relative',
                                          zIndex: 1,
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'contain',
                                        }}
                                      />
                                    </>
                                  ) : (
                                    <Box
                                      sx={{
                                        width: '100%',
                                        height: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'linear-gradient(135deg, #01579b, #0288d1)',
                                      }}
                                    >
                                      <School sx={{ fontSize: 48, color: alpha('#fff', 0.45) }} />
                                    </Box>
                                  )}

                                  <Chip
                                    label={`${curso.cupos_disponibles} disp.`}
                                    size="small"
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      zIndex: 2,
                                      height: 21,
                                      fontSize: '0.67rem',
                                      fontWeight: 800,
                                      bgcolor: alpha(
                                        curso.cupos_disponibles > 5 ? '#10b981' : '#f59e0b',
                                        0.92
                                      ),
                                      color: '#fff',
                                    }}
                                  />
                                </Box>

                                <CardContent
                                  sx={{
                                    flexGrow: 1,
                                    p: 2,
                                    pb: '14px !important',
                                    display: 'flex',
                                    flexDirection: 'column',
                                  }}
                                >
                                  <Typography
                                    variant="subtitle2"
                                    sx={{
                                      fontWeight: 800,
                                      mb: 1,
                                      lineHeight: 1.3,
                                      minHeight: '2.6em',
                                      fontSize: '0.94rem',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                      overflow: 'hidden',
                                    }}
                                  >
                                    {curso.nombre}
                                  </Typography>

                                  <Stack
                                    direction="row"
                                    spacing={0.6}
                                    flexWrap="wrap"
                                    useFlexGap
                                    sx={{ mb: conflicto ? 1 : 1.5 }}
                                  >
                                    {curso.dias_semana && (
                                      <Box
                                        sx={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.4,
                                          px: 0.9,
                                          py: 0.25,
                                          borderRadius: '7px',
                                          bgcolor: isDark
                                            ? 'rgba(56, 189, 248, 0.1)'
                                            : 'rgba(1, 87, 155, 0.07)',
                                          color: isDark ? '#7dd3fc' : '#01579b',
                                          fontSize: '0.7rem',
                                          fontWeight: 700,
                                        }}
                                      >
                                        <CalendarMonth sx={{ fontSize: 12 }} />
                                        {formatDiasCortos(curso.dias_semana)}
                                      </Box>
                                    )}
                                    {curso.hora_inicio && (
                                      <Box
                                        sx={{
                                          display: 'inline-flex',
                                          alignItems: 'center',
                                          gap: 0.4,
                                          px: 0.9,
                                          py: 0.25,
                                          borderRadius: '7px',
                                          bgcolor: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                                          color: isDark ? '#cbd5e1' : '#475569',
                                          fontSize: '0.7rem',
                                          fontWeight: 700,
                                        }}
                                      >
                                        <AccessTime sx={{ fontSize: 12 }} />
                                        {`${formatHoraCorta(curso.hora_inicio)}${
                                          curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ''
                                        }`}
                                      </Box>
                                    )}
                                  </Stack>

                                  {conflicto && (
                                    <Chip
                                      icon={<WarningAmber sx={{ fontSize: '14px !important' }} />}
                                      label={`Cruce con ${conflicto.nombre}`}
                                      size="small"
                                      color="warning"
                                      variant="outlined"
                                      sx={{ mb: 1.25, height: 22, maxWidth: '100%', fontSize: '0.68rem', fontWeight: 700 }}
                                    />
                                  )}

                                  <Box
                                    sx={{
                                      mt: 'auto',
                                      pt: 1.25,
                                      borderTop: `1px solid ${
                                        isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'
                                      }`,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 1,
                                    }}
                                  >
                                    <Typography variant="subtitle1" fontWeight={900} color={priceColor}>
                                      Bs. {formatPrecio(curso.costo)}
                                    </Typography>

                                    <Button
                                      className="add-admin-curso-btn"
                                      size="small"
                                      variant="outlined"
                                      disabled={Boolean(conflicto)}
                                      startIcon={
                                        conflicto ? undefined : <Add sx={{ fontSize: '15px !important' }} />
                                      }
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleCursoToggle(curso.id);
                                      }}
                                      sx={{
                                        borderRadius: '50px',
                                        px: 1.5,
                                        py: 0.4,
                                        fontSize: '0.75rem',
                                        fontWeight: 800,
                                        textTransform: 'none',
                                        borderWidth: 1.5,
                                        bgcolor: isDark
                                          ? 'rgba(255,255,255,0.04)'
                                          : 'rgba(1, 87, 155, 0.06)',
                                        borderColor: isDark
                                          ? 'rgba(255,255,255,0.2)'
                                          : 'rgba(1, 87, 155, 0.18)',
                                        color: isDark ? '#fff' : '#01579b',
                                      }}
                                    >
                                      {conflicto ? 'Cruce' : 'Agregar'}
                                    </Button>
                                  </Box>
                                </CardContent>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                    )}
                  </Box>
                )}

                {/* ══ PASO 1: ESTUDIANTE Y TUTOR ══ */}
                {activeStep === 1 && (
                  <Box>
                    <Box sx={{ mb: 4 }}>
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: alpha('#0288d1', 0.12),
                            color: isDark ? '#38bdf8' : '#01579b',
                          }}
                        >
                          <Person />
                        </Box>
                        <Box>
                          <Typography variant="h6" fontWeight={800}>
                            Datos del Estudiante
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Información personal del participante
                          </Typography>
                        </Box>
                      </Stack>

                      <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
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
                        <Grid size={{ xs: 12, sm: 6 }}>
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
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            label="Apellido Materno"
                            fullWidth
                            value={formData.apellido_materno}
                            onChange={(e) => handleChange('apellido_materno', e.target.value)}
                            sx={textFieldStyle}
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
                            InputLabelProps={{ shrink: true }}
                            sx={textFieldStyle}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            label="Cédula de Identidad (CI)"
                            fullWidth
                            value={formData.ci}
                            onChange={(e) => handleChange('ci', e.target.value)}
                            helperText={
                              cursosPrevios > 0
                                ? `${cursosPrevios} curso(s) previo(s) detectado(s)`
                                : 'Usado para acumular descuentos'
                            }
                            sx={textFieldStyle}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            label="Género"
                            fullWidth
                            select
                            value={formData.genero}
                            onChange={(e) => handleChange('genero', e.target.value)}
                            sx={textFieldStyle}
                          >
                            <MenuItem value="masculino">Masculino</MenuItem>
                            <MenuItem value="femenino">Femenino</MenuItem>
                            <MenuItem value="otro">Otro</MenuItem>
                          </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            label="Teléfono (opcional)"
                            fullWidth
                            value={formData.telefono}
                            onChange={(e) => handleChange('telefono', e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            label="Correo Electrónico (opcional)"
                            fullWidth
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>
                      </Grid>
                    </Box>

                    <Divider sx={{ my: 3.5 }} />

                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: alpha('#10b981', 0.12),
                            color: '#10b981',
                          }}
                        >
                          <FamilyRestroom />
                        </Box>
                        <Box>
                          <Typography variant="h6" fontWeight={800}>
                            Datos del Padre, Madre o Tutor
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            A este WhatsApp se enviará automáticamente el recibo PDF
                          </Typography>
                        </Box>
                      </Stack>

                      <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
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
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            label="Parentesco"
                            fullWidth
                            select
                            value={formData.parentesco_tutor}
                            onChange={(e) => handleChange('parentesco_tutor', e.target.value)}
                            sx={textFieldStyle}
                          >
                            <MenuItem value="padre">Padre</MenuItem>
                            <MenuItem value="madre">Madre</MenuItem>
                            <MenuItem value="tutor">Tutor Legal</MenuItem>
                            <MenuItem value="abuelo">Abuelo/a</MenuItem>
                            <MenuItem value="tio">Tío/a</MenuItem>
                            <MenuItem value="hermano">Hermano/a Mayor</MenuItem>
                            <MenuItem value="otro">Otro</MenuItem>
                          </TextField>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            label="Teléfono / WhatsApp del Tutor *"
                            fullWidth
                            value={formData.telefono_tutor}
                            onChange={(e) => handleChange('telefono_tutor', e.target.value)}
                            error={!!errors.telefono_tutor}
                            helperText={errors.telefono_tutor}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Phone sx={{ fontSize: 18, color: '#10b981' }} />
                                </InputAdornment>
                              ),
                            }}
                            sx={textFieldStyle}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            label="C.I. del Tutor (opcional)"
                            fullWidth
                            value={formData.ci_tutor}
                            onChange={(e) => handleChange('ci_tutor', e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            label="Observaciones generales (opcional)"
                            fullWidth
                            multiline
                            rows={2}
                            value={formData.observaciones}
                            onChange={(e) => handleChange('observaciones', e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                )}

                {/* ══ PASO 2: CONFIRMAR Y COBRAR ══ */}
                {activeStep === 2 && (
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha('#10b981', 0.12),
                          color: '#10b981',
                        }}
                      >
                        <Payments />
                      </Box>
                      <Box>
                        <Typography variant="h6" fontWeight={800}>
                          Revisa y confirma el cobro
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Verifica los datos del estudiante, los cursos y el monto antes de registrar
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack spacing={2.5}>
                      {/* Cursos */}
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: '16px',
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(1,87,155,0.12)'}`,
                          bgcolor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(1,87,155,0.02)',
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mb: 1.5 }}>
                          <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: '0.08em', textTransform: 'uppercase', color: isDark ? '#38bdf8' : '#01579b' }}>
                            Cursos seleccionados ({cursosSeleccionadosData.length})
                          </Typography>
                          {cotizacion.regla_aplicada && (
                            <Chip
                              icon={<LocalOffer sx={{ fontSize: 13 }} />}
                              label={`${cotizacion.regla_aplicada.nombre}${cotizacion.aplico_acumulativo ? ' (acumulativo)' : ''}`}
                              size="small"
                              color="success"
                              sx={{ fontWeight: 700, height: 22 }}
                            />
                          )}
                        </Stack>

                        <Stack spacing={1}>
                          {cursosSeleccionadosData.map((curso) => (
                            <Box
                              key={curso.id}
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 1,
                                py: 0.75,
                                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'}`,
                                '&:last-of-type': { borderBottom: 'none', pb: 0 },
                              }}
                            >
                              <Box>
                                <Typography variant="body2" fontWeight={700}>
                                  {curso.nombre}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {formatDiasCortos(curso.dias_semana)}
                                  {curso.hora_inicio
                                    ? ` · ${formatHoraCorta(curso.hora_inicio)}${
                                        curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ''
                                      }`
                                    : ''}
                                </Typography>
                              </Box>
                              <Typography
                                variant="body2"
                                fontWeight={800}
                                color={cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde' ? 'success.main' : 'text.primary'}
                              >
                                Bs.{' '}
                                {formatPrecio(
                                  cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde'
                                    ? cotizacion.regla_aplicada.precio
                                    : curso.costo
                                )}
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>

                      {/* Estudiante + Tutor */}
                      <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Box
                            sx={{
                              p: 2.25,
                              height: '100%',
                              borderRadius: '16px',
                              border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(1,87,155,0.12)'}`,
                            }}
                          >
                            <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: '0.08em', textTransform: 'uppercase', color: isDark ? '#38bdf8' : '#01579b', display: 'block', mb: 1 }}>
                              Estudiante
                            </Typography>
                            <Typography variant="body1" fontWeight={700}>
                              {formData.nombres} {formData.apellido_paterno} {formData.apellido_materno}
                            </Typography>
                            {formData.fecha_nacimiento && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                Nacimiento:{' '}
                                {new Date(formData.fecha_nacimiento + 'T00:00:00').toLocaleDateString('es-ES', {
                                  day: '2-digit',
                                  month: 'long',
                                  year: 'numeric',
                                })}
                              </Typography>
                            )}
                            {formData.ci && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                CI: {formData.ci}
                              </Typography>
                            )}
                          </Box>
                        </Grid>

                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Box
                            sx={{
                              p: 2.25,
                              height: '100%',
                              borderRadius: '16px',
                              border: `1px solid ${isDark ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.25)'}`,
                              bgcolor: isDark ? 'rgba(16,185,129,0.05)' : '#ecfdf5',
                            }}
                          >
                            <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: '0.08em', textTransform: 'uppercase', color: '#10b981', display: 'block', mb: 1 }}>
                              Tutor Responsable
                            </Typography>
                            <Typography variant="body1" fontWeight={700}>
                              {formData.nombre_tutor}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              WhatsApp / Tel: {formData.telefono_tutor}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              Parentesco: {formData.parentesco_tutor.charAt(0).toUpperCase() + formData.parentesco_tutor.slice(1)}
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>

                      {/* Método de pago */}
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: '16px',
                          border: `1.5px solid ${isDark ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.3)'}`,
                          bgcolor: isDark ? 'rgba(16, 185, 129, 0.06)' : '#ecfdf5',
                        }}
                      >
                        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 2 }}>
                          <Stack direction="row" spacing={1.5} alignItems="center">
                            {metodoPago === 'efectivo' ? (
                              <Payments sx={{ color: '#10b981', fontSize: 30 }} />
                            ) : (
                              <QrCode2 sx={{ color: priceColor, fontSize: 30 }} />
                            )}
                            <Box>
                              <Typography variant="subtitle1" fontWeight={800}>
                                {metodoPago === 'efectivo'
                                  ? 'Pago en Efectivo · Verificación Automática'
                                  : 'Pago con QR SIP (Banco BISA)'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {metodoPago === 'efectivo'
                                  ? 'Recibo interno + registro en ingresos + envío automático de PDF por WhatsApp'
                                  : 'Se generará un código QR dinámico válido por 30 minutos'}
                              </Typography>
                            </Box>
                          </Stack>

                          {sipActivo && (
                            <Stack direction="row" spacing={1}>
                              <Button
                                size="small"
                                variant={metodoPago === 'efectivo' ? 'contained' : 'outlined'}
                                onClick={() => setMetodoPago('efectivo')}
                                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
                              >
                                Efectivo
                              </Button>
                              <Button
                                size="small"
                                variant={metodoPago === 'qr' ? 'contained' : 'outlined'}
                                startIcon={<QrCode2 />}
                                onClick={() => setMetodoPago('qr')}
                                sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
                              >
                                QR SIP
                              </Button>
                            </Stack>
                          )}
                        </Stack>

                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 2,
                            pt: 1.5,
                            borderTop: `1px solid ${alpha('#10b981', 0.2)}`,
                          }}
                        >
                          <Typography variant="body2" fontWeight={700}>
                            Total a cobrar en caja:
                          </Typography>
                          <Box sx={{ textAlign: 'right' }}>
                            {cotizacion.ahorro > 0 && (
                              <Typography variant="caption" sx={{ textDecoration: 'line-through', color: 'text.secondary', display: 'block' }}>
                                Regular: Bs. {formatPrecio(cotizacion.precio_original)}
                              </Typography>
                            )}
                            <Typography variant="h4" fontWeight={900} color="#10b981">
                              Bs. {formatPrecio(cotizacion.monto_final)}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      <TextField
                        label="Observaciones del pago (opcional)"
                        fullWidth
                        multiline
                        rows={2}
                        value={formData.observaciones_pago}
                        onChange={(e) => handleChange('observaciones_pago', e.target.value)}
                        placeholder="Ej: Pagado en efectivo en secretaría por el padre..."
                        sx={textFieldStyle}
                      />
                    </Stack>
                  </Box>
                )}
              </Box>
            </Fade>

            {/* Navegación inferior */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 4,
                pt: 3,
                borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Button
                variant="outlined"
                startIcon={<ArrowBack />}
                onClick={handleBack}
                disabled={activeStep === 0 || isInscribiendo}
                sx={buttonStyle}
              >
                Anterior
              </Button>

              {activeStep < STEPS.length - 1 ? (
                <Button
                  variant="contained"
                  endIcon={<ArrowForward />}
                  onClick={handleNext}
                  sx={{
                    ...buttonStyle,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                    color: isDark ? '#000' : '#fff',
                  }}
                >
                  Siguiente
                </Button>
              ) : (
                <Button
                  variant="contained"
                  disabled={isInscribiendo}
                  startIcon={
                    isInscribiendo ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : metodoPago === 'efectivo' ? (
                      <CheckCircle />
                    ) : (
                      <QrCode2 />
                    )
                  }
                  onClick={handleSubmit}
                  sx={{
                    ...buttonStyle,
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#fff',
                    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.35)',
                    '&:hover': {
                      background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                    },
                  }}
                >
                  {isInscribiendo
                    ? 'Registrando...'
                    : metodoPago === 'efectivo'
                      ? 'Confirmar y Cobrar'
                      : 'Generar QR SIP'}
                </Button>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Columna derecha: Resumen Sticky */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2.5} sx={{ position: { lg: 'sticky' }, top: { lg: 16 } }}>
            <Paper
              elevation={0}
              sx={{
                borderRadius: '22px',
                overflow: 'hidden',
                bgcolor: isDark ? 'rgba(15, 23, 42, 0.9)' : '#ffffff',
                border: `1.5px solid ${
                  isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(1, 87, 155, 0.2)'
                }`,
                boxShadow: isDark
                  ? '0 20px 44px rgba(0,0,0,0.45)'
                  : '0 20px 44px -15px rgba(1, 87, 155, 0.2)',
              }}
            >
              {/* Header institucional */}
              <Box
                sx={{
                  p: 2.5,
                  position: 'relative',
                  overflow: 'hidden',
                  background: isDark
                    ? 'linear-gradient(145deg, #0b2545 0%, #01579b 100%)'
                    : 'linear-gradient(145deg, #01579b 0%, #0277bd 55%, #0288d1 100%)',
                  color: '#fff',
                }}
              >
                <Box
                  aria-hidden="true"
                  sx={{
                    position: 'absolute',
                    top: -45,
                    right: -45,
                    width: 130,
                    height: 130,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(250, 204, 21, 0.25), transparent 70%)',
                    pointerEvents: 'none',
                  }}
                />
                <Box sx={{ position: 'relative', zIndex: 1 }}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <ShoppingCart sx={{ fontSize: 18, color: '#facc15' }} />
                      <Typography variant="overline" sx={{ fontWeight: 800, letterSpacing: '0.1em', fontSize: '0.72rem', lineHeight: 1 }}>
                        Resumen de inscripción
                      </Typography>
                    </Stack>
                    <Chip
                      label={`${cursosSeleccionadosData.length} ${
                        cursosSeleccionadosData.length === 1 ? 'curso' : 'cursos'
                      }`}
                      size="small"
                      sx={{ height: 24, bgcolor: '#facc15', color: '#111827', fontWeight: 800, fontSize: '0.72rem' }}
                    />
                  </Stack>

                  <Box sx={{ mt: 1.5 }}>
                    {cotizacion.ahorro > 0 && (
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.3 }}>
                        <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'rgba(255,255,255,0.72)', fontWeight: 600 }}>
                          Bs. {formatPrecio(cotizacion.precio_original)}
                        </Typography>
                        <Chip
                          label={`-${cotizacion.porcentaje_ahorro}% OFF`}
                          size="small"
                          sx={{ height: 20, bgcolor: '#10b981', color: '#fff', fontWeight: 800, fontSize: '0.68rem' }}
                        />
                      </Stack>
                    )}
                    <Typography variant="h3" sx={{ fontWeight: 900, fontSize: '2.25rem', lineHeight: 1.05, color: '#fff' }}>
                      Bs. {formatPrecio(cotizacion.monto_final)}
                    </Typography>
                    {cursosSeleccionadosData.length > 0 && (
                      <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600, display: 'block', mt: 0.4 }}>
                        Bs. {formatPrecio(cotizacion.precio_unitario_efectivo)} por curso
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>

              <Box sx={{ p: 2.25 }}>
                {cotizacion.regla_aplicada && (
                  <Box
                    sx={{
                      p: 1.4,
                      mb: 2,
                      borderRadius: '12px',
                      bgcolor: isDark ? 'rgba(16, 185, 129, 0.14)' : '#ecfdf5',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1,
                    }}
                  >
                    <LocalOffer sx={{ fontSize: 17, color: '#10b981', mt: 0.2, flexShrink: 0 }} />
                    <Box>
                      <Typography variant="body2" fontWeight={800} color={isDark ? '#34d399' : '#047857'} lineHeight={1.25}>
                        {cotizacion.regla_aplicada.nombre}
                        {cotizacion.aplico_acumulativo ? ' (acumulativo)' : ''}
                      </Typography>
                      {cotizacion.ahorro > 0 && (
                        <Typography variant="caption" fontWeight={700} color={isDark ? '#6ee7b7' : '#059669'}>
                          Ahorro: Bs. {formatPrecio(cotizacion.ahorro)}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                )}

                {cotizacion.siguiente_nivel && (
                  <Box
                    sx={{
                      p: 1.6,
                      mb: 2,
                      borderRadius: '13px',
                      border: '1.5px solid #f59e0b',
                      background: isDark
                        ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(250, 204, 21, 0.08))'
                        : 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.4 }}>
                      <Bolt sx={{ fontSize: 15, color: isDark ? '#facc15' : '#d97706' }} />
                      <Typography variant="caption" fontWeight={900} sx={{ letterSpacing: '0.07em', color: isDark ? '#facc15' : '#b45309' }}>
                        MEJORA LA TARIFA
                      </Typography>
                    </Stack>
                    <Typography variant="caption" fontWeight={700} sx={{ color: isDark ? '#fef3c7' : '#78350f', display: 'block', lineHeight: 1.45 }}>
                      Agrega <strong>{cotizacion.siguiente_nivel.faltan_cursos}</strong> curso
                      {cotizacion.siguiente_nivel.faltan_cursos > 1 ? 's' : ''} más y{' '}
                      {cotizacion.siguiente_nivel.tipo_regla === 'precio_unitario_desde'
                        ? `bajan a Bs. ${formatPrecio(cotizacion.siguiente_nivel.precio_objetivo)} c/u`
                        : `lleva ${cotizacion.siguiente_nivel.cantidad_cursos} por Bs. ${formatPrecio(cotizacion.siguiente_nivel.precio_objetivo)}`}
                      .
                    </Typography>
                  </Box>
                )}

                {cursosSeleccionadosData.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 2.25,
                      px: 1.5,
                      borderRadius: '12px',
                      border: `1px dashed ${isDark ? 'rgba(255,255,255,0.14)' : 'rgba(1,87,155,0.2)'}`,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" fontWeight={600}>
                      Aún no agregaste cursos.
                    </Typography>
                  </Box>
                ) : (
                  <Stack spacing={1}>
                    {cursosSeleccionadosData.map((curso) => (
                      <Box
                        key={curso.id}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.2,
                          p: 1.2,
                          borderRadius: '11px',
                          border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15, 23, 42, 0.08)'}`,
                          bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                        }}
                      >
                        <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#10b981', flexShrink: 0 }} />
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" fontWeight={800} noWrap>
                            {curso.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block" noWrap>
                            {[
                              formatDiasCortos(curso.dias_semana),
                              curso.hora_inicio ? formatHoraCorta(curso.hora_inicio) : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </Typography>
                          <Typography variant="caption" fontWeight={800} color={cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde' ? 'success.main' : priceColor}>
                            Bs.{' '}
                            {formatPrecio(
                              cotizacion.regla_aplicada?.tipo_regla === 'precio_unitario_desde'
                                ? cotizacion.regla_aplicada.precio
                                : curso.costo
                            )}
                          </Typography>
                        </Box>
                        <Tooltip title="Quitar curso">
                          <IconButton size="small" onClick={() => handleCursoToggle(curso.id)}>
                            <Close fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    ))}
                  </Stack>
                )}

                {activeStep < STEPS.length - 1 ? (
                  <Button
                    fullWidth
                    variant="contained"
                    endIcon={<ArrowForward />}
                    disabled={activeStep === 0 && cursosSeleccionadosData.length === 0}
                    onClick={handleNext}
                    sx={{
                      ...buttonStyle,
                      mt: 2.25,
                      bgcolor: '#facc15',
                      color: '#111827',
                      fontWeight: 900,
                      boxShadow: '0 8px 20px rgba(250, 204, 21, 0.34)',
                      '&:hover': { bgcolor: '#f59e0b' },
                    }}
                  >
                    {activeStep === 0 ? 'Continuar con datos' : 'Ir a cobrar'}
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant="contained"
                    disabled={isInscribiendo}
                    startIcon={
                      isInscribiendo ? (
                        <CircularProgress size={18} color="inherit" />
                      ) : metodoPago === 'efectivo' ? (
                        <CheckCircle />
                      ) : (
                        <QrCode2 />
                      )
                    }
                    onClick={handleSubmit}
                    sx={{
                      ...buttonStyle,
                      mt: 2.25,
                      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                      color: '#fff',
                      fontWeight: 900,
                      boxShadow: '0 8px 20px rgba(16, 185, 129, 0.36)',
                    }}
                  >
                    {isInscribiendo
                      ? 'Registrando...'
                      : metodoPago === 'efectivo'
                        ? 'Confirmar y Cobrar'
                        : 'Generar QR SIP'}
                  </Button>
                )}
              </Box>
            </Paper>

            {/* Info de caja */}
            <Paper
              elevation={0}
              sx={{
                borderRadius: '16px',
                p: 2.25,
                bgcolor: isDark ? 'rgba(16, 185, 129, 0.07)' : '#ecfdf5',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderLeft: '4px solid #10b981',
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <ReceiptLong sx={{ color: '#10b981', fontSize: 22, mt: 0.2 }} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={800} mb={0.3}>
                    Registro inmediato en caja
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: 'block' }}>
                    Al confirmar en efectivo se genera el recibo interno, se registra el ingreso
                    automáticamente y se envía el PDF al WhatsApp del tutor.
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
