// pages/CursosVacacionales/InscripcionDetalle.tsx
'use client';
import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Avatar,
  Divider,
  useTheme,
  Fade,
  keyframes,
  alpha,
  Stack,
  IconButton,
  Tooltip,
  Dialog,
  DialogContent,
  TextField,
  MenuItem,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack,
  Person,
  School,
  Phone,
  Email,
  CalendarMonth,
  AttachMoney,
  Edit,
  CheckCircle,
  Cancel,
  Description,
  VerifiedUser,
  PersonAdd,
  Badge,
  Wc,
  HourglassEmpty,
  Sync as SyncIcon,
  QrCode2,
  PictureAsPdf,
  WhatsApp as WhatsAppIcon,
  OpenInNew,
  ReceiptLong,
} from '@mui/icons-material';
import { useRouter, useParams } from 'next/navigation';
import {
  useInscripcionVacacional,
  useInscripcionesVacacionales,
  useInscripcionPDF,
} from '@/hooks/useCursosVacacionales';
import {
  useVacacionalModalTheme,
  VacacionalModalHeader,
  VacacionalModalFooter,
} from '@/components/cursosVacacionales/VacacionalModalShell';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { EstadoInscripcionVacacional } from '@/types/cursoVacacionalTypes';

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

export const InscripcionDetalle: React.FC = () => {
  const theme = useTheme();
  const router = useRouter();
  const params = useParams();
  const isDark = theme.palette.mode === 'dark';
  const {
    brand: modalBrand,
    bgField: modalBgField,
    borderField: modalBorderField,
    paperSx: modalPaperSx,
    fieldSx: modalFieldSx,
    primaryBtnSx: modalPrimaryBtnSx,
    cancelBtnSx: modalCancelBtnSx,
  } = useVacacionalModalTheme();
  const inscripcionId = params?.id ? parseInt(params.id as string) : null;

  const [estadoDialogOpen, setEstadoDialogOpen] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState<EstadoInscripcionVacacional>('pendiente');
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [comprobanteDialogOpen, setComprobanteDialogOpen] = useState(false);

  // Hooks
  const { inscripcion, isLoading } = useInscripcionVacacional(inscripcionId);
  const {
    consultarSIP,
    verificarPago,
    cambiarEstado,
    isConsultandoSIP,
    isVerificandoPago,
    isCambiandoEstado,
  } = useInscripcionesVacacionales();
  const { previsualizarPDF, enviarReciboWhatsApp, isSendingWhatsApp } = useInscripcionPDF();

  const handleBack = () => {
    router.push('/dashboard/CursosVacacionales/inscripciones');
  };

  const handleConsultarSIP = () => {
    if (inscripcion?.codigo_grupo) {
      consultarSIP(inscripcion.codigo_grupo);
    }
  };

  const handleOpenEstadoDialog = () => {
    setNuevoEstado(inscripcion?.estado || 'pendiente');
    setMotivoRechazo('');
    setEstadoDialogOpen(true);
  };

  const handleCambiarEstado = () => {
    if (inscripcionId) {
      cambiarEstado({
        id: inscripcionId,
        data: {
          estado: nuevoEstado,
          motivo_rechazo: nuevoEstado === 'rechazado' ? motivoRechazo : undefined,
        },
      });
      setEstadoDialogOpen(false);
    }
  };

  const formatFechaCorta = (fecha: string) => {
    try {
      return format(new Date(fecha), 'dd/MM/yyyy');
    } catch {
      return fecha;
    }
  };

  const formatFecha = (fecha: string) => {
    try {
      return format(new Date(fecha), "dd 'de' MMMM 'de' yyyy");
    } catch {
      return fecha;
    }
  };

  const getEstadoConfig = (estado: EstadoInscripcionVacacional) => {
    const configs = {
      pendiente: { color: '#f59e0b', label: 'Pendiente', icon: <Cancel /> },
      pago_verificado: { color: '#3b82f6', label: 'Pago Verificado', icon: <CheckCircle /> },
      activo: { color: '#10b981', label: 'Activo', icon: <School /> },
      completado: { color: '#8b5cf6', label: 'Completado', icon: <CheckCircle /> },
      retirado: { color: '#6b7280', label: 'Retirado', icon: <Cancel /> },
      rechazado: { color: '#ef4444', label: 'Rechazado', icon: <Cancel /> },
      expirado: { color: '#9ca3af', label: 'Expirado', icon: <HourglassEmpty /> },
    };
    return configs[estado] || configs.pendiente;
  };

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '100vh', py: 4 }}>
        <Container maxWidth="lg">
          <Typography>Cargando...</Typography>
        </Container>
      </Box>
    );
  }

  if (!inscripcion) {
    return (
      <Box sx={{ minHeight: '100vh', py: 4 }}>
        <Container maxWidth="lg">
          <Typography>Inscripción no encontrada</Typography>
        </Container>
      </Box>
    );
  }

  const estadoConfig = getEstadoConfig(inscripcion.estado);

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Fade in timeout={500}>
          <Box sx={{ mb: 4 }}>
            <Button
              startIcon={<ArrowBack />}
              onClick={handleBack}
              sx={{
                mb: 2,
                color: isDark ? '#facc15' : '#0288d1',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  bgcolor: isDark ? 'rgba(250, 204, 21, 0.1)' : 'rgba(2, 136, 209, 0.1)',
                },
              }}
            >
              Volver a Inscripciones
            </Button>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <PersonAdd
                sx={{
                  color: isDark ? '#facc15' : '#0288d1',
                  fontSize: 36,
                  animation: `${bounce} 1.5s infinite`,
                }}
              />
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                  fontWeight: 800,
                  background: isDark
                    ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                    : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Detalle de Inscripción
              </Typography>
            </Box>

            {/* Info Card Header */}
            <Card
              sx={{
                borderRadius: '20px',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: `2px solid ${alpha(estadoConfig.color, 0.3)}`,
                mb: 3,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: alpha(estadoConfig.color, 0.2),
                      color: estadoConfig.color,
                      fontSize: '2rem',
                      fontWeight: 700,
                    }}
                  >
                    {inscripcion.nombres.charAt(0)}
                    {inscripcion.apellido_paterno.charAt(0)}
                  </Avatar>

                  <Box sx={{ flex: 1 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                      {inscripcion.nombres} {inscripcion.apellido_paterno}{' '}
                      {inscripcion.apellido_materno}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      <Chip
                        label={inscripcion.codigo_inscripcion}
                        size="small"
                        sx={{
                          bgcolor: isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05),
                          fontWeight: 600,
                        }}
                      />
                      <Chip
                        icon={estadoConfig.icon}
                        label={estadoConfig.label}
                        sx={{
                          bgcolor: alpha(estadoConfig.color, 0.1),
                          color: estadoConfig.color,
                          fontWeight: 600,
                          '& .MuiChip-icon': {
                            color: estadoConfig.color,
                          },
                        }}
                      />
                      {inscripcion.pago_verificado && (
                        <Chip
                          icon={<VerifiedUser sx={{ fontSize: 16 }} />}
                          label="Pago Verificado"
                          sx={{
                            bgcolor: alpha('#10b981', 0.1),
                            color: '#10b981',
                            fontWeight: 600,
                            '& .MuiChip-icon': {
                              fontSize: 16,
                              color: '#10b981',
                            },
                          }}
                        />
                      )}
                    </Stack>
                  </Box>

                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Tooltip title="Ver comprobante en PDF">
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => previsualizarPDF(inscripcion.id)}
                        startIcon={<PictureAsPdf />}
                        sx={{
                          borderRadius: '12px',
                          textTransform: 'none',
                          fontWeight: 600,
                          borderColor: '#ef4444',
                          color: '#ef4444',
                          '&:hover': {
                            borderColor: '#dc2626',
                            bgcolor: alpha('#ef4444', 0.08),
                          },
                        }}
                      >
                        Ver Recibo
                      </Button>
                    </Tooltip>
                    {inscripcion.pago_verificado && inscripcion.telefono_tutor && (
                      <Tooltip title={`Enviar comprobante PDF a ${inscripcion.telefono_tutor}`}>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => enviarReciboWhatsApp(inscripcion.id)}
                          disabled={isSendingWhatsApp}
                          startIcon={<WhatsAppIcon />}
                          sx={{
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontWeight: 600,
                            bgcolor: '#25D366',
                            color: '#fff',
                            '&:hover': {
                              bgcolor: '#1da851',
                            },
                          }}
                        >
                          {isSendingWhatsApp ? 'Enviando...' : 'WhatsApp'}
                        </Button>
                      </Tooltip>
                    )}
                    {!inscripcion.pago_verificado && inscripcion.metodo_pago === 'qr_estatico' && (
                      <Tooltip title="Aprobar manualmente el comprobante de pago">
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => verificarPago(inscripcion.id)}
                          disabled={isVerificandoPago}
                          startIcon={<VerifiedUser />}
                          sx={{
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontWeight: 600,
                            bgcolor: '#10b981',
                            color: '#fff',
                            '&:hover': {
                              bgcolor: '#059669',
                            },
                          }}
                        >
                          {isVerificandoPago ? 'Verificando...' : 'Verificar Pago'}
                        </Button>
                      </Tooltip>
                    )}
                    {!inscripcion.pago_verificado && inscripcion.metodo_pago === 'qr' && inscripcion.codigo_grupo && (
                      <Tooltip title="Consultar estado del QR en Banco BISA (Plan B)">
                        <Button
                          variant="contained"
                          size="small"
                          onClick={handleConsultarSIP}
                          disabled={isConsultandoSIP}
                          startIcon={<SyncIcon />}
                          sx={{
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontWeight: 600,
                            bgcolor: '#10b981',
                            '&:hover': {
                              bgcolor: '#059669',
                            },
                          }}
                        >
                          {isConsultandoSIP ? 'Consultando...' : 'Consultar SIP'}
                        </Button>
                      </Tooltip>
                    )}
                    <Tooltip title="Cambiar Estado">
                      <Button
                        variant="contained"
                        size="small"
                        onClick={handleOpenEstadoDialog}
                        disabled={isCambiandoEstado}
                        startIcon={<Edit />}
                        sx={{
                          borderRadius: '12px',
                          textTransform: 'none',
                          fontWeight: 600,
                          background: isDark
                            ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                            : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                          color: isDark ? '#000' : '#fff',
                          '&:hover': {
                            opacity: 0.9,
                          },
                        }}
                      >
                        Cambiar Estado
                      </Button>
                    </Tooltip>
                  </Stack>
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Fade>

        {/* Detalles */}
        <Grid container spacing={3}>
          {/* Datos del Estudiante */}
          <Grid size={{xs:12, md:6}}>
            <Card
              sx={{
                height: '100%',
                borderRadius: '20px',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#3b82f6', 0.1),
                      color: '#3b82f6',
                    }}
                  >
                    <Person />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Datos del Estudiante
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Badge sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        NOMBRE COMPLETO
                      </Typography>
                    </Box>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {inscripcion.nombres} {inscripcion.apellido_paterno}{' '}
                      {inscripcion.apellido_materno}
                    </Typography>
                  </Box>

                  {inscripcion.ci && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        CARNET DE IDENTIDAD
                      </Typography>
                      <Typography variant="body1">{inscripcion.ci}</Typography>
                    </Box>
                  )}

                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <CalendarMonth sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        FECHA DE NACIMIENTO
                      </Typography>
                    </Box>
                    <Typography variant="body1">
                      {formatFecha(inscripcion.fecha_nacimiento)}
                    </Typography>
                  </Box>

                  {inscripcion.genero && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Wc sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          GÉNERO
                        </Typography>
                      </Box>
                      <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                        {inscripcion.genero}
                      </Typography>
                    </Box>
                  )}

                  {inscripcion.telefono && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Phone sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          TELÉFONO
                        </Typography>
                      </Box>
                      <Typography variant="body1">{inscripcion.telefono}</Typography>
                    </Box>
                  )}

                  {inscripcion.email && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Email sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          EMAIL
                        </Typography>
                      </Box>
                      <Typography variant="body1">{inscripcion.email}</Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Datos del Tutor */}
          <Grid size={{xs:12, md:6}}>
            <Card
              sx={{
                height: '100%',
                borderRadius: '20px',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#10b981', 0.1),
                      color: '#10b981',
                    }}
                  >
                    <PersonAdd />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Datos del Tutor
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      NOMBRE DEL TUTOR
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {inscripcion.nombre_tutor}
                    </Typography>
                  </Box>

                  {inscripcion.ci_tutor && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Badge sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          C.I. DEL TUTOR
                        </Typography>
                      </Box>
                      <Typography variant="body1">{inscripcion.ci_tutor}</Typography>
                    </Box>
                  )}

                  {inscripcion.parentesco_tutor && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        PARENTESCO
                      </Typography>
                      <Typography variant="body1">{inscripcion.parentesco_tutor}</Typography>
                    </Box>
                  )}

                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <Phone sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        TELÉFONO
                      </Typography>
                    </Box>
                    <Typography variant="body1">{inscripcion.telefono_tutor}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Información del Curso */}
          <Grid size={{xs:12, md:6}}>
            <Card
              sx={{
                height: '100%',
                borderRadius: '20px',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#f59e0b', 0.1),
                      color: '#f59e0b',
                    }}
                  >
                    <School />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Información del Curso
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      CURSO
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {inscripcion.curso_nombre}
                    </Typography>
                    {inscripcion.curso_codigo && (
                      <Typography variant="caption" color="text.secondary">
                        Código: {inscripcion.curso_codigo}
                      </Typography>
                    )}
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      PERIODO
                    </Typography>
                    <Typography variant="body1">{inscripcion.periodo_nombre}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {inscripcion.periodo_tipo === 'verano' ? '☀️ Verano' : '❄️ Invierno'}
                    </Typography>
                  </Box>

                  {inscripcion.curso_fecha_inicio && inscripcion.curso_fecha_fin && (
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <CalendarMonth sx={{ fontSize: 18, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          FECHAS DEL CURSO
                        </Typography>
                      </Box>
                      <Typography variant="body2">
                        Del {formatFechaCorta(inscripcion.curso_fecha_inicio)} al{' '}
                        {formatFechaCorta(inscripcion.curso_fecha_fin)}
                      </Typography>
                    </Box>
                  )}

                  {inscripcion.curso_dias_semana && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        DÍAS DE CLASE
                      </Typography>
                      <Typography variant="body2">{inscripcion.curso_dias_semana}</Typography>
                    </Box>
                  )}

                  {inscripcion.curso_hora_inicio && inscripcion.curso_hora_fin && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        HORARIO
                      </Typography>
                      <Typography variant="body2">
                        {inscripcion.curso_hora_inicio.slice(0, 5)} -{' '}
                        {inscripcion.curso_hora_fin.slice(0, 5)}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Información de Pago */}
          <Grid size={{xs:12, md:6}}>
            <Card
              sx={{
                height: '100%',
                borderRadius: '20px',
                background: isDark
                  ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                backdropFilter: 'blur(20px)',
                border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#10b981', 0.1),
                      color: '#10b981',
                    }}
                  >
                    <AttachMoney />
                  </Avatar>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Información de Pago
                  </Typography>
                </Box>

                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      MONTO PAGADO
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#10b981' }}>
                      Bs.{' '}
                      {Number(inscripcion.monto_pagado || 0).toLocaleString('es-BO', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      MÉTODO DE PAGO
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        icon={
                          inscripcion.metodo_pago === 'efectivo'
                            ? <AttachMoney />
                            : inscripcion.metodo_pago === 'qr_estatico'
                              ? <ReceiptLong />
                              : <QrCode2 />
                        }
                        label={
                          inscripcion.metodo_pago === 'efectivo'
                            ? 'Efectivo'
                            : inscripcion.metodo_pago === 'qr_estatico'
                              ? 'QR Estático (Comprobante)'
                              : 'QR SIP (Banco BISA)'
                        }
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                  </Box>

                  {inscripcion.recibo_interno && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        RECIBO INTERNO
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>{inscripcion.recibo_interno}</Typography>
                    </Box>
                  )}

                  {inscripcion.qr_estado && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ESTADO DEL QR SIP
                      </Typography>
                      <Typography variant="body1" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                        {inscripcion.qr_estado}
                      </Typography>
                    </Box>
                  )}

                  {inscripcion.numero_referencia && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        {inscripcion.metodo_pago === 'qr_estatico'
                          ? 'N° DE COMPROBANTE / REFERENCIA'
                          : 'N° OPERACIÓN / REFERENCIA BANCARIA'}
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {inscripcion.numero_referencia}
                      </Typography>
                    </Box>
                  )}

                  {inscripcion.comprobante_pago_url && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                        COMPROBANTE DE PAGO
                      </Typography>
                      <Box
                        onClick={() => setComprobanteDialogOpen(true)}
                        sx={{
                          position: 'relative',
                          borderRadius: '14px',
                          overflow: 'hidden',
                          border: `1.5px solid ${isDark ? alpha('#fff', 0.14) : alpha('#01579b', 0.18)}`,
                          cursor: 'pointer',
                          maxWidth: 320,
                          bgcolor: isDark ? '#0b1426' : '#f8fafc',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: isDark ? '#facc15' : '#0288d1',
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={inscripcion.comprobante_pago_url}
                          alt="Comprobante de pago"
                          sx={{
                            width: '100%',
                            maxHeight: 240,
                            objectFit: 'contain',
                            display: 'block',
                          }}
                        />
                        <Box
                          sx={{
                            px: 1.5,
                            py: 0.75,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderTop: `1px solid ${isDark ? alpha('#fff', 0.08) : alpha('#000', 0.06)}`,
                          }}
                        >
                          <Typography variant="caption" sx={{ fontWeight: 700 }}>
                            Ver imagen completa
                          </Typography>
                          <OpenInNew sx={{ fontSize: 15, color: isDark ? '#facc15' : '#0288d1' }} />
                        </Box>
                      </Box>
                    </Box>
                  )}

                  {inscripcion.banco_origen && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        PAGADOR / BANCO ORIGEN
                      </Typography>
                      <Typography variant="body1">{inscripcion.banco_origen}</Typography>
                    </Box>
                  )}

                  {inscripcion.qr_expiracion && !inscripcion.pago_verificado && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        VENCIMIENTO DEL QR
                      </Typography>
                      <Typography variant="body2">
                        {format(new Date(inscripcion.qr_expiracion), 'dd/MM/yyyy HH:mm')}
                      </Typography>
                    </Box>
                  )}

                  {inscripcion.fecha_pago && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        FECHA DE PAGO
                      </Typography>
                      <Typography variant="body1">
                        {formatFechaCorta(inscripcion.fecha_pago)}
                      </Typography>
                    </Box>
                  )}

                  <Divider />

                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      ESTADO DEL PAGO
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      {inscripcion.pago_verificado ? (
                        <Chip
                          icon={<VerifiedUser />}
                          label="Pago Verificado"
                          sx={{
                            bgcolor: alpha('#10b981', 0.1),
                            color: '#10b981',
                            fontWeight: 600,
                            '& .MuiChip-icon': {
                              color: '#10b981',
                            },
                          }}
                        />
                      ) : (
                        <Chip
                          label="Pendiente de Verificación"
                          sx={{
                            bgcolor: alpha('#f59e0b', 0.1),
                            color: '#f59e0b',
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </Box>
                  </Box>

                  {inscripcion.verificado_por_username && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        VERIFICADO POR
                      </Typography>
                      <Typography variant="body2">
                        {inscripcion.verificado_por_username}
                      </Typography>
                      {inscripcion.fecha_verificacion && (
                        <Typography variant="caption" color="text.secondary">
                          el {formatFechaCorta(inscripcion.fecha_verificacion)}
                        </Typography>
                      )}
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          {/* Observaciones y Estados */}
          {(inscripcion.observaciones || inscripcion.motivo_rechazo) && (
            <Grid size={{xs:12}}>
              <Card
                sx={{
                  borderRadius: '20px',
                  background: isDark
                    ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
                    : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
                  backdropFilter: 'blur(20px)',
                  border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <Avatar
                      sx={{
                        bgcolor: alpha('#6b7280', 0.1),
                        color: '#6b7280',
                      }}
                    >
                      <Description />
                    </Avatar>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Notas Adicionales
                    </Typography>
                  </Box>

                  <Stack spacing={2}>
                    {inscripcion.observaciones && (
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          OBSERVACIONES
                        </Typography>
                        <Typography variant="body2">{inscripcion.observaciones}</Typography>
                      </Box>
                    )}

                    {inscripcion.motivo_rechazo && (
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#ef4444' }}>
                          MOTIVO DE RECHAZO
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#ef4444' }}>
                          {inscripcion.motivo_rechazo}
                        </Typography>
                      </Box>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Información de Registro */}
          <Grid size={{xs:12}}>
            <Card
              sx={{
                borderRadius: '20px',
                background: isDark
                  ? alpha('#fff', 0.03)
                  : alpha('#000', 0.02),
                border: `1px solid ${isDark ? alpha('#fff', 0.05) : alpha('#000', 0.05)}`,
              }}
            >
              <CardContent sx={{ p: 2 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      FECHA DE INSCRIPCIÓN
                    </Typography>
                    <Typography variant="body2">
                      {formatFecha(inscripcion.created_at)}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      ÚLTIMA ACTUALIZACIÓN
                    </Typography>
                    <Typography variant="body2">
                      {formatFecha(inscripcion.updated_at)}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Dialog de Cambio de Estado */}
      <Dialog
        open={estadoDialogOpen}
        onClose={() => {
          if (!isCambiandoEstado) setEstadoDialogOpen(false);
        }}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: modalPaperSx }}
      >
        <VacacionalModalHeader
          eyebrow={`Inscripción · ${inscripcion.codigo_inscripcion}`}
          title="Cambiar estado"
          icon={<Edit />}
          onClose={() => setEstadoDialogOpen(false)}
          disabled={isCambiandoEstado}
        />
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Box
            sx={{
              mb: 2.5,
              p: 1.75,
              borderRadius: '12px',
              bgcolor: modalBgField,
              border: `1px solid ${modalBorderField}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            <Box>
              <Typography variant="body2" fontWeight={700}>
                {inscripcion?.nombres} {inscripcion?.apellido_paterno}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Estado actual: {getEstadoConfig(inscripcion?.estado || 'pendiente').label}
              </Typography>
            </Box>
            <Chip
              label={getEstadoConfig(inscripcion?.estado || 'pendiente').label}
              size="small"
              sx={{
                fontWeight: 700,
                bgcolor: alpha(getEstadoConfig(inscripcion?.estado || 'pendiente').color, 0.14),
                color: getEstadoConfig(inscripcion?.estado || 'pendiente').color,
                border: `1px solid ${alpha(getEstadoConfig(inscripcion?.estado || 'pendiente').color, 0.3)}`,
              }}
            />
          </Box>

          <Stack spacing={2.25}>
            <TextField
              select
              label="Nuevo Estado"
              fullWidth
              value={nuevoEstado}
              onChange={(e) => setNuevoEstado(e.target.value as EstadoInscripcionVacacional)}
              sx={modalFieldSx}
            >
              <MenuItem value="pendiente">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HourglassEmpty sx={{ fontSize: 18, color: '#f59e0b' }} />
                  <span>Pendiente - En espera de verificación</span>
                </Box>
              </MenuItem>
              <MenuItem value="pago_verificado">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircle sx={{ fontSize: 18, color: '#3b82f6' }} />
                  <span>Pago Verificado - Pago confirmado</span>
                </Box>
              </MenuItem>
              <MenuItem value="activo">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <School sx={{ fontSize: 18, color: '#10b981' }} />
                  <span>Activo - Cursando actualmente</span>
                </Box>
              </MenuItem>
              <MenuItem value="completado">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckCircle sx={{ fontSize: 18, color: '#8b5cf6' }} />
                  <span>Completado - Finalizó el curso</span>
                </Box>
              </MenuItem>
              <MenuItem value="retirado">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Cancel sx={{ fontSize: 18, color: '#6b7280' }} />
                  <span>Retirado - Abandonó el curso</span>
                </Box>
              </MenuItem>
              <MenuItem value="rechazado">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Cancel sx={{ fontSize: 18, color: '#ef4444' }} />
                  <span>Rechazado - Inscripción rechazada</span>
                </Box>
              </MenuItem>
              <MenuItem value="expirado">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <HourglassEmpty sx={{ fontSize: 18, color: '#9ca3af' }} />
                  <span>Expirado - Tiempo límite vencido</span>
                </Box>
              </MenuItem>
            </TextField>

            {nuevoEstado === 'rechazado' && (
              <TextField
                label="Motivo del Rechazo"
                fullWidth
                multiline
                rows={3}
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Especifique el motivo del rechazo..."
                required
                sx={modalFieldSx}
              />
            )}

            {/* Ayuda visual de flujo de estados */}
            <Box
              sx={{
                p: 1.75,
                borderRadius: '12px',
                background: alpha(modalBrand, 0.08),
                border: `1px solid ${alpha(modalBrand, 0.2)}`,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700, color: modalBrand, mb: 0.75, display: 'block' }}>
                Flujo recomendado
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                1. <strong>Pendiente</strong> → Inscripción recibida
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                2. <strong>Pago Verificado</strong> → Confirmar pago
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                3. <strong>Activo</strong> → Estudiante cursando
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                4. <strong>Completado</strong> → Finalizó exitosamente
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <VacacionalModalFooter>
          <Button
            onClick={() => setEstadoDialogOpen(false)}
            disabled={isCambiandoEstado}
            sx={modalCancelBtnSx}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleCambiarEstado}
            variant="contained"
            disabled={isCambiandoEstado || (nuevoEstado === 'rechazado' && !motivoRechazo.trim())}
            startIcon={
              isCambiandoEstado ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <CheckCircle sx={{ fontSize: 18 }} />
              )
            }
            sx={modalPrimaryBtnSx}
          >
            {isCambiandoEstado ? 'Cambiando...' : 'Guardar estado'}
          </Button>
        </VacacionalModalFooter>
      </Dialog>

      {/* Dialog para ver comprobante completo */}
      <Dialog
        open={comprobanteDialogOpen}
        onClose={() => setComprobanteDialogOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: modalPaperSx }}
      >
        <VacacionalModalHeader
          eyebrow={inscripcion.numero_referencia ? `Referencia · N° ${inscripcion.numero_referencia}` : 'Verificación de pago'}
          title="Comprobante de pago"
          icon={<ReceiptLong />}
          onClose={() => setComprobanteDialogOpen(false)}
          rightExtra={
            inscripcion.comprobante_pago_url ? (
              <Button
                component="a"
                href={inscripcion.comprobante_pago_url}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                endIcon={<OpenInNew sx={{ fontSize: 15 }} />}
                sx={{
                  borderRadius: '9px',
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: modalBrand,
                  border: `1px solid ${alpha(modalBrand, 0.3)}`,
                  px: 1.5,
                  height: 32,
                  '&:hover': {
                    background: alpha(modalBrand, 0.1),
                    borderColor: modalBrand,
                  },
                }}
              >
                Abrir
              </Button>
            ) : undefined
          }
        />
        <DialogContent sx={{ textAlign: 'center', p: 3 }}>
          {inscripcion.comprobante_pago_url && (
            <Box
              sx={{
                p: 1.5,
                borderRadius: '14px',
                bgcolor: modalBgField,
                border: `1px solid ${modalBorderField}`,
                display: 'inline-flex',
                justifyContent: 'center',
                maxWidth: '100%',
              }}
            >
              <Box
                component="img"
                src={inscripcion.comprobante_pago_url}
                alt="Comprobante de pago completo"
                sx={{
                  maxWidth: '100%',
                  maxHeight: '68vh',
                  objectFit: 'contain',
                  borderRadius: '10px',
                }}
              />
            </Box>
          )}
        </DialogContent>
        <VacacionalModalFooter>
          <Button onClick={() => setComprobanteDialogOpen(false)} sx={modalCancelBtnSx}>
            Cerrar
          </Button>
        </VacacionalModalFooter>
      </Dialog>
    </Box>
  );
};

export default InscripcionDetalle;