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
  useMediaQuery,
  alpha,
  CardMedia,
  Skeleton,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Fade,
} from "@mui/material";
import {
  ArrowBack,
  ArrowForward,
  CheckCircle,
  School,
  Person,
  QrCode2,
  Star,
  CalendarMonth,
  AccessTime,
  Savings,
  LocalOffer,
  EventSeat,
  LocationOn,
  Description,
  Phone,
  Email,
  FamilyRestroom,
  Info,
  Download,
  Refresh,
  Verified,
  MenuBook,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { useRouter, useSearchParams } from "next/navigation";
import { useSnackbar } from "notistack";
import "@fontsource/roboto";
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
import Navbar from "../Navbar";
import Footer from "../../components/HomePage/Footer";

// ─── Animaciones ──────────────────────────────────────────────────────────────
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const pulseQr = keyframes`
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
`;

// ─── Stepper estilo PreInscripcion ────────────────────────────────────────────
interface StepItem {
  label: string;
  icon: React.ElementType;
  color: string;
}

function VacacionalStepper({
  activeStep,
  steps,
}: {
  activeStep: number;
  steps: StepItem[];
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const current = steps[activeStep] || steps[0];

  return (
    <Box>
      <Box sx={{ mb: 3, textAlign: "center" }}>
        <Typography
          variant={isMobile ? "h5" : "h4"}
          fontWeight={800}
          sx={{
            fontFamily: "'Montserrat', sans-serif",
            color: current.color,
            mb: 0.5,
          }}
        >
          Paso {activeStep + 1} de {steps.length}
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          fontWeight={600}
          sx={{ fontFamily: "'Montserrat', sans-serif" }}
        >
          {current.label}
        </Typography>
      </Box>

      <Stepper
        activeStep={activeStep}
        alternativeLabel
        sx={{
          "& .MuiStepConnector-line": {
            display: "none",
          },
        }}
      >
        {steps.map((step, index) => {
          const isActive = index === activeStep;
          const isCompleted = index < activeStep;
          const StepIcon = step.icon;

          return (
            <Step key={step.label}>
              <StepLabel
                sx={{
                  "& .MuiStepLabel-label": {
                    fontFamily: "'Montserrat', sans-serif",
                    color: isCompleted
                      ? step.color
                      : isActive
                      ? theme.palette.text.primary
                      : theme.palette.text.secondary,
                    fontWeight: isActive || isCompleted ? 700 : 500,
                    fontSize: isMobile ? "0.75rem" : "0.875rem",
                  },
                }}
                StepIconComponent={() => (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: isMobile ? 48 : 56,
                      height: isMobile ? 48 : 56,
                      borderRadius: "50%",
                      background: isActive
                        ? `linear-gradient(135deg, ${step.color}, ${step.color}dd)`
                        : isCompleted
                        ? `${step.color}20`
                        : isDark
                        ? "#334155"
                        : "#e2e8f0",
                      color: isActive
                        ? "#fff"
                        : isCompleted
                        ? step.color
                        : theme.palette.text.disabled,
                      border: isActive
                        ? `3px solid ${step.color}`
                        : isCompleted
                        ? `2px solid ${step.color}40`
                        : `2px solid ${isDark ? "#475569" : "#cbd5e1"}`,
                      boxShadow: isActive ? `0 8px 25px ${step.color}40` : "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <StepIcon sx={{ fontSize: isMobile ? 22 : 26 }} />
                  </Box>
                )}
              >
                {step.label}
              </StepLabel>
            </Step>
          );
        })}
      </Stepper>
    </Box>
  );
}

// ─── Contenido Principal del Formulario ───────────────────────────────────────
function InscripcionContent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const paqueteId = searchParams.get("paquete");
  const cursoId = searchParams.get("curso");
  const esPaquete = !!paqueteId;
  const esIndividual = !!cursoId;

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

  const [activeStep, setActiveStep] = useState(0);
  const [inscripcionCreada, setInscripcionCreada] =
    useState<InscripcionGrupalResponse | null>(null);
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

  useEffect(() => {
    if (esIndividual && cursoId) {
      setCursosSeleccionados([parseInt(cursoId)]);
    }
  }, [esIndividual, cursoId]);

  useEffect(() => {
    if (esPaquete && paquete) {
      setFormData((prev) => ({ ...prev, monto_pagado: paquete.precio }));
    } else if (esIndividual && cursoIndividual) {
      setFormData((prev) => ({ ...prev, monto_pagado: cursoIndividual.costo }));
    }
  }, [esPaquete, esIndividual, paquete, cursoIndividual]);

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
      enqueueSnackbar(`Solo puedes seleccionar ${paquete.cantidad_cursos} curso(s)`, {
        variant: "warning",
      });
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
          `El horario de "${cursoNuevo.nombre}" se cruza con "${
            conflicto.curso.nombre
          }" (${conflicto.cruce.diasComunes.join(", ")})`,
          { variant: "warning" }
        );
        return;
      }
    }

    setCursosSeleccionados((prev) => [...prev, cursoIdToggle]);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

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

    if ((esPaquete && step === 1) || (esIndividual && step === 0)) {
      if (!formData.nombres.trim()) newErrors.nombres = "Campo requerido";
      if (!formData.apellido_paterno.trim())
        newErrors.apellido_paterno = "Campo requerido";
      if (!formData.fecha_nacimiento)
        newErrors.fecha_nacimiento = "Campo requerido";

      if (!formData.nombre_tutor.trim()) newErrors.nombre_tutor = "Campo requerido";
      if (!formData.telefono_tutor.trim())
        newErrors.telefono_tutor = "Campo requerido";
      else if (formData.telefono_tutor.length < 7)
        newErrors.telefono_tutor = "Mínimo 7 dígitos";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
        genero: formData.genero as "masculino" | "femenino" | "otro",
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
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
    } catch (error) {
      console.error("Error al regenerar QR:", error);
    }
  };

  const formatTiempo = (segundos: number) => {
    const mins = Math.floor(segundos / 60);
    const secs = segundos % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Estilos compartidos estilo PreInscripcion
  const pageBackground = isDark
    ? "linear-gradient(135deg, #010c17 0%, #090B26 50%, #010c17 100%)"
    : "linear-gradient(135deg, #fdfcfb 0%, #f0f7ff 50%, #fdfcfb 100%)";

  const paperStyle = {
    p: { xs: 2.5, md: 4.5 },
    borderRadius: "24px",
    backgroundColor: isDark ? "rgba(15, 23, 42, 0.75)" : "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(20px)",
    border: isDark ? "1px solid rgba(255, 255, 255, 0.1)" : "1px solid rgba(1, 87, 155, 0.1)",
    boxShadow: isDark
      ? "0 20px 60px rgba(0, 0, 0, 0.5)"
      : "0 20px 60px rgba(1, 87, 155, 0.1)",
  };

  const textFieldStyle = {
    "& .MuiOutlinedInput-root": {
      borderRadius: "12px",
      transition: "all 0.25s ease",
      "&:hover .MuiOutlinedInput-notchedOutline": {
        borderColor: isDark ? "#facc15" : "#0288d1",
      },
      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        borderWidth: "2px",
        borderColor: isDark ? "#facc15" : "#01579b",
      },
    },
  };

  const buttonStyle = {
    fontFamily: "'Montserrat', sans-serif",
    borderRadius: "12px",
    textTransform: "none" as const,
    fontWeight: 700,
    px: 3.5,
    py: 1.4,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    "&:hover": {
      transform: "translateY(-2px)",
    },
  };

  const priceColor = isDark ? "#facc15" : "#01579b";

  if (loadingPaquete || loadingCursos || loadingCurso) {
    return (
      <Box sx={{ minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ pt: { xs: 16, md: 20 }, pb: 10 }}>
          <Skeleton variant="rectangular" height={180} sx={{ borderRadius: "24px", mb: 4 }} />
          <Skeleton variant="rectangular" height={500} sx={{ borderRadius: "24px" }} />
        </Container>
      </Box>
    );
  }

  if (esPaquete && !paquete) {
    return (
      <Box sx={{ minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ pt: 18, pb: 10 }}>
          <Alert severity="error" sx={{ borderRadius: "16px" }}>
            Paquete no encontrado
          </Alert>
        </Container>
      </Box>
    );
  }

  if (esIndividual && !cursoIndividual) {
    return (
      <Box sx={{ minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ pt: 18, pb: 10 }}>
          <Alert severity="error" sx={{ borderRadius: "16px" }}>
            Curso no encontrado
          </Alert>
        </Container>
      </Box>
    );
  }

  // Pantalla de Pago Confirmado
  if (inscripcionCreada && pagadoConfirmado) {
    const idPrincipal =
      estadoQR?.inscripcion_id_principal || inscripcionCreada.inscripciones[0]?.id;

    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: pageBackground,
        }}
      >
        <Navbar subtitle="Inscripción Completada" />
        <Container maxWidth="md" sx={{ flex: 1, pt: { xs: 16, md: 20 }, pb: 12 }}>
          <Paper
            elevation={0}
            sx={{
              ...paperStyle,
              p: { xs: 4, md: 6 },
              textAlign: "center",
              border: "2px solid #10b981",
              animation: `${fadeIn} 0.6s ease-out`,
            }}
          >
            <Verified
              sx={{
                fontSize: 96,
                color: "#10b981",
                mb: 2,
                animation: `${pulseQr} 2s infinite`,
              }}
            />
            <Typography
              variant="h3"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                mb: 1.5,
                color: "#10b981",
                fontSize: { xs: "1.8rem", md: "2.4rem" },
              }}
            >
              ¡Pago e Inscripción Confirmados!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 560, mx: "auto" }}>
              Tu pago vía QR SIP Banco BISA fue verificado automáticamente.
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              justifyContent="center"
              sx={{ mb: 4 }}
              flexWrap="wrap"
              useFlexGap
            >
              <Chip
                label={`Código: ${inscripcionCreada.codigo_grupo}`}
                color="success"
                sx={{ fontWeight: 700 }}
              />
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
                    ...buttonStyle,
                    background: "linear-gradient(135deg, #10b981, #059669)",
                    color: "#fff",
                  }}
                >
                  {isDownloading ? "Descargando..." : "Descargar Comprobante PDF"}
                </Button>
              )}
              <Button
                variant="outlined"
                size="large"
                onClick={() => router.push("/cursos-vacacionales")}
                sx={buttonStyle}
              >
                Ver Más Cursos
              </Button>
            </Stack>
          </Paper>
        </Container>
        <Footer />
      </Box>
    );
  }

  // Pantalla de QR Pendiente
  if (inscripcionCreada && qrActual) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: pageBackground,
        }}
      >
        <Navbar subtitle="Pago con QR" />
        <Container maxWidth="md" sx={{ flex: 1, pt: { xs: 16, md: 20 }, pb: 12 }}>
          <Paper
            elevation={0}
            sx={{
              ...paperStyle,
              p: { xs: 3, md: 5 },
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
                <Typography
                  variant="h4"
                  sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 0.5 }}
                >
                  Escanea el QR para completar tu inscripción
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Código de grupo: <strong>{inscripcionCreada.codigo_grupo}</strong> •{" "}
                  {inscripcionCreada.total_cursos} curso(s)
                </Typography>
              </Box>

              <Typography
                variant="h3"
                sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, color: priceColor }}
              >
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
                      borderRadius: "20px",
                      border: "4px solid #facc15",
                      boxShadow: "0 12px 32px rgba(250, 204, 21, 0.25)",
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
                        ...buttonStyle,
                        bgcolor: "#facc15",
                        color: "#111827",
                        "&:hover": { bgcolor: "#f59e0b", transform: "translateY(-2px)" },
                      }}
                    >
                      Descargar Imagen QR
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Refresh />}
                      onClick={() => refetchEstadoQR()}
                      sx={buttonStyle}
                    >
                      Ya pagué, verificar ahora
                    </Button>
                  </Stack>
                </>
              ) : (
                <Alert severity="error" sx={{ width: "100%", borderRadius: "16px", textAlign: "left" }}>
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

              <Alert severity="info" sx={{ width: "100%", borderRadius: "14px", textAlign: "left" }}>
                Abre la app de tu banco en Bolivia, selecciona <strong>Pago con QR</strong> y escanea
                la imagen. En cuanto se realice el pago, esta pantalla se actualizará
                automáticamente y podrás descargar tu comprobante.
              </Alert>
            </Stack>
          </Paper>
        </Container>
        <Footer />
      </Box>
    );
  }

  const cursosSeleccionadosData = esPaquete
    ? cursos.filter((c) => cursosSeleccionados.includes(c.id))
    : cursoIndividual
    ? [cursoIndividual]
    : [];

  const cursoData = esIndividual ? cursoIndividual : null;

  const steps: StepItem[] = esPaquete
    ? [
        { label: "Seleccionar Cursos", icon: MenuBook, color: "#0288d1" },
        { label: "Estudiante y Tutor", icon: Person, color: "#10b981" },
        { label: "Confirmar y Pagar", icon: CheckCircle, color: "#f59e0b" },
      ]
    : [
        { label: "Estudiante y Tutor", icon: Person, color: "#0288d1" },
        { label: "Confirmar y Pagar", icon: CheckCircle, color: "#10b981" },
      ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: pageBackground,
        color: isDark ? "#ffffff" : "#0f172a",
        position: "relative",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap"
        rel="stylesheet"
      />

      <Navbar subtitle="Inscripción en Línea" />

      {/* Resplandor radial superior */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "420px",
          background: isDark
            ? "radial-gradient(ellipse at top, rgba(1, 87, 155, 0.18), transparent 70%)"
            : "radial-gradient(ellipse at top, rgba(1, 87, 155, 0.08), transparent 70%)",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      <Container
        maxWidth="lg"
        sx={{ flex: 1, position: "relative", zIndex: 1, pt: { xs: 15, md: 18 }, pb: 10 }}
      >
        {/* Botón volver + Encabezado centrado estilo PreInscripcion */}
        <Box sx={{ mb: 4 }}>
          <Button
            variant="text"
            startIcon={<ArrowBack />}
            onClick={() => router.push("/cursos-vacacionales")}
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 700,
              textTransform: "none",
              color: isDark ? "#facc15" : "#01579b",
              mb: 2,
              "&:hover": { bgcolor: alpha(isDark ? "#facc15" : "#01579b", 0.08) },
            }}
          >
            Volver a Cursos Vacacionales
          </Button>

          <Box sx={{ textAlign: "center" }}>
            <Chip
              icon={esPaquete ? <Savings /> : <Star />}
              label={esPaquete ? "INSCRIPCIÓN POR PAQUETE" : "INSCRIPCIÓN INDIVIDUAL"}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 800,
                fontSize: "0.75rem",
                letterSpacing: "0.08em",
                mb: 1.5,
                bgcolor: isDark ? "rgba(250, 204, 21, 0.12)" : "rgba(1, 87, 155, 0.08)",
                color: isDark ? "#facc15" : "#01579b",
                border: `1px solid ${
                  isDark ? "rgba(250, 204, 21, 0.3)" : "rgba(1, 87, 155, 0.2)"
                }`,
              }}
            />

            <Typography
              variant="h3"
              fontWeight={900}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                background: isDark
                  ? "linear-gradient(135deg, #facc15 0%, #f59e0b 100%)"
                  : "linear-gradient(135deg, #0288d1 0%, #01579b 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                mb: 1,
                fontSize: { xs: "1.8rem", md: "2.5rem" },
              }}
            >
              {esPaquete ? paquete?.nombre : cursoIndividual?.nombre}
            </Typography>

            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ fontFamily: "'Montserrat', sans-serif", maxWidth: 640, mx: "auto" }}
            >
              Completa los pasos para reservar tu cupo; el código QR de pago se generará al finalizar la inscripción.
            </Typography>
          </Box>
        </Box>

        {/* Stepper visual separado estilo PreInscripcion */}
        <Paper elevation={0} sx={{ ...paperStyle, mb: 4, p: { xs: 2.5, md: 3.5 } }}>
          <VacacionalStepper activeStep={activeStep} steps={steps} />
        </Paper>

        <Grid container spacing={3.5} alignItems="flex-start">
          {/* Formulario Principal */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper elevation={0} sx={paperStyle}>
              <Fade in key={activeStep} timeout={350}>
                <Box>
                  {/* STEP 0 (solo paquetes): Selección de Cursos */}
                  {activeStep === 0 && esPaquete && (
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: 1.5,
                          mb: 3,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="h6"
                            sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}
                          >
                            Elige tus {paquete?.cantidad_cursos} cursos
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Selecciona los talleres que deseas incluir en tu paquete
                          </Typography>
                        </Box>
                        <Chip
                          label={`${cursosSeleccionados.length} / ${paquete?.cantidad_cursos} seleccionados`}
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 800,
                            bgcolor:
                              cursosSeleccionados.length === paquete?.cantidad_cursos
                                ? alpha("#10b981", 0.15)
                                : alpha("#0288d1", 0.12),
                            color:
                              cursosSeleccionados.length === paquete?.cantidad_cursos
                                ? "#10b981"
                                : isDark
                                ? "#38bdf8"
                                : "#01579b",
                          }}
                        />
                      </Box>

                      <Grid container spacing={2.5}>
                        {cursos.map((curso) => {
                          const isSelected = cursosSeleccionados.includes(curso.id);
                          const isDisabled =
                            !isSelected &&
                            cursosSeleccionados.length >= (paquete?.cantidad_cursos ?? 0);

                          return (
                            <Grid size={{ xs: 12, sm: 6 }} key={curso.id}>
                              <Card
                                elevation={0}
                                onClick={() => !isDisabled && handleCursoToggle(curso.id)}
                                sx={{
                                  height: "100%",
                                  position: "relative",
                                  cursor: isDisabled ? "not-allowed" : "pointer",
                                  opacity: isDisabled ? 0.5 : 1,
                                  borderRadius: "18px",
                                  overflow: "hidden",
                                  border: isSelected
                                    ? "2px solid #10b981"
                                    : `1px solid ${
                                        isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)"
                                      }`,
                                  bgcolor: isSelected
                                    ? alpha("#10b981", isDark ? 0.08 : 0.04)
                                    : isDark
                                    ? "rgba(255,255,255,0.02)"
                                    : "#fff",
                                  transition: "all 0.25s ease",
                                  "&:hover": {
                                    transform: isDisabled ? "none" : "translateY(-4px)",
                                    borderColor: isDisabled
                                      ? undefined
                                      : isSelected
                                      ? "#10b981"
                                      : isDark
                                      ? "#facc15"
                                      : "#0288d1",
                                  },
                                }}
                              >
                                {isSelected && (
                                  <Chip
                                    icon={<CheckCircle sx={{ color: "#fff !important", fontSize: 15 }} />}
                                    label="Elegido"
                                    size="small"
                                    sx={{
                                      position: "absolute",
                                      top: 10,
                                      right: 10,
                                      zIndex: 2,
                                      fontWeight: 800,
                                      bgcolor: "#10b981",
                                      color: "#fff",
                                      borderRadius: "50px",
                                    }}
                                  />
                                )}

                                <Box
                                  sx={{
                                    height: 140,
                                    background: curso.foto_url
                                      ? "transparent"
                                      : "linear-gradient(135deg, #01579b, #0288d1)",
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
                                      <School sx={{ fontSize: 56, color: alpha("#fff", 0.45) }} />
                                    </Box>
                                  )}
                                </Box>

                                <CardContent sx={{ p: 2.2 }}>
                                  <Typography
                                    variant="subtitle1"
                                    sx={{
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontWeight: 800,
                                      mb: 1,
                                      lineHeight: 1.25,
                                    }}
                                  >
                                    {curso.nombre}
                                  </Typography>
                                  <Stack spacing={0.6}>
                                    {curso.dias_semana && (
                                      <Stack direction="row" spacing={0.8} alignItems="center">
                                        <CalendarMonth sx={{ fontSize: 16, color: "#0288d1" }} />
                                        <Typography variant="caption" fontWeight={600}>
                                          {curso.dias_semana}
                                        </Typography>
                                      </Stack>
                                    )}
                                    {curso.hora_inicio && (
                                      <Stack direction="row" spacing={0.8} alignItems="center">
                                        <AccessTime sx={{ fontSize: 16, color: "#10b981" }} />
                                        <Typography variant="caption" fontWeight={600}>
                                          {curso.hora_inicio} - {curso.hora_fin}
                                        </Typography>
                                      </Stack>
                                    )}
                                    <Stack direction="row" spacing={0.8} alignItems="center">
                                      <EventSeat sx={{ fontSize: 16, color: "#f59e0b" }} />
                                      <Typography variant="caption" fontWeight={600}>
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

                  {/* STEP 1 (paquete) o STEP 0 (individual): Información del Estudiante y Tutor */}
                  {((esPaquete && activeStep === 1) || (esIndividual && activeStep === 0)) && (
                    <Box>
                      {/* Sección Estudiante */}
                      <Box sx={{ mb: 4 }}>
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: "12px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              bgcolor: alpha("#0288d1", 0.12),
                              color: isDark ? "#38bdf8" : "#01579b",
                            }}
                          >
                            <Person />
                          </Box>
                          <Box>
                            <Typography
                              variant="h6"
                              sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}
                            >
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
                              onChange={(e) => handleChange("nombres", e.target.value)}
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
                              onChange={(e) => handleChange("apellido_paterno", e.target.value)}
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
                              onChange={(e) => handleChange("apellido_materno", e.target.value)}
                              sx={textFieldStyle}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 6 }}>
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

                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="Cédula de Identidad (CI)"
                              fullWidth
                              value={formData.ci}
                              onChange={(e) => handleChange("ci", e.target.value)}
                              sx={textFieldStyle}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 4 }}>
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

                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="Teléfono (opcional)"
                              fullWidth
                              value={formData.telefono}
                              onChange={(e) => handleChange("telefono", e.target.value)}
                              sx={textFieldStyle}
                            />
                          </Grid>
                        </Grid>
                      </Box>

                      <Divider sx={{ my: 3.5 }} />

                      {/* Sección Tutor */}
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2.5 }}>
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: "12px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              bgcolor: alpha("#10b981", 0.12),
                              color: "#10b981",
                            }}
                          >
                            <FamilyRestroom />
                          </Box>
                          <Box>
                            <Typography
                              variant="h6"
                              sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}
                            >
                              Datos del Padre, Madre o Tutor
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Contacto responsable para confirmaciones y avisos
                            </Typography>
                          </Box>
                        </Stack>

                        <Grid container spacing={2.5}>
                          <Grid size={{ xs: 12, sm: 6 }}>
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

                          <Grid size={{ xs: 12, sm: 6 }}>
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

                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              label="Teléfono / WhatsApp del Tutor *"
                              fullWidth
                              value={formData.telefono_tutor}
                              onChange={(e) => handleChange("telefono_tutor", e.target.value)}
                              error={!!errors.telefono_tutor}
                              helperText={errors.telefono_tutor}
                              sx={textFieldStyle}
                            />
                          </Grid>

                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              label="Correo del Tutor (opcional)"
                              type="email"
                              fullWidth
                              value={formData.email_tutor}
                              onChange={(e) => handleChange("email_tutor", e.target.value)}
                              sx={textFieldStyle}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    </Box>
                  )}

                  {/* STEP 2 (paquete) o STEP 1 (individual): Confirmación y Pago QR */}
                  {((esPaquete && activeStep === 2) || (esIndividual && activeStep === 1)) && (
                    <Box>
                      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 3 }}>
                        <Box
                          sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "12px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            bgcolor: alpha("#10b981", 0.12),
                            color: "#10b981",
                          }}
                        >
                          <CheckCircle />
                        </Box>
                        <Box>
                          <Typography
                            variant="h6"
                            sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}
                          >
                            Revisa y Confirma tu Inscripción
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Al confirmar generaremos un QR único de Banco BISA válido por 30 minutos
                          </Typography>
                        </Box>
                      </Stack>

                      <Stack spacing={2.5}>
                        {/* Cursos */}
                        {cursosSeleccionadosData.length > 0 && (
                          <Box
                            sx={{
                              p: 2.5,
                              borderRadius: "16px",
                              border: `1px solid ${
                                isDark ? "rgba(255,255,255,0.08)" : "rgba(1,87,155,0.12)"
                              }`,
                              bgcolor: isDark ? "rgba(255,255,255,0.02)" : "rgba(1,87,155,0.02)",
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: "'Montserrat', sans-serif",
                                fontWeight: 800,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                color: isDark ? "#38bdf8" : "#01579b",
                                display: "block",
                                mb: 1.5,
                              }}
                            >
                              {esPaquete ? "Cursos Seleccionados" : "Curso Seleccionado"}
                            </Typography>
                            <Stack spacing={1}>
                              {cursosSeleccionadosData.map((curso) => (
                                <Box
                                  key={curso.id}
                                  sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    flexWrap: "wrap",
                                    gap: 1,
                                    py: 0.8,
                                    borderBottom: `1px solid ${
                                      isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"
                                    }`,
                                    "&:last-of-type": { borderBottom: "none", pb: 0 },
                                  }}
                                >
                                  <Typography variant="body2" fontWeight={700}>
                                    {curso.nombre}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {curso.dias_semana} · {curso.hora_inicio} - {curso.hora_fin}
                                  </Typography>
                                </Box>
                              ))}
                            </Stack>
                          </Box>
                        )}

                        {/* Estudiante + Tutor en 2 columnas */}
                        <Grid container spacing={2.5}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <Box
                              sx={{
                                p: 2.5,
                                height: "100%",
                                borderRadius: "16px",
                                border: `1px solid ${
                                  isDark ? "rgba(255,255,255,0.08)" : "rgba(1,87,155,0.12)"
                                }`,
                                bgcolor: isDark
                                  ? "rgba(255,255,255,0.02)"
                                  : "rgba(1,87,155,0.02)",
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  letterSpacing: "0.08em",
                                  textTransform: "uppercase",
                                  color: isDark ? "#38bdf8" : "#01579b",
                                  display: "block",
                                  mb: 1.5,
                                }}
                              >
                                Estudiante
                              </Typography>
                              <Typography variant="body1" fontWeight={700} mb={0.5}>
                                {formData.nombres} {formData.apellido_paterno}{" "}
                                {formData.apellido_materno}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Nacimiento:{" "}
                                {new Date(formData.fecha_nacimiento).toLocaleDateString("es-ES", {
                                  day: "2-digit",
                                  month: "long",
                                  year: "numeric",
                                })}
                              </Typography>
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
                                p: 2.5,
                                height: "100%",
                                borderRadius: "16px",
                                border: `1px solid ${
                                  isDark ? "rgba(255,255,255,0.08)" : "rgba(16,185,129,0.2)"
                                }`,
                                bgcolor: isDark
                                  ? "rgba(16,185,129,0.04)"
                                  : "rgba(16,185,129,0.03)",
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  letterSpacing: "0.08em",
                                  textTransform: "uppercase",
                                  color: "#10b981",
                                  display: "block",
                                  mb: 1.5,
                                }}
                              >
                                Tutor Responsable
                              </Typography>
                              <Typography variant="body1" fontWeight={700} mb={0.5}>
                                {formData.nombre_tutor}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Teléfono: {formData.telefono_tutor}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                Parentesco:{" "}
                                {formData.parentesco_tutor.charAt(0).toUpperCase() +
                                  formData.parentesco_tutor.slice(1)}
                              </Typography>
                            </Box>
                          </Grid>
                        </Grid>

                        {/* Total a pagar */}
                        <Box
                          sx={{
                            p: 2.8,
                            borderRadius: "16px",
                            border: `1.5px dashed ${isDark ? "#facc15" : "#01579b"}`,
                            bgcolor: isDark
                              ? "rgba(250, 204, 21, 0.05)"
                              : "rgba(1, 87, 155, 0.04)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: 2,
                          }}
                        >
                          <Stack direction="row" alignItems="center" spacing={1.5}>
                            <QrCode2 sx={{ color: priceColor, fontSize: 32 }} />
                            <Box>
                              <Typography variant="subtitle2" fontWeight={800}>
                                Pago Automático con QR SIP (Banco BISA)
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Confirmación inmediata desde cualquier banco en Bolivia
                              </Typography>
                            </Box>
                          </Stack>
                          <Typography
                            variant="h4"
                            sx={{
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 900,
                              color: priceColor,
                            }}
                          >
                            Bs. {Number(formData.monto_pagado || 0).toFixed(2)}
                          </Typography>
                        </Box>

                        <Alert severity="info" icon={<Info />} sx={{ borderRadius: "14px" }}>
                          Al hacer clic en <strong>Generar QR de Pago</strong>, reservaremos tus
                          cupos por <strong>30 minutos</strong>. No necesitas subir comprobantes.
                        </Alert>
                      </Stack>
                    </Box>
                  )}
                </Box>
              </Fade>

              {/* Navegación inferior estilo PreInscripcion */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mt: 5,
                  pt: 3,
                  borderTop: isDark
                    ? "1px solid rgba(255,255,255,0.1)"
                    : "1px solid rgba(0,0,0,0.08)",
                  flexWrap: "wrap",
                  gap: 2,
                }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBack />}
                  onClick={handleBack}
                  disabled={activeStep === 0 || isInscribiendo}
                  sx={{
                    ...buttonStyle,
                    borderColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",
                    color: isDark ? "#fff" : "#0f172a",
                  }}
                >
                  Anterior
                </Button>

                {activeStep < steps.length - 1 ? (
                  <Button
                    variant="contained"
                    endIcon={<ArrowForward />}
                    onClick={handleNext}
                    sx={{
                      ...buttonStyle,
                      background: isDark
                        ? "linear-gradient(135deg, #facc15 0%, #f59e0b 100%)"
                        : "linear-gradient(135deg, #0288d1 0%, #01579b 100%)",
                      color: isDark ? "#000" : "#fff",
                      boxShadow: isDark
                        ? "0 8px 25px rgba(250, 204, 21, 0.3)"
                        : "0 8px 25px rgba(2, 136, 209, 0.3)",
                    }}
                  >
                    Siguiente
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    startIcon={
                      isInscribiendo ? <CircularProgress size={20} color="inherit" /> : <QrCode2 />
                    }
                    onClick={handleSubmit}
                    disabled={isInscribiendo}
                    sx={{
                      ...buttonStyle,
                      background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                      color: "#fff",
                      boxShadow: "0 8px 25px rgba(16, 185, 129, 0.4)",
                      "&:hover": {
                        background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                        transform: "translateY(-2px)",
                      },
                    }}
                  >
                    {isInscribiendo ? "Generando QR..." : "Generar QR de Pago"}
                  </Button>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Sidebar Resumen */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3} sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
              <Paper elevation={0} sx={{ ...paperStyle, p: 3 }}>
                <Typography
                  variant="overline"
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: isDark ? "#94a3b8" : "#64748b",
                  }}
                >
                  {esPaquete ? "Resumen del Paquete" : "Resumen del Curso"}
                </Typography>

                <Box sx={{ mt: 1, mb: 2.5 }}>
                  <Typography
                    variant="h3"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 900,
                      color: priceColor,
                    }}
                  >
                    Bs. {esPaquete ? paquete?.precio : cursoIndividual?.costo}
                  </Typography>
                  {esPaquete && paquete && (
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {paquete.cantidad_cursos} cursos · Bs.{" "}
                      {(paquete.precio / (paquete.cantidad_cursos || 1)).toFixed(2)} c/u
                    </Typography>
                  )}
                </Box>

                <Divider sx={{ mb: 2 }} />

                {esIndividual && cursoData && (
                  <List disablePadding dense>
                    {cursoData.dias_semana && (
                      <ListItem disablePadding sx={{ py: 0.7 }}>
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <CalendarMonth sx={{ fontSize: 18, color: "#0288d1" }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={cursoData.dias_semana}
                          primaryTypographyProps={{ variant: "body2", fontWeight: 600 }}
                        />
                      </ListItem>
                    )}
                    {cursoData.hora_inicio && (
                      <ListItem disablePadding sx={{ py: 0.7 }}>
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <AccessTime sx={{ fontSize: 18, color: "#10b981" }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={`${cursoData.hora_inicio} - ${cursoData.hora_fin}`}
                          primaryTypographyProps={{ variant: "body2", fontWeight: 600 }}
                        />
                      </ListItem>
                    )}
                    <ListItem disablePadding sx={{ py: 0.7 }}>
                      <ListItemIcon sx={{ minWidth: 34 }}>
                        <EventSeat sx={{ fontSize: 18, color: "#f59e0b" }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={`${cursoData.cupos_disponibles} de ${cursoData.cupos_totales} cupos`}
                        primaryTypographyProps={{ variant: "body2", fontWeight: 600 }}
                      />
                    </ListItem>
                    {cursoData.aula && (
                      <ListItem disablePadding sx={{ py: 0.7 }}>
                        <ListItemIcon sx={{ minWidth: 34 }}>
                          <LocationOn sx={{ fontSize: 18, color: "#ef4444" }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={`Aula: ${cursoData.aula}`}
                          primaryTypographyProps={{ variant: "body2", fontWeight: 600 }}
                        />
                      </ListItem>
                    )}
                  </List>
                )}

                {esPaquete &&
                  paquete &&
                  (() => {
                    const precioReferencia =
                      cursosSeleccionadosData.length === paquete.cantidad_cursos
                        ? cursosSeleccionadosData.reduce(
                            (acc, c) => acc + Number(c.costo || 0),
                            0
                          )
                        : cursos.length > 0
                        ? (cursos.reduce((acc, c) => acc + Number(c.costo || 0), 0) /
                            cursos.length) *
                          paquete.cantidad_cursos
                        : 0;
                    const ahorro = precioReferencia - Number(paquete.precio);
                    if (precioReferencia <= 0 || ahorro <= 0.01) return null;
                    const porcentaje = ((ahorro / precioReferencia) * 100).toFixed(0);
                    return (
                      <Alert severity="success" icon={<LocalOffer />} sx={{ borderRadius: "12px" }}>
                        <Typography variant="body2" fontWeight={700}>
                          ¡Ahorras Bs. {ahorro.toFixed(2)}! ({porcentaje}% OFF)
                        </Typography>
                      </Alert>
                    );
                  })()}

                {esIndividual && cursoData?.requisitos && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.8 }}>
                      <Description sx={{ color: "#0288d1", fontSize: 18 }} />
                      <Typography variant="caption" fontWeight={700}>
                        Requisitos
                      </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      {cursoData.requisitos}
                    </Typography>
                  </>
                )}
              </Paper>

              {/* Aviso QR al final */}
              <Paper
                elevation={0}
                sx={{
                  ...paperStyle,
                  p: 2.5,
                  border: `1.5px dashed ${isDark ? "rgba(250, 204, 21, 0.45)" : "rgba(1, 87, 155, 0.3)"}`,
                  bgcolor: isDark ? "rgba(250, 204, 21, 0.05)" : "rgba(1, 87, 155, 0.03)",
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      borderRadius: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      bgcolor: isDark ? "rgba(250, 204, 21, 0.14)" : "rgba(1, 87, 155, 0.1)",
                      color: priceColor,
                    }}
                  >
                    <QrCode2 sx={{ fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 0.4 }}
                    >
                      Pago con QR al finalizar
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: "block" }}>
                      Al completar el último paso, se generará automáticamente tu código QR de Banco BISA (SIP) para realizar el pago.
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              {/* Ayuda */}
              <Paper elevation={0} sx={{ ...paperStyle, p: 3 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 2 }}
                >
                  ¿Necesitas Ayuda?
                </Typography>
                <Stack spacing={1.5}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar sx={{ bgcolor: alpha("#10b981", 0.14), color: "#10b981", width: 36, height: 36 }}>
                      <Phone sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        WhatsApp / Teléfono
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        +591 69624189
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar
                      sx={{
                        bgcolor: alpha("#0288d1", 0.14),
                        color: isDark ? "#38bdf8" : "#01579b",
                        width: 36,
                        height: 36,
                      }}
                    >
                      <Email sx={{ fontSize: 18 }} />
                    </Avatar>
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Correo Electrónico
                      </Typography>
                      <Typography variant="caption" fontWeight={700}>
                        lavozdecristochighschool@gmail.com
                      </Typography>
                    </Box>
                  </Stack>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>

      <Footer />
    </Box>
  );
}

export default function InscripcionPage() {
  return (
    <Suspense
      fallback={
        <Container maxWidth="lg" sx={{ py: 8 }}>
          <Skeleton variant="rectangular" height={600} sx={{ borderRadius: "24px" }} />
        </Container>
      }
    >
      <InscripcionContent />
    </Suspense>
  );
}
