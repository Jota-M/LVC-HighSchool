"use client";
import React, { useState, useEffect, Suspense } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Paper,
  Alert,
  Chip,
  Stack,
  Divider,
  useTheme,
  alpha,
  CardMedia,
  Skeleton,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  CircularProgress,
} from "@mui/material";
import {
  ArrowBack,
  CheckCircle,
  School,
  Person,
  Payment,
  QrCode2,
  KeyboardArrowRight,
  Star,
  CalendarMonth,
  AccessTime,
  Savings,
  LocalOffer,
  EventSeat,
  AttachMoney,
  LocationOn,
  Description,
  Phone,
  Email,
  FamilyRestroom,
  Info,
  Download,
  Refresh,
  Verified,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { useRouter, useSearchParams } from "next/navigation";
import { useSnackbar } from "notistack";
import {
  usePaqueteVacacional,
  useCursosPublicos,
  usePeriodoActivo,
  useCursoPublico,
  useInscripcionesVacacionales,
  useEstadoQRVacacional,
  useInscripcionPDF,
} from "@/hooks/useCursosVacacionales";
import { InscripcionGrupalResponse, QRVacacionalData } from "@/types/cursoVacacionalTypes";
import { verificarCruceHorarioCursos } from "@/utils/cursoVacacionalHelpers";
import Navbar from "../../login/Header";

// Animaciones
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulseQr = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

const slideIn = keyframes`
  from { transform: translateX(-20px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

function InscripcionContent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  // Detectar tipo de inscripción
  const paqueteId = searchParams.get("paquete");
  const cursoId = searchParams.get("curso");
  const esPaquete = !!paqueteId;
  const esIndividual = !!cursoId;

  // Hooks
  const { paquete, isLoading: loadingPaquete } = usePaqueteVacacional(
    paqueteId ? parseInt(paqueteId) : null
  );
  const { curso: cursoIndividual, isLoading: loadingCurso } = useCursoPublico(
    cursoId ? parseInt(cursoId) : null
  );
  const { periodo } = usePeriodoActivo();
  const { cursos, isLoading: loadingCursos } = useCursosPublicos(
    periodo?.id && esPaquete
      ? {
          periodo_vacacional_id: periodo.id,
          activo: true,
          con_cupos: true,
          limit: 100,
        }
      : {},
    { enabled: !!periodo?.id && esPaquete }
  );
  const { inscribirPublicoAsync, regenerarQR, isInscribiendo, isRegenerandoQR } =
    useInscripcionesVacacionales();
  const { descargarPDFPublico, isDownloading } = useInscripcionPDF();

  // Estados
  const [activeStep, setActiveStep] = useState(0);
  const [inscripcionCreada, setInscripcionCreada] = useState<InscripcionGrupalResponse | null>(null);
  const [qrActual, setQrActual] = useState<QRVacacionalData | null>(null);
  const [tiempoRestante, setTiempoRestante] = useState<number>(30 * 60);
  const [cursosSeleccionados, setCursosSeleccionados] = useState<number[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { estadoQR, refetch: refetchEstadoQR } = useEstadoQRVacacional(
    inscripcionCreada?.codigo_grupo || null,
    !!inscripcionCreada
  );

  const pagadoConfirmado = estadoQR?.estado === "PAGADO";
  const qrExpirado =
    estadoQR?.estado === "EXPIRADO" ||
    estadoQR?.estado === "CANCELADO" ||
    (!!qrActual && tiempoRestante <= 0 && !pagadoConfirmado);

  useEffect(() => {
    if (!qrActual?.qr_expiracion || pagadoConfirmado) return;
    const calcular = () => {
      const diff = Math.max(
        0,
        Math.floor((new Date(qrActual.qr_expiracion).getTime() - Date.now()) / 1000)
      );
      setTiempoRestante(diff);
    };
    calcular();
    const timer = setInterval(calcular, 1000);
    return () => clearInterval(timer);
  }, [qrActual?.qr_expiracion, pagadoConfirmado]);

  const [formData, setFormData] = useState({
    nombres: "",
    apellido_paterno: "",
    apellido_materno: "",
    fecha_nacimiento: "",
    ci: "",
    genero: "masculino",
    telefono: "",
    email: "",
    nombre_tutor: "",
    telefono_tutor: "",
    email_tutor: "",
    parentesco_tutor: "padre",
    monto_pagado: 0,
  });

  // Si es individual, pre-seleccionar el curso
  useEffect(() => {
    if (esIndividual && cursoId) {
      setCursosSeleccionados([parseInt(cursoId)]);
    }
  }, [esIndividual, cursoId]);

  // Actualizar monto según el tipo
  useEffect(() => {
    if (esPaquete && paquete) {
      setFormData((prev) => ({ ...prev, monto_pagado: paquete.precio }));
    } else if (esIndividual && cursoIndividual) {
      setFormData((prev) => ({ ...prev, monto_pagado: cursoIndividual.costo }));
    }
  }, [esPaquete, esIndividual, paquete, cursoIndividual]);

  // Validar que se especificó paquete o curso
  useEffect(() => {
    if (!paqueteId && !cursoId) {
      enqueueSnackbar("No se especificó paquete ni curso", { variant: "error" });
      router.push("/cursos-vacacionales");
    }
  }, [paqueteId, cursoId, router, enqueueSnackbar]);

  const handleCursoToggle = (cursoIdToggle: number) => {
    if (cursosSeleccionados.includes(cursoIdToggle)) {
      setCursosSeleccionados((prev) => prev.filter((id) => id !== cursoIdToggle));
      return;
    }

    if (paquete && cursosSeleccionados.length >= paquete.cantidad_cursos) {
      enqueueSnackbar(
        `Solo puedes seleccionar ${paquete.cantidad_cursos} curso(s)`,
        { variant: "warning" }
      );
      return;
    }

    const cursoNuevo = cursos.find((c) => c.id === cursoIdToggle);
    if (cursoNuevo) {
      const conflicto = cursos
        .filter((c) => cursosSeleccionados.includes(c.id))
        .map((c) => ({ curso: c, cruce: verificarCruceHorarioCursos(cursoNuevo, c) }))
        .find((item) => item.cruce !== null);

      if (conflicto && conflicto.cruce) {
        enqueueSnackbar(
          `El horario de "${cursoNuevo.nombre}" se cruza con "${conflicto.curso.nombre}" (${conflicto.cruce.diasComunes.join(", ")})`,
          { variant: "warning" }
        );
        return;
      }
    }

    setCursosSeleccionados((prev) => [...prev, cursoIdToggle]);
  };

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    // Step 0: Selección de cursos (solo para paquetes)
    if (step === 0 && esPaquete) {
      if (!paquete) return false;
      if (cursosSeleccionados.length !== paquete.cantidad_cursos) {
        enqueueSnackbar(
          `Debes seleccionar exactamente ${paquete.cantidad_cursos} curso(s)`,
          { variant: "error" }
        );
        return false;
      }
    }

    // Step 1 (paquete) o Step 0 (individual): Datos del estudiante Y tutor
    if ((esPaquete && step === 1) || (esIndividual && step === 0)) {
      if (!formData.nombres.trim()) newErrors.nombres = "Campo requerido";
      if (!formData.apellido_paterno.trim()) newErrors.apellido_paterno = "Campo requerido";
      if (!formData.fecha_nacimiento) newErrors.fecha_nacimiento = "Campo requerido";

      if (!formData.nombre_tutor.trim()) newErrors.nombre_tutor = "Campo requerido";
      if (!formData.telefono_tutor.trim()) newErrors.telefono_tutor = "Campo requerido";
      else if (formData.telefono_tutor.length < 7)
        newErrors.telefono_tutor = "Mínimo 7 dígitos";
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
      const resp = await inscribirPublicoAsync({
        cursos: cursosSeleccionados,
        paquete_id: paquete?.id || undefined,
        nombres: formData.nombres,
        apellido_paterno: formData.apellido_paterno,
        apellido_materno: formData.apellido_materno || undefined,
        fecha_nacimiento: formData.fecha_nacimiento,
        ci: formData.ci || undefined,
        genero: formData.genero as any,
        telefono: formData.telefono || undefined,
        email: formData.email || undefined,
        nombre_tutor: formData.nombre_tutor,
        telefono_tutor: formData.telefono_tutor,
        email_tutor: formData.email_tutor || undefined,
        parentesco_tutor: formData.parentesco_tutor || undefined,
        metodo_pago: "qr",
      });

      setInscripcionCreada(resp);
      setQrActual(resp.qr || null);
    } catch (error: any) {
      console.error("Error al inscribirse:", error);
    }
  };

  const handleDescargarQR = () => {
    if (!qrActual?.imagenQr || !inscripcionCreada) return;
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${qrActual.imagenQr}`;
    link.download = `qr-vacacional-${inscripcionCreada.codigo_grupo}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRegenerarQR = async () => {
    if (!inscripcionCreada) return;
    try {
      const res = await regenerarQR(inscripcionCreada.codigo_grupo);
      setQrActual(res.qr);
      await refetchEstadoQR();
    } catch (error: any) {
      console.error("Error al regenerar QR:", error);
    }
  };

  const formatTiempo = (segundos: number) => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (loadingPaquete || loadingCursos || loadingCurso) {
    return (
      <Container maxWidth="xl" sx={{ py: 8 }}>
        <Skeleton variant="rectangular" height={600} sx={{ borderRadius: 4 }} />
      </Container>
    );
  }

  if (esPaquete && !paquete) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error">Paquete no encontrado</Alert>
      </Container>
    );
  }

  if (esIndividual && !cursoIndividual) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error">Curso no encontrado</Alert>
      </Container>
    );
  }

  if (inscripcionCreada && pagadoConfirmado) {
    const idPrincipal =
      estadoQR?.inscripcion_id_principal || inscripcionCreada.inscripciones[0]?.id;

    return (
      <>
        <Navbar />
        <Container maxWidth="md" sx={{ py: 14 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 4, md: 7 },
              textAlign: "center",
              borderRadius: 4,
              background: isDark
                ? `linear-gradient(135deg, ${alpha("#10b981", 0.12)}, ${alpha("#059669", 0.12)})`
                : `linear-gradient(135deg, ${alpha("#d1fae5", 1)}, ${alpha("#a7f3d0", 1)})`,
              border: `2px solid ${isDark ? "#10b981" : "#059669"}`,
              animation: `${fadeIn} 0.6s ease-out`,
            }}
          >
            <Verified
              sx={{
                fontSize: 110,
                color: "#10b981",
                mb: 2,
                animation: `${pulseQr} 2s infinite`,
              }}
            />
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 1.5, color: "#10b981" }}>
              ¡Pago e Inscripción Confirmados!
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2, maxWidth: 600, mx: "auto" }}>
              Tu pago vía QR SIP Banco BISA fue verificado automáticamente.
            </Typography>
            <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 4 }} flexWrap="wrap" useFlexGap>
              <Chip label={`Código: ${inscripcionCreada.codigo_grupo}`} color="success" sx={{ fontWeight: 700 }} />
              <Chip
                label={`Total Pagado: Bs. ${Number(inscripcionCreada.monto_pagado).toFixed(2)}`}
                variant="outlined"
                color="success"
                sx={{ fontWeight: 700 }}
              />
              {estadoQR?.numero_referencia && (
                <Chip
                  label={`Ref. Banco: ${estadoQR.numero_referencia}`}
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              )}
            </Stack>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} justifyContent="center">
              {idPrincipal && (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Download />}
                  disabled={isDownloading}
                  onClick={() => descargarPDFPublico(idPrincipal)}
                  sx={{
                    background: "linear-gradient(135deg, #10b981, #059669)",
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 700,
                    textTransform: "none",
                  }}
                >
                  {isDownloading ? "Descargando..." : "Descargar Comprobante PDF"}
                </Button>
              )}
              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push("/cursos-vacacionales")}
                sx={{ px: 4, py: 1.5, borderRadius: 3, fontWeight: 700, textTransform: "none" }}
              >
                Ver Más Cursos
              </Button>
            </Stack>
          </Paper>
        </Container>
      </>
    );
  }

  if (inscripcionCreada && qrActual) {
    return (
      <>
        <Navbar />
        <Container maxWidth="md" sx={{ py: 14 }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: 4,
              border: `1px solid ${isDark ? alpha("#fff", 0.12) : alpha("#000", 0.08)}`,
              background: isDark ? "#1a1f3a" : "#fff",
              animation: `${fadeIn} 0.5s ease-out`,
            }}
          >
            <Stack spacing={3} alignItems="center" textAlign="center">
              <Chip
                icon={<QrCode2 />}
                label="Pago con QR Simple — Banco BISA (SIP)"
                sx={{
                  background: "linear-gradient(135deg, #f59e0b, #d97706)",
                  color: "#fff",
                  fontWeight: 700,
                  px: 1,
                }}
              />

              <Box>
                <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
                  Escanea el QR para completar tu inscripción
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Código de grupo: <strong>{inscripcionCreada.codigo_grupo}</strong> •{" "}
                  {inscripcionCreada.total_cursos} curso(s)
                </Typography>
              </Box>

              <Typography variant="h3" sx={{ fontWeight: 900, color: "#f59e0b" }}>
                Bs. {Number(inscripcionCreada.monto_pagado).toFixed(2)}
              </Typography>

              {!qrExpirado ? (
                <>
                  <Chip
                    icon={<AccessTime />}
                    label={`Tiempo restante para pagar: ${formatTiempo(tiempoRestante)}`}
                    color={tiempoRestante < 300 ? "error" : "warning"}
                    variant="outlined"
                    sx={{ fontWeight: 700, fontSize: "0.95rem", px: 1 }}
                  />

                  <Box
                    sx={{
                      p: 2.5,
                      bgcolor: "#fff",
                      borderRadius: 3,
                      border: "4px solid #f59e0b",
                      boxShadow: "0 12px 32px rgba(245, 158, 11, 0.25)",
                      maxWidth: 300,
                      width: "100%",
                    }}
                  >
                    <img
                      src={`data:image/png;base64,${qrActual.imagenQr}`}
                      alt="QR SIP Banco BISA"
                      style={{ width: "100%", height: "auto", display: "block" }}
                    />
                  </Box>

                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <CircularProgress size={18} color="warning" />
                    <Typography variant="body2" color="text.secondary">
                      Esperando confirmación automática del banco...
                    </Typography>
                  </Stack>

                  <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <Button
                      variant="contained"
                      startIcon={<Download />}
                      onClick={handleDescargarQR}
                      sx={{
                        borderRadius: 2.5,
                        textTransform: "none",
                        fontWeight: 700,
                        background: "linear-gradient(135deg, #f59e0b, #d97706)",
                      }}
                    >
                      Descargar Imagen QR
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={() => refetchEstadoQR()}
                      sx={{ borderRadius: 2.5, textTransform: "none", fontWeight: 600 }}
                    >
                      Ya pagué, verificar ahora
                    </Button>
                  </Stack>
                </>
              ) : (
                <Alert severity="error" sx={{ width: "100%", borderRadius: 3, textAlign: "left" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    El tiempo del código QR ha expirado
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    {estadoQR?.estado === "EXPIRADO"
                      ? "La reserva de cupo venció por límite de tiempo (30 minutos). Vuelve a iniciar tu inscripción."
                      : "El código QR venció. Puedes intentar generar uno nuevo o volver a inscribirte."}
                  </Typography>
                  <Stack direction="row" spacing={2}>
                    {estadoQR?.estado !== "EXPIRADO" && (
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={<Refresh />}
                        disabled={isRegenerandoQR}
                        onClick={handleRegenerarQR}
                        sx={{ textTransform: "none", fontWeight: 700 }}
                      >
                        {isRegenerandoQR ? "Generando..." : "Generar nuevo QR"}
                      </Button>
                    )}
                    <Button
                      variant="outlined"
                      onClick={() => router.push("/cursos-vacacionales")}
                      sx={{ textTransform: "none", fontWeight: 600 }}
                    >
                      Volver a Cursos
                    </Button>
                  </Stack>
                </Alert>
              )}

              <Alert severity="info" sx={{ width: "100%", borderRadius: 2.5, textAlign: "left" }}>
                Abre la app de tu banco en Bolivia, selecciona <strong>Pago con QR</strong> y escanea la imagen.
                En cuanto se realice el pago, esta pantalla se actualizará automáticamente y podrás descargar tu comprobante.
              </Alert>
            </Stack>
          </Paper>
        </Container>
      </>
    );
  }

  const cursosSeleccionadosData = esPaquete
    ? cursos.filter((c) => cursosSeleccionados.includes(c.id))
    : cursoIndividual
    ? [cursoIndividual]
    : [];

  const cursoData = esIndividual ? cursoIndividual : null;

  // STEPS: Ya no hay paso manual de subir comprobante
  const steps = esPaquete
    ? ["Seleccionar Cursos", "Información Personal", "Confirmar y Pagar"]
    : ["Información Personal", "Confirmar y Pagar"];

  const textFieldStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: 2,
      transition: "all 0.3s",
      "&:hover": {
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: isDark ? "#667eea" : "#667eea",
        },
      },
      "&.Mui-focused": {
        "& .MuiOutlinedInput-notchedOutline": {
          borderWidth: "2px",
          borderColor: isDark ? "#667eea" : "#667eea",
        },
      },
    },
  };

  // Calcular progreso
  const progress = ((activeStep + 1) / steps.length) * 100;

  return (
    <Box sx={{ minHeight: "100vh", pb: 8, background: isDark ? "#0a0e27" : "#f8fafc" }}>
      {/* Header Mejorado */}
      <Navbar />
      <Box
        sx={{
          
          background: isDark
            ? "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
            : "linear-gradient(135deg, #0c4a6e 0%, #0369a1 100%)",
          mt: 15,
          py: 6,
          mb: 6,
        }}
      >
        <Container maxWidth="xl" sx={{ position: "relative", zIndex: 2}}>
          <Button
          color="secondary"
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => router.push("/cursos-vacacionales")}
            sx={{
              color: "secondary",
              p:2,
              mb: 3,
              fontWeight: 600,
              "&:hover": {
                background: alpha("#fff", 0.15),
              },
              textTransform: "none",
            }}
          >
            Volver a Cursos
          </Button>

          <Grid container spacing={4} alignItems="center">
            <Grid size={{xs:12, md:7}}>
              <Chip
                icon={esPaquete ? <Savings /> : <Star />}
                label={esPaquete ? "Paquete Promocional" : "Curso Individual"}
                sx={{
                  mb: 2,
                  background: "rgba(255, 255, 255, 0.2)",
                  backdropFilter: "blur(10px)",
                  color: "#fff",
                  fontWeight: 700,
                  border: "1px solid rgba(255, 255, 255, 0.3)",
                }}
              />
              <Typography
                variant="h2"
                sx={{
                  color: "#fff",
                  fontWeight: 900,
                  mb: 2,
                  fontSize: { xs: "2rem", md: "3rem" },
                  textShadow: "0 4px 20px rgba(0,0,0,0.2)",
                }}
              >
                {esPaquete ? paquete?.nombre : cursoIndividual?.nombre}
              </Typography>
              <Typography variant="h6" sx={{ color: "rgba(255,255,255,0.95)", mb: 3, lineHeight: 1.6 }}>
                {esPaquete
                  ? `Inscríbete en ${paquete?.cantidad_cursos} cursos y ahorra hasta un 30%`
                  : cursoIndividual?.descripcion}
              </Typography>

              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {esIndividual && (
                  <>
                    <Chip
                      icon={<EventSeat />}
                      label={`${cursoIndividual?.cupos_disponibles} cupos disponibles`}
                      sx={{
                        background: alpha("#fff", 0.2),
                        backdropFilter: "blur(10px)",
                        color: "#fff",
                        fontWeight: 600,
                        border: "1px solid rgba(255, 255, 255, 0.3)",
                      }}
                    />
                    {cursoIndividual?.dias_semana && (
                      <Chip
                        icon={<CalendarMonth />}
                        label={cursoIndividual?.dias_semana}
                        sx={{
                          background: alpha("#fff", 0.2),
                          backdropFilter: "blur(10px)",
                          color: "#fff",
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                        }}
                      />
                    )}
                    {cursoIndividual?.hora_inicio && (
                      <Chip
                        icon={<AccessTime />}
                        label={`${cursoIndividual.hora_inicio} - ${cursoIndividual.hora_fin}`}
                        sx={{
                          background: alpha("#fff", 0.2),
                          backdropFilter: "blur(10px)",
                          color: "#fff",
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                        }}
                      />
                    )}
                  </>
                )}
                {esPaquete && paquete && (
                  <Chip
                    icon={<School />}
                    label={`${paquete.cantidad_cursos} cursos incluidos`}
                    sx={{
                      background: alpha("#fff", 0.2),
                      backdropFilter: "blur(10px)",
                      color: "#fff",
                      fontWeight: 600,
                      border: "1px solid rgba(255, 255, 255, 0.3)",
                    }}
                  />
                )}
              </Stack>
            </Grid>

            <Grid size={{xs:12, md:5}}>
              {esIndividual && cursoIndividual?.foto_url ? (
                <Box
                  component="img"
                  src={cursoIndividual.foto_url}
                  alt={cursoIndividual.nombre}
                  sx={{
                    width: "100%",
                    height: 300,
                    objectFit: "cover",
                    borderRadius: 4,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
                    border: "3px solid rgba(255, 255, 255, 0.2)",
                  }}
                />
              ) : (
                <Paper
                  sx={{
                    height: 300,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 4,
                    background: alpha("#fff", 0.1),
                    backdropFilter: "blur(20px)",
                    border: "3px solid rgba(255, 255, 255, 0.2)",
                  }}
                >
                  {esPaquete ? (
                    <Savings sx={{ fontSize: 120, color: alpha("#fff", 0.4) }} />
                  ) : (
                    <School sx={{ fontSize: 120, color: alpha("#fff", 0.4) }} />
                  )}
                </Paper>
              )}
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Content */}
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          {/* Formulario de Inscripción */}
          <Grid size={{xs:12, md:8}}>
            <Paper
              elevation={0}
              sx={{
                p: 4,
                borderRadius: 4,
                border: `1px solid ${isDark ? alpha("#fff", 0.1) : alpha("#000", 0.08)}`,
                background: isDark ? "#1a1f3a" : "#fff",
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
                Formulario de Inscripción
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Completa todos los datos para finalizar tu inscripción
              </Typography>

              {/* Barra de Progreso */}
              <Box sx={{ mb: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Paso {activeStep + 1} de {steps.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {Math.round(progress)}% completado
                  </Typography>
                </Stack>
                <LinearProgress 
                  variant="determinate" 
                  value={progress} 
                  sx={{
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: isDark ? alpha("#fff", 0.1) : alpha("#000", 0.05),
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 4,
                      background: "linear-gradient(90deg, #667eea, #764ba2)",
                    }
                  }}
                />
              </Box>

              <Stepper 
                activeStep={activeStep} 
                sx={{ 
                  mb: 5,
                  '& .MuiStepLabel-label': {
                    fontWeight: 600,
                    display: { xs: 'none', sm: 'block' }
                  },
                  '& .MuiStepIcon-root': {
                    fontSize: '2rem',
                  },
                  '& .MuiStepIcon-root.Mui-active': {
                    color: '#667eea',
                  },
                  '& .MuiStepIcon-root.Mui-completed': {
                    color: '#10b981',
                  }
                }}
                orientation="horizontal"
              >
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Box sx={{ animation: `${fadeIn} 0.4s ease-out` }}>
                {/* Step 0: Selección de Cursos (solo paquetes) */}
                {activeStep === 0 && esPaquete && (
                  <Box>
                    <Alert severity="info" icon={<Info />} sx={{ mb: 4, borderRadius: 3 }}>
                      Selecciona <strong>{paquete?.cantidad_cursos}</strong> curso(s) de los disponibles
                      <Chip 
                        label={`${cursosSeleccionados.length}/${paquete?.cantidad_cursos}`}
                        size="small"
                        sx={{ ml: 2, fontWeight: 700 }}
                      />
                    </Alert>

                    <Grid container spacing={3}>
                      {cursos.map((curso) => {
                        const isSelected = cursosSeleccionados.includes(curso.id);
                        const isDisabled =
                          !isSelected &&
                          cursosSeleccionados.length >= (paquete?.cantidad_cursos ?? 0);

                        return (
                          <Grid size={{xs:12, sm:6, md:4}} key={curso.id}>
                            <Card
                              sx={{
                                height: "100%",
                                position: "relative",
                                cursor: isDisabled ? "not-allowed" : "pointer",
                                opacity: isDisabled ? 0.5 : 1,
                                border: isSelected
                                  ? `3px solid #10b981`
                                  : `2px solid ${isDark ? alpha("#fff", 0.1) : alpha("#000", 0.08)}`,
                                borderRadius: 3,
                                transition: "all 0.3s",
                                background: isDark ? "#0a0e27" : "#fff",
                                "&:hover": {
                                  transform: isDisabled ? "none" : "translateY(-4px)",
                                  boxShadow: isDisabled
                                    ? "none"
                                    : `0 8px 24px ${alpha(isSelected ? "#10b981" : "#667eea", 0.3)}`,
                                },
                              }}
                              onClick={() => !isDisabled && handleCursoToggle(curso.id)}
                            >
                              {isSelected && (
                                <Chip
                                  icon={<CheckCircle />}
                                  label="Seleccionado"
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 12,
                                    right: 12,
                                    zIndex: 2,
                                    fontWeight: 700,
                                    background: "#10b981",
                                    color: "#fff",
                                  }}
                                />
                              )}

                              <Box
                                sx={{
                                  height: 160,
                                  background: curso.foto_url
                                    ? "transparent"
                                    : `linear-gradient(135deg, #667eea, #764ba2)`,
                                  overflow: "hidden",
                                }}
                              >
                                {curso.foto_url ? (
                                  <CardMedia
                                    component="img"
                                    image={curso.foto_url}
                                    alt={curso.nombre}
                                    sx={{ height: "100%", objectFit: "cover" }}
                                  />
                                ) : (
                                  <Box
                                    sx={{
                                      height: "100%",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    <School sx={{ fontSize: 80, color: alpha("#fff", 0.4) }} />
                                  </Box>
                                )}
                              </Box>

                              <CardContent>
                                <Typography variant="h6" sx={{ fontWeight: 700, mb: 1.5, minHeight: 50 }}>
                                  {curso.nombre}
                                </Typography>

                                <Stack spacing={1}>
                                  {curso.dias_semana && (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                      <CalendarMonth sx={{ fontSize: 18, color: "#667eea" }} />
                                      <Typography variant="caption">{curso.dias_semana}</Typography>
                                    </Stack>
                                  )}
                                  {curso.hora_inicio && (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                      <AccessTime sx={{ fontSize: 18, color: "#10b981" }} />
                                      <Typography variant="caption">
                                        {curso.hora_inicio} - {curso.hora_fin}
                                      </Typography>
                                    </Stack>
                                  )}
                                  <Stack direction="row" spacing={1} alignItems="center">
                                    <EventSeat sx={{ fontSize: 18, color: "#f59e0b" }} />
                                    <Typography variant="caption">
                                      {curso.cupos_disponibles} cupos disponibles
                                    </Typography>
                                  </Stack>
                                </Stack>
                              </CardContent>
                            </Card>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Box>
                )}

                {/* Step 1 (paquetes) o Step 0 (individual): INFORMACIÓN PERSONAL UNIFICADA */}
                {((esPaquete && activeStep === 1) || (esIndividual && activeStep === 0)) && (
                  <Box>
                    {/* Datos del Estudiante */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        mb: 4,
                        borderRadius: 3,
                        background: isDark ? alpha("#667eea", 0.08) : alpha("#eff6ff", 1),
                        border: `2px solid ${isDark ? alpha("#667eea", 0.2) : "#bfdbfe"}`,
                        animation: `${slideIn} 0.4s ease-out`,
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                        <Avatar sx={{ background: "linear-gradient(135deg, #667eea, #764ba2)", width: 48, height: 48 }}>
                          <Person />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Datos del Estudiante
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Información personal del inscrito
                          </Typography>
                        </Box>
                      </Stack>

                      <Grid container spacing={3}>
                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Nombres *"
                            fullWidth
                            value={formData.nombres}
                            onChange={(e) => handleChange("nombres", e.target.value)}
                            error={!!errors.nombres}
                            helperText={errors.nombres}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Apellido Paterno *"
                            fullWidth
                            value={formData.apellido_paterno}
                            onChange={(e) => handleChange("apellido_paterno", e.target.value)}
                            error={!!errors.apellido_paterno}
                            helperText={errors.apellido_paterno}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Apellido Materno"
                            fullWidth
                            value={formData.apellido_materno}
                            onChange={(e) => handleChange("apellido_materno", e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Fecha de Nacimiento *"
                            type="date"
                            fullWidth
                            value={formData.fecha_nacimiento}
                            onChange={(e) => handleChange("fecha_nacimiento", e.target.value)}
                            error={!!errors.fecha_nacimiento}
                            helperText={errors.fecha_nacimiento}
                            InputLabelProps={{ shrink: true }}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="CI "
                            fullWidth
                            value={formData.ci}
                            onChange={(e) => handleChange("ci", e.target.value)}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Género"
                            fullWidth
                            select
                            value={formData.genero}
                            onChange={(e) => handleChange("genero", e.target.value)}
                            sx={textFieldStyle}
                            SelectProps={{ native: true }}
                          >
                            <option value="masculino">Masculino</option>
                            <option value="femenino">Femenino</option>
                            <option value="otro">Otro</option>
                          </TextField>
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Teléfono del Estudiante"
                            fullWidth
                            value={formData.telefono}
                            onChange={(e) => handleChange("telefono", e.target.value)}
                            placeholder="Opcional"
                            sx={textFieldStyle}
                          />
                        </Grid>
                      </Grid>
                    </Paper>

                    {/* Datos del Tutor/Responsable */}
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 3,
                        background: isDark ? alpha("#10b981", 0.08) : alpha("#d1fae5", 1),
                        border: `2px solid ${isDark ? alpha("#10b981", 0.2) : "#6ee7b7"}`,
                        animation: `${slideIn} 0.4s ease-out 0.1s both`,
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                        <Avatar sx={{ background: "linear-gradient(135deg, #10b981, #059669)", width: 48, height: 48 }}>
                          <FamilyRestroom />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            Datos del Tutor/Responsable
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Información del padre, madre o tutor legal
                          </Typography>
                        </Box>
                      </Stack>

                      <Grid container spacing={3}>
                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Nombre Completo del Tutor *"
                            fullWidth
                            value={formData.nombre_tutor}
                            onChange={(e) => handleChange("nombre_tutor", e.target.value)}
                            error={!!errors.nombre_tutor}
                            helperText={errors.nombre_tutor}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Parentesco"
                            fullWidth
                            select
                            value={formData.parentesco_tutor}
                            onChange={(e) => handleChange("parentesco_tutor", e.target.value)}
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

                        <Grid size={{xs:12, md:6}} >
                          <TextField
                            label="Teléfono del Tutor *"
                            fullWidth
                            value={formData.telefono_tutor}
                            onChange={(e) => handleChange("telefono_tutor", e.target.value)}
                            error={!!errors.telefono_tutor}
                            helperText={errors.telefono_tutor}
                            sx={textFieldStyle}
                          />
                        </Grid>

                        
                      </Grid>
                    </Paper>
                  </Box>
                )}

                {/* Step 2 (paquetes) o Step 1 (individual): Confirmación y Generación de QR */}
                {((esPaquete && activeStep === 2) || (esIndividual && activeStep === 1)) && (
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
                      <Avatar sx={{ background: "linear-gradient(135deg, #10b981, #059669)", width: 48, height: 48 }}>
                        <CheckCircle />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          Confirma tu Inscripción y Genera tu QR
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Revisa tus datos; al confirmar generaremos un QR único de Banco BISA (válido por 30 minutos)
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack spacing={3}>
                      {/* Cursos Seleccionados */}
                      {cursosSeleccionadosData.length > 0 && (
                        <Paper
                          sx={{
                            p: 3,
                            borderRadius: 3,
                            background: isDark ? alpha("#667eea", 0.1) : alpha("#e0e7ff", 1),
                            border: `2px solid ${isDark ? alpha("#667eea", 0.3) : "#c7d2fe"}`,
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                            <School sx={{ color: "#667eea", fontSize: 28 }} />
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#667eea" }}>
                              {esPaquete ? "Cursos Seleccionados" : "Curso"}
                            </Typography>
                          </Stack>
                          <Stack spacing={1.5}>
                            {cursosSeleccionadosData.map((curso) => (
                              <Box
                                key={curso.id}
                                sx={{
                                  p: 2,
                                  background: isDark ? alpha("#fff", 0.05) : alpha("#fff", 0.8),
                                  borderRadius: 2,
                                  border: `1px solid ${isDark ? alpha("#fff", 0.1) : alpha("#000", 0.05)}`,
                                }}
                              >
                                <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                                  {curso.nombre}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {curso.dias_semana} • {curso.hora_inicio} - {curso.hora_fin}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        </Paper>
                      )}

                      {/* Información del Estudiante */}
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          background: isDark ? alpha("#667eea", 0.1) : alpha("#eff6ff", 1),
                          border: `2px solid ${isDark ? alpha("#667eea", 0.3) : "#bfdbfe"}`,
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                          <Person sx={{ color: "#667eea", fontSize: 28 }} />
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#667eea" }}>
                            Información del Estudiante
                          </Typography>
                        </Stack>
                        <Grid container spacing={2}>
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Nombre Completo
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formData.nombres} {formData.apellido_paterno} {formData.apellido_materno}
                            </Typography>
                          </Grid>
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Fecha de Nacimiento
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {new Date(formData.fecha_nacimiento).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </Typography>
                          </Grid>
                          {formData.ci && (
                            <Grid size={{xs:12, md:6}} >
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                                CI / Documento
                              </Typography>
                              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                                {formData.ci}
                              </Typography>
                            </Grid>
                          )}
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Género
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formData.genero.charAt(0).toUpperCase() + formData.genero.slice(1)}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Paper>

                      {/* Información del Tutor */}
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          background: isDark ? alpha("#10b981", 0.1) : alpha("#d1fae5", 1),
                          border: `2px solid ${isDark ? alpha("#10b981", 0.3) : "#6ee7b7"}`,
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                          <FamilyRestroom sx={{ color: "#10b981", fontSize: 28 }} />
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#10b981" }}>
                            Información del Tutor
                          </Typography>
                        </Stack>
                        <Grid container spacing={2}>
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Nombre Completo
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formData.nombre_tutor}
                            </Typography>
                          </Grid>
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Teléfono
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formData.telefono_tutor}
                            </Typography>
                          </Grid>
                          <Grid size={{xs:12, md:6}} >
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              Parentesco
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 600 }}>
                              {formData.parentesco_tutor.charAt(0).toUpperCase() +
                                formData.parentesco_tutor.slice(1)}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Paper>

                      {/* Total a Pagar con QR SIP */}
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: 3,
                          background: isDark ? alpha("#f59e0b", 0.1) : alpha("#fef3c7", 1),
                          border: `2px solid ${isDark ? alpha("#f59e0b", 0.3) : "#fcd34d"}`,
                        }}
                      >
                        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <QrCode2 sx={{ color: "#f59e0b", fontSize: 32 }} />
                            <Box>
                              <Typography variant="subtitle1" sx={{ fontWeight: 700, color: "#f59e0b" }}>
                                Pago Automático con QR SIP (Banco BISA)
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Confirmación inmediata al escanear desde cualquier banco en Bolivia
                              </Typography>
                            </Box>
                          </Stack>
                          <Typography variant="h4" sx={{ fontWeight: 800, color: "#f59e0b" }}>
                            Bs. {Number(formData.monto_pagado || 0).toFixed(2)}
                          </Typography>
                        </Stack>
                      </Paper>

                      <Alert severity="info" sx={{ borderRadius: 3 }}>
                        Al hacer clic en <strong>Generar QR de Pago</strong>, reservaremos tus cupos por <strong>30 minutos</strong> para que completes el pago. No necesitas subir ningún comprobante.
                      </Alert>
                    </Stack>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 4 }} />

              {/* Botones de Navegación */}
              <Stack direction="row" justifyContent="space-between">
                <Button
                color="secondary"
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={handleBack}
                  disabled={activeStep === 0 || isInscribiendo}
                  sx={{
                    px: 3,
                    py: 1.5,
                    borderRadius: 2,
                    fontWeight: 600,
                    textTransform: "none",
                    borderColor: isDark ? alpha("#fff", 0.2) : alpha("#000", 0.2),
                  }}
                >
                  Atrás
                </Button>

                {activeStep < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    endIcon={<KeyboardArrowRight />}
                    onClick={handleNext}
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 600,
                      textTransform: "none",
                      background: "linear-gradient(135deg, #667eea, #764ba2)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #764ba2, #f093fb)",
                      },
                    }}
                  >
                    Siguiente
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    startIcon={<QrCode2 />}
                    onClick={handleSubmit}
                    disabled={isInscribiendo}
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      fontWeight: 600,
                      textTransform: "none",
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #059669, #047857)",
                      },
                    }}
                  >
                    {isInscribiendo ? "Generando QR..." : "Generar QR de Pago"}
                  </Button>
                )}
              </Stack>
            </Paper>
          </Grid>

          {/* Sidebar - Detalles y QR */}
          <Grid size={{xs:12, md:4}}>
            <Stack spacing={3}>
              {/* Resumen del Curso/Paquete */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: `1px solid ${isDark ? alpha("#fff", 0.1) : alpha("#000", 0.08)}`,
                  background: isDark ? "#1a1f3a" : "#fff",
                  position: "sticky",
                  top: 24,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                  {esPaquete ? "Resumen del Paquete" : "Resumen del Curso"}
                </Typography>

                <Stack spacing={2.5}>
                  <Box>
                    <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 1 }}>
                      <AttachMoney sx={{ color: "#f59e0b", fontSize: 24 }} />
                      <Typography variant="body2" color="text.secondary">
                        {esPaquete ? "Inversión Total" : "Precio"}
                      </Typography>
                    </Stack>
                    <Typography variant="h3" sx={{ fontWeight: 900, color: "#f59e0b", mb: 0.5 }}>
                      Bs. {esPaquete ? paquete?.precio : cursoIndividual?.costo}
                    </Typography>
                    {esPaquete && (
                      <Typography variant="caption" color="text.secondary">
                        {paquete?.cantidad_cursos ?? 0} cursos • Bs. {(
                          (paquete?.precio ?? 0) / (paquete?.cantidad_cursos || 1)
                        ).toFixed(2)} c/u
                      </Typography>
                    )}
                  </Box>

                  <Divider />

                  {esIndividual && cursoData && (
                    <List disablePadding>
                      {cursoData.dias_semana && (
                        <ListItem disablePadding sx={{ py: 1 }}>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <CalendarMonth sx={{ color: "#667eea" }} />
                          </ListItemIcon>
                          <ListItemText
                            primary="Días"
                            secondary={cursoData.dias_semana}
                            primaryTypographyProps={{ variant: "body2", color: "text.secondary" }}
                            secondaryTypographyProps={{ variant: "body1", fontWeight: 600 }}
                          />
                        </ListItem>
                      )}

                      {cursoData.hora_inicio && (
                        <ListItem disablePadding sx={{ py: 1 }}>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <AccessTime sx={{ color: "#10b981" }} />
                          </ListItemIcon>
                          <ListItemText
                            primary="Horario"
                            secondary={`${cursoData.hora_inicio} - ${cursoData.hora_fin}`}
                            primaryTypographyProps={{ variant: "body2", color: "text.secondary" }}
                            secondaryTypographyProps={{ variant: "body1", fontWeight: 600 }}
                          />
                        </ListItem>
                      )}

                      <ListItem disablePadding sx={{ py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <EventSeat sx={{ color: "#f59e0b" }} />
                        </ListItemIcon>
                        <ListItemText
                          primary="Cupos Disponibles"
                          secondary={`${cursoData.cupos_disponibles} de ${cursoData.cupos_totales}`}
                          primaryTypographyProps={{ variant: "body2", color: "text.secondary" }}
                          secondaryTypographyProps={{ variant: "body1", fontWeight: 600 }}
                        />
                      </ListItem>

                      {cursoData.aula && (
                        <ListItem disablePadding sx={{ py: 1 }}>
                          <ListItemIcon sx={{ minWidth: 40 }}>
                            <LocationOn sx={{ color: "#ef4444" }} />
                          </ListItemIcon>
                          <ListItemText
                            primary="Aula"
                            secondary={cursoData.aula}
                            primaryTypographyProps={{ variant: "body2", color: "text.secondary" }}
                            secondaryTypographyProps={{ variant: "body1", fontWeight: 600 }}
                          />
                        </ListItem>
                      )}
                    </List>
                  )}

                  {esPaquete && paquete && (() => {
                    const precioReferencia =
                      cursosSeleccionadosData.length === paquete.cantidad_cursos
                        ? cursosSeleccionadosData.reduce((acc, c) => acc + Number(c.costo || 0), 0)
                        : cursos.length > 0
                        ? (cursos.reduce((acc, c) => acc + Number(c.costo || 0), 0) / cursos.length) *
                          paquete.cantidad_cursos
                        : 0;
                    const ahorro = precioReferencia - Number(paquete.precio);
                    if (precioReferencia <= 0 || ahorro <= 0.01) return null;
                    const porcentaje = ((ahorro / precioReferencia) * 100).toFixed(0);
                    return (
                      <Alert severity="success" icon={<LocalOffer />} sx={{ borderRadius: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          ¡Ahorro de Bs. {ahorro.toFixed(2)}!
                        </Typography>
                        <Typography variant="caption">
                          {porcentaje}% de descuento frente al precio individual
                        </Typography>
                      </Alert>
                    );
                  })()}

                  {esIndividual && cursoData?.requisitos && (
                    <>
                      <Divider />
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
                          <Description sx={{ color: "#667eea", fontSize: 20 }} />
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>
                            Requisitos
                          </Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                          {cursoData.requisitos}
                        </Typography>
                      </Box>
                    </>
                  )}
                </Stack>
              </Paper>

              {/* Info Pago Digital SIP */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: `2px dashed ${isDark ? "#f59e0b" : "#d97706"}`,
                  background: isDark ? alpha("#f59e0b", 0.08) : alpha("#fef3c7", 1),
                  textAlign: "center",
                }}
              >
                <Chip
                  icon={<QrCode2 />}
                  label="Pago Automático SIP"
                  sx={{
                    mb: 2,
                    background: "linear-gradient(135deg, #f59e0b, #d97706)",
                    color: "#fff",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  Banco BISA — QR Simple
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Al finalizar el formulario se generará un código QR único por el monto exacto. No necesitas subir capturas ni enviar comprobantes; el sistema confirma tu inscripción al instante cuando pagas.
                </Typography>
              </Paper>

              {/* Información de Contacto */}
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  borderRadius: 4,
                  border: `1px solid ${isDark ? alpha("#fff", 0.1) : alpha("#000", 0.08)}`,
                  background: isDark ? alpha("#667eea", 0.08) : alpha("#eff6ff", 1),
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                  ¿Necesitas Ayuda?
                </Typography>

                <Stack spacing={2}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ background: "linear-gradient(135deg, #10b981, #059669)", width: 40, height: 40 }}>
                      <Phone sx={{ fontSize: 20 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        WhatsApp / Teléfono
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        +591 69624189
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ background: "linear-gradient(135deg, #667eea, #764ba2)", width: 40, height: 40 }}>
                      <Email sx={{ fontSize: 20 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Correo Electrónico
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.75rem" }}>
                        lavozdecristochighschool@gmail.com
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Typography variant="caption" color="text.secondary" sx={{ display: "block", textAlign: "center" }}>
                  Horario de atención: Lunes a Viernes de 8:00 AM a 6:00 PM
                </Typography>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

export default function InscripcionPage() {
  return (
    <Suspense
      fallback={
        <Container maxWidth="lg" sx={{ py: 8 }}>
          <Skeleton variant="rectangular" height={600} sx={{ borderRadius: 4 }} />
        </Container>
      }
    >
      <InscripcionContent />
    </Suspense>
  );
}