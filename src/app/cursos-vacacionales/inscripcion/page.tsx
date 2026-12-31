"use client";
import React, { useState, useEffect, useMemo, Suspense } from "react";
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
  StepConnector,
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
  CircularProgress,
  Fade,
  IconButton,
  Tooltip,
  InputAdornment,
  Collapse,
} from "@mui/material";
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
  Email,
  FamilyRestroom,
  Info,
  Download,
  Refresh,
  Verified,
  MenuBook,
  Close,
  Badge,
  Search,
  Add,
  ExpandMore,
  ExpandLess,
  WarningAmber,
  ShoppingCart,
  Bolt,
  CloudUpload,
  ReceiptLong,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { useRouter, useSearchParams } from "next/navigation";
import { useSnackbar } from "notistack";
import "@fontsource/roboto";
import {
  usePaquetesVacacionales,
  useCursosPublicos,
  usePeriodoActivo,
  useInscripcionesVacacionales,
  useEstadoQRVacacional,
  useInscripcionPDF,
  useCotizacionVacacional,
  useConfigPagoVacacional,
} from "@/hooks/useCursosVacacionales";
import { InscripcionGrupalResponse, QRVacacionalData } from "@/types/cursoVacacionalTypes";
import {
  verificarCruceHorarioCursos,
  calcularCotizacionLocal,
} from "@/utils/cursoVacacionalHelpers";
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

// ─── Helpers de formato ───────────────────────────────────────────────────────
const DIA_ABREV: Record<string, string> = {
  lunes: "Lun",
  martes: "Mar",
  miercoles: "Mié",
  miércoles: "Mié",
  jueves: "Jue",
  viernes: "Vie",
  sabado: "Sáb",
  sábado: "Sáb",
  domingo: "Dom",
};

const formatDiasCortos = (dias?: string | null): string => {
  if (!dias) return "";
  return dias
    .split(",")
    .map((d) => {
      const clean = d.trim();
      const key = clean.toLowerCase();
      return DIA_ABREV[key] || (clean ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase() : "");
    })
    .filter(Boolean)
    .join(" · ");
};

const formatHoraCorta = (hora?: string | null): string => {
  if (!hora) return "";
  const match = hora.trim().match(/^(\d{1,2}:\d{2})/);
  return match ? match[1] : hora.trim();
};

const formatPrecio = (valor: number | string): string => {
  const num = Number(valor);
  if (!Number.isFinite(num)) return String(valor);
  return num % 1 === 0 ? num.toFixed(0) : num.toFixed(2);
};

const normalizarTexto = (texto?: string | null): string =>
  (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// ─── Stepper estilo PreInscripcion ────────────────────────────────────────────
interface StepItem {
  label: string;
  icon: React.ElementType;
  color: string;
}

const STEPS: StepItem[] = [
  { label: "Seleccionar Cursos", icon: MenuBook, color: "#0288d1" },
  { label: "Estudiante y Tutor", icon: Person, color: "#10b981" },
  { label: "Confirmar y Pagar", icon: CheckCircle, color: "#f59e0b" },
];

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

  return (
    <Stepper
      activeStep={activeStep}
      alternativeLabel
      connector={
        <StepConnector
          sx={{
            top: isMobile ? 18 : 20,
            "& .MuiStepConnector-line": {
              borderTopWidth: 2,
              borderColor: isDark ? "rgba(255,255,255,0.14)" : "rgba(1, 87, 155, 0.18)",
            },
            "&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line": {
              borderColor: "#10b981",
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
                "& .MuiStepLabel-label": {
                  mt: 0.75,
                  fontFamily: "'Montserrat', sans-serif",
                  color: isCompleted
                    ? step.color
                    : isActive
                    ? isDark
                      ? "#ffffff"
                      : "#0f172a"
                    : theme.palette.text.secondary,
                  fontWeight: isActive || isCompleted ? 800 : 500,
                  fontSize: isMobile ? "0.7rem" : "0.8rem",
                },
              }}
              StepIconComponent={() => (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: isMobile ? 36 : 40,
                    height: isMobile ? 36 : 40,
                    borderRadius: "50%",
                    background: isActive
                      ? `linear-gradient(135deg, ${step.color}, ${step.color}dd)`
                      : isCompleted
                      ? alpha(step.color, 0.16)
                      : isDark
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(255,255,255,0.9)",
                    color: isActive
                      ? "#fff"
                      : isCompleted
                      ? step.color
                      : theme.palette.text.secondary,
                    border: isActive
                      ? `2px solid ${step.color}`
                      : isCompleted
                      ? `2px solid ${alpha(step.color, 0.5)}`
                      : `1.5px solid ${isDark ? "rgba(255,255,255,0.16)" : "rgba(1, 87, 155, 0.2)"}`,
                    boxShadow: isActive ? `0 6px 18px ${alpha(step.color, 0.35)}` : "none",
                    transition: "all 0.25s ease",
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

// ─── Contenido Principal del Formulario (Carrito Libre) ───────────────────────
function InscripcionContent() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();
  const searchParams = useSearchParams();
  const { enqueueSnackbar } = useSnackbar();

  const paqueteParam = searchParams.get("paquete");
  const cursoParam = searchParams.get("curso");
  const cursosParam = searchParams.get("cursos");
  const paqueteGuiaId = paqueteParam ? parseInt(paqueteParam, 10) : null;

  const { periodo, isLoading: loadingPeriodo, hayPeriodoActivo } = usePeriodoActivo();
  const { paquetes, isLoading: loadingPaquetes } = usePaquetesVacacionales(
    periodo?.id ? { periodo_vacacional_id: periodo.id } : undefined,
    { enabled: !!periodo?.id }
  );
  const { cursos, isLoading: loadingCursos } = useCursosPublicos(
    periodo?.id
      ? {
          periodo_vacacional_id: periodo.id,
          activo: true,
          con_cupos: true,
          limit: 100,
        }
      : {},
    { enabled: !!periodo?.id }
  );

  const { inscribirPublicoAsync, regenerarQR, isInscribiendo, isRegenerandoQR } =
    useInscripcionesVacacionales();
  const { descargarPDFPublico, isDownloading } = useInscripcionPDF();
  const { configPago } = useConfigPagoVacacional();
  const esQrEstatico = configPago.modo_pago !== "qr";

  const [activeStep, setActiveStep] = useState(0);
  const [inscripcionCreada, setInscripcionCreada] =
    useState<InscripcionGrupalResponse | null>(null);
  const [qrActual, setQrActual] = useState<QRVacacionalData | null>(null);
  const [tiempoRestante, setTiempoRestante] = useState<number>(30 * 60);
  const [cursosSeleccionados, setCursosSeleccionados] = useState<number[]>([]);
  const [preseleccionAplicada, setPreseleccionAplicada] = useState(false);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [diasFiltro, setDiasFiltro] = useState<string>("todos");
  const [ciDebounced, setCiDebounced] = useState("");
  const [numeroComprobante, setNumeroComprobante] = useState("");
  const [comprobanteFile, setComprobanteFile] = useState<File | null>(null);
  const [comprobantePreview, setComprobantePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    return () => {
      if (comprobantePreview) {
        URL.revokeObjectURL(comprobantePreview);
      }
    };
  }, [comprobantePreview]);

  const handleComprobanteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!validTypes.includes(file.type)) {
      enqueueSnackbar("El comprobante debe ser una imagen (JPG, PNG, WEBP o GIF)", {
        variant: "warning",
      });
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      enqueueSnackbar("La imagen del comprobante no debe superar los 5MB", {
        variant: "warning",
      });
      e.target.value = "";
      return;
    }

    if (comprobantePreview) {
      URL.revokeObjectURL(comprobantePreview);
    }
    setComprobanteFile(file);
    setComprobantePreview(URL.createObjectURL(file));
    if (errors.comprobante) {
      setErrors((prev) => ({ ...prev, comprobante: "" }));
    }
  };

  const handleQuitarComprobante = () => {
    if (comprobantePreview) {
      URL.revokeObjectURL(comprobantePreview);
    }
    setComprobanteFile(null);
    setComprobantePreview(null);
  };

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
    ci_tutor: "",
    telefono_tutor: "",
    parentesco_tutor: "padre",
  });

  // Preselección inicial desde query params (?curso=ID o ?cursos=1,2,3)
  useEffect(() => {
    if (preseleccionAplicada || loadingCursos) return;

    const idsIniciales: number[] = [];
    if (cursosParam) {
      cursosParam.split(",").forEach((raw) => {
        const parsed = parseInt(raw.trim(), 10);
        if (!isNaN(parsed) && parsed > 0) idsIniciales.push(parsed);
      });
    } else if (cursoParam) {
      const parsed = parseInt(cursoParam, 10);
      if (!isNaN(parsed) && parsed > 0) idsIniciales.push(parsed);
    }

    if (idsIniciales.length > 0) {
      const validIds = [...new Set(idsIniciales)].filter((id) =>
        cursos.length === 0 ? true : cursos.some((c) => c.id === id)
      );
      if (validIds.length > 0) {
        setCursosSeleccionados(validIds);
        setMostrarCatalogo(Boolean(paqueteGuiaId));
      } else {
        setMostrarCatalogo(true);
      }
    } else {
      setMostrarCatalogo(true);
    }
    setPreseleccionAplicada(true);
  }, [cursoParam, cursosParam, paqueteGuiaId, cursos, loadingCursos, preseleccionAplicada]);

  // Debounce del CI para consultar cursos previos pagados del periodo
  useEffect(() => {
    const t = setTimeout(() => {
      setCiDebounced(formData.ci.trim());
    }, 400);
    return () => clearTimeout(t);
  }, [formData.ci]);

  const { cotizacion: cotizacionServidor, isLoading: loadingCotizacion } =
    useCotizacionVacacional({
      cursos: cursosSeleccionados,
      periodo_vacacional_id: periodo?.id || null,
      ci: ciDebounced,
      esPublico: true,
      enabled: !!periodo?.id,
    });

  const cursosSeleccionadosData = cursos.filter((c) =>
    cursosSeleccionados.includes(c.id)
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
      if (diasFiltro !== "todos" && formatDiasCortos(curso.dias_semana) !== diasFiltro) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizarTexto(
        `${curso.nombre} ${curso.descripcion || ""} ${curso.dias_semana || ""} ${formatDiasCortos(curso.dias_semana)} ${formatHoraCorta(curso.hora_inicio)} ${formatHoraCorta(curso.hora_fin)}`
      );
      return haystack.includes(q);
    });
  }, [cursosRestantes, searchQuery, diasFiltro]);
  const catalogoAbierto = mostrarCatalogo || cursosSeleccionados.length === 0;
  const cursosPrevios = cotizacionServidor?.cursos_previos ?? 0;

  // Cálculo instantáneo (0ms) combinado con cursos_previos reales del backend
  const cotizacion = calcularCotizacionLocal({
    cursosSeleccionados: cursosSeleccionadosData,
    reglas: paquetes,
    cursosPrevios,
  });

  const paqueteGuia = paqueteGuiaId
    ? paquetes.find((p) => p.id === paqueteGuiaId) || null
    : null;

  const { estadoQR, refetch: refetchEstadoQR } = useEstadoQRVacacional(
    inscripcionCreada?.codigo_grupo || null,
    !!inscripcionCreada && inscripcionCreada.metodo_pago !== "qr_estatico"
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

  const handleCursoToggle = (cursoIdToggle: number) => {
    if (cursosSeleccionados.includes(cursoIdToggle)) {
      setCursosSeleccionados((prev) => prev.filter((id) => id !== cursoIdToggle));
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

    if (step === 0) {
      if (cursosSeleccionados.length === 0) {
        enqueueSnackbar("Debes seleccionar al menos un curso para continuar", {
          variant: "warning",
        });
        return false;
      }
    }

    if (step === 1) {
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
    if (!validateStep(0) || !validateStep(1)) return;

    if (esQrEstatico) {
      const paymentErrors: Record<string, string> = {};
      if (!numeroComprobante.trim()) {
        paymentErrors.numero_comprobante = "Ingresa el número de comprobante o referencia";
      }
      if (!comprobanteFile) {
        paymentErrors.comprobante = "Adjunta la foto o captura de tu comprobante de pago";
      }
      if (Object.keys(paymentErrors).length > 0) {
        setErrors((prev) => ({ ...prev, ...paymentErrors }));
        enqueueSnackbar(
          paymentErrors.numero_comprobante || paymentErrors.comprobante || "Completa los datos del comprobante",
          { variant: "warning" }
        );
        return;
      }
    }

    try {
      const resp = await inscribirPublicoAsync({
        cursos: cursosSeleccionados,
        nombres: formData.nombres,
        apellido_paterno: formData.apellido_paterno,
        apellido_materno: formData.apellido_materno || undefined,
        fecha_nacimiento: formData.fecha_nacimiento,
        ci: formData.ci.trim() || undefined,
        genero: formData.genero as "masculino" | "femenino" | "otro",
        telefono: formData.telefono || undefined,
        email: formData.email || undefined,
        nombre_tutor: formData.nombre_tutor,
        ci_tutor: formData.ci_tutor || undefined,
        telefono_tutor: formData.telefono_tutor,
        parentesco_tutor: formData.parentesco_tutor || undefined,
        metodo_pago: esQrEstatico ? "qr_estatico" : "qr",
        ...(esQrEstatico
          ? {
              numero_comprobante: numeroComprobante.trim(),
              comprobante: comprobanteFile || undefined,
            }
          : {}),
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

  if (loadingPeriodo || loadingPaquetes || loadingCursos) {
    return (
      <Box sx={{ minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Box
          sx={{
            width: "100%",
            maxWidth: "1600px",
            mx: "auto",
            px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
            pt: { xs: 15, md: 17.5 },
            pb: 10,
          }}
        >
          <Skeleton variant="rectangular" height={110} sx={{ borderRadius: "20px", mb: 4 }} />
          <Skeleton variant="rectangular" height={460} sx={{ borderRadius: "20px" }} />
        </Box>
      </Box>
    );
  }

  if (!hayPeriodoActivo) {
    return (
      <Box sx={{ minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ pt: 18, pb: 10 }}>
          <Alert severity="info" sx={{ borderRadius: "16px", mb: 3 }}>
            Actualmente no hay un periodo vacacional activo para inscripciones.
          </Alert>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => router.push("/cursos-vacacionales")}
            sx={buttonStyle}
          >
            Volver a Cursos Vacacionales
          </Button>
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
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3, maxWidth: 560, mx: "auto" }}
            >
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

  // Pantalla de Inscripción Registrada con Comprobante (QR Estático)
  if (inscripcionCreada && inscripcionCreada.metodo_pago === "qr_estatico") {
    const whatsappTexto = encodeURIComponent(
      `Hola, acabo de inscribir a ${formData.nombres} ${formData.apellido_paterno} en Cursos Vacacionales. Código de grupo: ${inscripcionCreada.codigo_grupo}. N° de comprobante: ${inscripcionCreada.numero_comprobante || numeroComprobante}.`
    );

    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: pageBackground,
        }}
      >
        <Navbar subtitle="Inscripción Registrada" />
        <Container maxWidth="md" sx={{ flex: 1, pt: { xs: 16, md: 20 }, pb: 12 }}>
          <Paper
            elevation={0}
            sx={{
              ...paperStyle,
              p: { xs: 3.5, md: 5.5 },
              textAlign: "center",
              border: "2px solid #0288d1",
              animation: `${fadeIn} 0.5s ease-out`,
            }}
          >
            <Stack spacing={2.5} alignItems="center">
              <Chip
                icon={<ReceiptLong />}
                label="Comprobante recibido · En verificación"
                sx={{
                  bgcolor: alpha("#0288d1", 0.14),
                  color: isDark ? "#38bdf8" : "#01579b",
                  fontWeight: 800,
                  px: 1,
                }}
              />

              <CheckCircle sx={{ fontSize: 76, color: "#10b981" }} />

              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 900,
                    mb: 1,
                    fontSize: { xs: "1.6rem", md: "2.1rem" },
                  }}
                >
                  ¡Inscripción registrada!
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 540, mx: "auto" }}>
                  Recibimos tu comprobante de pago. Nuestro equipo administrativo lo verificará a la brevedad y te enviará tu recibo oficial por WhatsApp.
                </Typography>
              </Box>

              <Stack direction="row" spacing={1} justifyContent="center" flexWrap="wrap" useFlexGap>
                <Chip
                  label={`Código: ${inscripcionCreada.codigo_grupo}`}
                  color="primary"
                  sx={{ fontWeight: 700 }}
                />
                <Chip
                  label={`Total: Bs. ${Number(inscripcionCreada.monto_pagado).toFixed(2)}`}
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
                {(inscripcionCreada.numero_comprobante || numeroComprobante) && (
                  <Chip
                    label={`N° Comprobante: ${inscripcionCreada.numero_comprobante || numeroComprobante}`}
                    variant="outlined"
                    color="success"
                    sx={{ fontWeight: 700 }}
                  />
                )}
              </Stack>

              {inscripcionCreada.comprobante_pago_url && (
                <Box
                  component="a"
                  href={inscripcionCreada.comprobante_pago_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: "inline-block",
                    borderRadius: "14px",
                    overflow: "hidden",
                    border: `1.5px solid ${isDark ? "rgba(255,255,255,0.14)" : "rgba(1,87,155,0.18)"}`,
                    maxWidth: 260,
                    textDecoration: "none",
                  }}
                >
                  <Box
                    component="img"
                    src={inscripcionCreada.comprobante_pago_url}
                    alt="Comprobante enviado"
                    sx={{ width: "100%", maxHeight: 200, objectFit: "contain", display: "block" }}
                  />
                </Box>
              )}

              <Alert severity="info" sx={{ width: "100%", borderRadius: "14px", textAlign: "left" }}>
                Guarda tu código <strong>{inscripcionCreada.codigo_grupo}</strong> para cualquier consulta. Una vez verificado tu pago, recibirás confirmación al número <strong>{formData.telefono_tutor}</strong>.
              </Alert>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ pt: 1 }}>
                <Button
                  component="a"
                  href={`https://wa.me/59169624189?text=${whatsappTexto}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  startIcon={<Phone />}
                  sx={{
                    ...buttonStyle,
                    bgcolor: "#10b981",
                    color: "#fff",
                    "&:hover": { bgcolor: "#059669", transform: "translateY(-2px)" },
                  }}
                >
                  Avisar por WhatsApp
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => router.push("/cursos-vacacionales")}
                  sx={buttonStyle}
                >
                  Volver a Cursos Vacacionales
                </Button>
              </Stack>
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
                <Alert
                  severity="error"
                  sx={{ width: "100%", borderRadius: "16px", textAlign: "left" }}
                >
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

              <Alert
                severity="info"
                sx={{ width: "100%", borderRadius: "14px", textAlign: "left" }}
              >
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

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: pageBackground,
        color: isDark ? "#ffffff" : "#0f172a",
        position: "relative",
        pb: { xs: 10, lg: 0 },
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&display=swap"
        rel="stylesheet"
      />

      <Navbar subtitle="Inscripción en Línea" />

      {/* Header full-bleed con título + stepper compacto */}
      <Box
        sx={{
          width: "100%",
          pt: { xs: 15, md: 17.5 },
          pb: { xs: 3, md: 3.5 },
          background: isDark
            ? "linear-gradient(135deg, #020c1b 0%, #071b33 50%, #091229 100%)"
            : "linear-gradient(135deg, #edf6ff 0%, #e0f2fe 48%, #f8fafc 100%)",
          borderBottom: `1px solid ${
            isDark ? "rgba(56, 189, 248, 0.14)" : "rgba(1, 87, 155, 0.12)"
          }`,
        }}
      >
        <Box
          sx={{
            width: "100%",
            maxWidth: "1600px",
            mx: "auto",
            px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
          }}
        >
          <Grid container spacing={{ xs: 2.5, lg: 4 }} alignItems="center">
            <Grid size={{ xs: 12, lg: 6 }}>
              <Button
                variant="text"
                size="small"
                startIcon={<ArrowBack />}
                onClick={() => router.push("/cursos-vacacionales")}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  textTransform: "none",
                  color: isDark ? "#facc15" : "#01579b",
                  px: 1,
                  ml: -1,
                  mb: 0.75,
                  "&:hover": { bgcolor: alpha(isDark ? "#facc15" : "#01579b", 0.08) },
                }}
              >
                Volver a Cursos Vacacionales
              </Button>
              <Typography
                variant="h4"
                fontWeight={900}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  color: isDark ? "#ffffff" : "#01579b",
                  fontSize: { xs: "1.45rem", md: "1.85rem" },
                  letterSpacing: "-0.02em",
                  lineHeight: 1.15,
                  mb: 0.5,
                }}
              >
                Arma tu inscripción vacacional
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  color: isDark ? "rgba(255,255,255,0.72)" : "#475569",
                  fontWeight: 500,
                }}
              >
                {periodo?.nombre
                  ? `${periodo.nombre} · Combina cursos y aplicamos la mejor tarifa automáticamente`
                  : "Elige tus cursos y calculamos automáticamente la mejor tarifa disponible"}
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <VacacionalStepper activeStep={activeStep} steps={STEPS} />
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* Contenido principal full-width hasta 1600px */}
      <Box
        sx={{
          flex: 1,
          width: "100%",
          maxWidth: "1600px",
          mx: "auto",
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
          py: { xs: 3.5, md: 4.5 },
          position: "relative",
          zIndex: 1,
        }}
      >
        <Grid container spacing={{ xs: 3, lg: 4 }} alignItems="flex-start">
          {/* Formulario Principal */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper elevation={0} sx={{ ...paperStyle, p: { xs: 2.5, md: 3.5 } }}>
              <Fade in key={activeStep} timeout={300}>
                <Box>
                  {/* STEP 0: Carrito Libre de Cursos */}
                  {activeStep === 0 && (
                    <Box>
                      {/* Banner guía si vino desde un paquete/tarifa específica */}
                      {paqueteGuia && (
                        <Alert
                          severity="info"
                          icon={<LocalOffer />}
                          sx={{ mb: 3, borderRadius: "16px" }}
                        >
                          <Typography variant="subtitle2" fontWeight={800}>
                            {paqueteGuia.nombre}
                          </Typography>
                          <Typography variant="body2">
                            {paqueteGuia.tipo_regla === "precio_unitario_desde"
                              ? `Selecciona ${paqueteGuia.cantidad_cursos} o más cursos (sumando los que ya pagaste en este periodo) y cada curso baja a Bs. ${formatPrecio(paqueteGuia.precio)}.`
                              : `Selecciona ${paqueteGuia.cantidad_cursos} cursos para obtener el precio de Bs. ${formatPrecio(paqueteGuia.precio)} — o elige más/menos libremente y te aplicaremos la mejor tarifa disponible.`}
                          </Typography>
                        </Alert>
                      )}

                      {/* ── SECCIÓN A: Cursos elegidos (siempre arriba y bien visible) ── */}
                      {cursosSeleccionadosData.length > 0 ? (
                        <Box
                          sx={{
                            p: { xs: 2, sm: 2.5 },
                            mb: 3,
                            borderRadius: "18px",
                            border: "1.5px solid #10b981",
                            bgcolor: isDark
                              ? "rgba(16, 185, 129, 0.07)"
                              : "rgba(16, 185, 129, 0.04)",
                          }}
                        >
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            justifyContent="space-between"
                            spacing={1.5}
                            sx={{ mb: 2 }}
                          >
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <CheckCircle sx={{ color: "#10b981", fontSize: 22 }} />
                              <Typography
                                variant="subtitle1"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  color: isDark ? "#ffffff" : "#0f172a",
                                }}
                              >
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
                                fontFamily: "'Montserrat', sans-serif",
                                borderRadius: "10px",
                                textTransform: "none",
                                fontWeight: 800,
                                px: 2.2,
                                py: 0.8,
                                background: isDark
                                  ? "linear-gradient(135deg, #facc15 0%, #f59e0b 100%)"
                                  : "linear-gradient(135deg, #0288d1 0%, #01579b 100%)",
                                color: isDark ? "#111827" : "#ffffff",
                                boxShadow: "none",
                                "&:hover": {
                                  boxShadow: isDark
                                    ? "0 6px 16px rgba(250, 204, 21, 0.3)"
                                    : "0 6px 16px rgba(2, 136, 209, 0.25)",
                                },
                              }}
                            >
                              Continuar
                            </Button>
                          </Stack>

                          <Stack spacing={1.5}>
                            {cursosSeleccionadosData.map((curso) => {
                              const usaTarifaVolumen =
                                cotizacion.regla_aplicada?.tipo_regla === "precio_unitario_desde";
                              return (
                                <Box
                                  key={curso.id}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: { xs: 1.5, sm: 2 },
                                    p: { xs: 1.25, sm: 1.5 },
                                    borderRadius: "14px",
                                    bgcolor: isDark ? "rgba(15, 23, 42, 0.65)" : "#ffffff",
                                    border: `1px solid ${
                                      isDark
                                        ? "rgba(16, 185, 129, 0.28)"
                                        : "rgba(16, 185, 129, 0.22)"
                                    }`,
                                    flexWrap: { xs: "wrap", sm: "nowrap" },
                                  }}
                                >
                                  <Box
                                    sx={{
                                      width: { xs: 88, sm: 128 },
                                      flexShrink: 0,
                                      aspectRatio: "16 / 9",
                                      borderRadius: "10px",
                                      overflow: "hidden",
                                      bgcolor: isDark ? "#0b1426" : "#f1f5f9",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    {curso.foto_url ? (
                                      <Box
                                        component="img"
                                        src={curso.foto_url}
                                        alt={curso.nombre}
                                        sx={{
                                          width: "100%",
                                          height: "100%",
                                          objectFit: "contain",
                                          display: "block",
                                        }}
                                      />
                                    ) : (
                                      <School sx={{ fontSize: 32, color: "#0288d1", opacity: 0.6 }} />
                                    )}
                                  </Box>

                                  <Box sx={{ flex: 1, minWidth: 140 }}>
                                    <Typography
                                      variant="subtitle1"
                                      sx={{
                                        fontFamily: "'Montserrat', sans-serif",
                                        fontWeight: 800,
                                        lineHeight: 1.25,
                                        fontSize: { xs: "0.92rem", sm: "1rem" },
                                        mb: 0.7,
                                      }}
                                    >
                                      {curso.nombre}
                                    </Typography>
                                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                      {curso.dias_semana && (
                                        <Box
                                          sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 0.45,
                                            px: 1,
                                            py: 0.3,
                                            borderRadius: "7px",
                                            bgcolor: isDark
                                              ? "rgba(56, 189, 248, 0.12)"
                                              : "rgba(1, 87, 155, 0.07)",
                                            color: isDark ? "#7dd3fc" : "#01579b",
                                            fontSize: "0.72rem",
                                            fontWeight: 700,
                                            fontFamily: "'Montserrat', sans-serif",
                                          }}
                                        >
                                          <CalendarMonth sx={{ fontSize: 13 }} />
                                          {formatDiasCortos(curso.dias_semana)}
                                        </Box>
                                      )}
                                      {curso.hora_inicio && (
                                        <Box
                                          sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 0.45,
                                            px: 1,
                                            py: 0.3,
                                            borderRadius: "7px",
                                            bgcolor: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
                                            color: isDark ? "#cbd5e1" : "#475569",
                                            fontSize: "0.72rem",
                                            fontWeight: 700,
                                            fontFamily: "'Montserrat', sans-serif",
                                          }}
                                        >
                                          <AccessTime sx={{ fontSize: 13 }} />
                                          {`${formatHoraCorta(curso.hora_inicio)}${
                                            curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ""
                                          }`}
                                        </Box>
                                      )}
                                    </Stack>
                                  </Box>

                                  <Stack
                                    direction={{ xs: "row", sm: "column" }}
                                    alignItems={{ xs: "center", sm: "flex-end" }}
                                    justifyContent="space-between"
                                    spacing={0.5}
                                    sx={{ width: { xs: "100%", sm: "auto" }, flexShrink: 0 }}
                                  >
                                    <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                                      {usaTarifaVolumen ? (
                                        <Stack direction="row" spacing={0.8} alignItems="baseline">
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              textDecoration: "line-through",
                                              color: "text.secondary",
                                              fontWeight: 600,
                                            }}
                                          >
                                            Bs. {formatPrecio(curso.costo)}
                                          </Typography>
                                          <Typography
                                            variant="subtitle1"
                                            sx={{
                                              fontFamily: "'Montserrat', sans-serif",
                                              fontWeight: 900,
                                              color: "#10b981",
                                            }}
                                          >
                                            Bs. {formatPrecio(cotizacion.regla_aplicada!.precio)}
                                          </Typography>
                                        </Stack>
                                      ) : (
                                        <Typography
                                          variant="subtitle1"
                                          sx={{
                                            fontFamily: "'Montserrat', sans-serif",
                                            fontWeight: 900,
                                            color: priceColor,
                                          }}
                                        >
                                          Bs. {formatPrecio(curso.costo)}
                                        </Typography>
                                      )}
                                    </Box>

                                    <Button
                                      size="small"
                                      color="error"
                                      startIcon={<Close sx={{ fontSize: "15px !important" }} />}
                                      onClick={() => handleCursoToggle(curso.id)}
                                      sx={{
                                        fontFamily: "'Montserrat', sans-serif",
                                        textTransform: "none",
                                        fontWeight: 700,
                                        fontSize: "0.75rem",
                                        px: 1.2,
                                        py: 0.3,
                                        borderRadius: "8px",
                                        minWidth: "auto",
                                      }}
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
                            borderRadius: "16px",
                            border: `1.5px dashed ${
                              isDark ? "rgba(56, 189, 248, 0.32)" : "rgba(1, 87, 155, 0.25)"
                            }`,
                            bgcolor: isDark
                              ? "rgba(2, 136, 209, 0.06)"
                              : "rgba(1, 87, 155, 0.03)",
                            textAlign: "center",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontFamily: "'Montserrat', sans-serif",
                              fontWeight: 600,
                              color: isDark ? "#cbd5e1" : "#334155",
                            }}
                          >
                            Aún no elegiste ningún taller. Selecciona uno o más cursos de la lista de abajo para comenzar.
                          </Typography>
                        </Box>
                      )}

                      {/* Tarjeta CI para acumular cursos previos */}
                      <Paper
                        elevation={0}
                        sx={{
                          p: { xs: 2, sm: 2.5 },
                          mb: 3,
                          borderRadius: "16px",
                          bgcolor: isDark
                            ? "rgba(2, 136, 209, 0.08)"
                            : "rgba(240, 249, 255, 0.9)",
                          border: `1px solid ${
                            isDark
                              ? "rgba(56, 189, 248, 0.25)"
                              : "rgba(2, 136, 209, 0.2)"
                          }`,
                          borderLeft: "4px solid #0288d1",
                        }}
                      >
                        <Stack
                          direction={{ xs: "column", md: "row" }}
                          alignItems={{ xs: "stretch", md: "center" }}
                          justifyContent="space-between"
                          spacing={2}
                        >
                          {/* Icono y explicación */}
                          <Stack direction="row" spacing={1.5} alignItems="flex-start" sx={{ flex: 1 }}>
                            <Box
                              sx={{
                                width: 40,
                                height: 40,
                                borderRadius: "12px",
                                flexShrink: 0,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                bgcolor: isDark
                                  ? "rgba(56, 189, 248, 0.16)"
                                  : "rgba(2, 136, 209, 0.12)",
                                color: isDark ? "#38bdf8" : "#01579b",
                              }}
                            >
                              <Badge sx={{ fontSize: 20 }} />
                            </Box>
                            <Box>
                              <Stack
                                direction="row"
                                alignItems="center"
                                spacing={1}
                                flexWrap="wrap"
                                useFlexGap
                                sx={{ mb: 0.35 }}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 800,
                                    fontSize: "0.88rem",
                                    color: isDark ? "#ffffff" : "#0f172a",
                                  }}
                                >
                                  ¿Ya inscribiste cursos antes en este periodo?
                                </Typography>
                                <Chip
                                  label="Opcional"
                                  size="small"
                                  sx={{
                                    height: 20,
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontSize: "0.66rem",
                                    fontWeight: 700,
                                    bgcolor: isDark
                                      ? "rgba(255,255,255,0.08)"
                                      : "rgba(1, 87, 155, 0.08)",
                                    color: isDark ? "#cbd5e1" : "#01579b",
                                  }}
                                />
                              </Stack>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontSize: "0.78rem",
                                  lineHeight: 1.45,
                                  display: "block",
                                }}
                              >
                                Ingresa el CI del estudiante para acumular sus cursos previos al descuento por volumen.
                              </Typography>
                            </Box>
                          </Stack>

                          {/* Input limpio sin floating label */}
                          <TextField
                            size="small"
                            fullWidth
                            value={formData.ci}
                            onChange={(e) => handleChange("ci", e.target.value)}
                            placeholder="Ej: 12345678 (CI)"
                            inputProps={{ "aria-label": "CI del estudiante (opcional)" }}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Search
                                    sx={{
                                      fontSize: 18,
                                      color: isDark ? "#38bdf8" : "#0288d1",
                                    }}
                                  />
                                </InputAdornment>
                              ),
                              endAdornment:
                                loadingCotizacion && ciDebounced.length >= 5 ? (
                                  <InputAdornment position="end">
                                    <CircularProgress size={16} />
                                  </InputAdornment>
                                ) : formData.ci ? (
                                  <InputAdornment position="end">
                                    <IconButton
                                      size="small"
                                      aria-label="Limpiar CI"
                                      onClick={() => handleChange("ci", "")}
                                    >
                                      <Close sx={{ fontSize: 16 }} />
                                    </IconButton>
                                  </InputAdornment>
                                ) : null,
                            }}
                            sx={{
                              width: { xs: "100%", md: 280 },
                              flexShrink: 0,
                              "& .MuiOutlinedInput-root": {
                                borderRadius: "12px",
                                fontFamily: "'Montserrat', sans-serif",
                                fontSize: "0.86rem",
                                fontWeight: 600,
                                bgcolor: isDark
                                  ? "rgba(15, 23, 42, 0.75)"
                                  : "#ffffff",
                                "& fieldset": {
                                  borderColor: isDark
                                    ? "rgba(56, 189, 248, 0.3)"
                                    : "rgba(2, 136, 209, 0.25)",
                                },
                                "&:hover fieldset": {
                                  borderColor: isDark ? "#38bdf8" : "#0288d1",
                                },
                                "&.Mui-focused fieldset": {
                                  borderWidth: "1.5px",
                                  borderColor: isDark ? "#facc15" : "#01579b",
                                },
                              },
                            }}
                          />
                        </Stack>

                        {/* Feedback en vivo */}
                        {cursosPrevios > 0 ? (
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{
                              mt: 1.75,
                              px: 1.5,
                              py: 1,
                              borderRadius: "10px",
                              bgcolor: isDark ? "rgba(16, 185, 129, 0.16)" : "#ecfdf5",
                              border: "1px solid rgba(16, 185, 129, 0.35)",
                            }}
                          >
                            <CheckCircle sx={{ fontSize: 18, color: "#10b981", flexShrink: 0 }} />
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: "'Montserrat', sans-serif",
                                fontWeight: 700,
                                color: isDark ? "#6ee7b7" : "#047857",
                              }}
                            >
                              ¡Detectamos {cursosPrevios} curso(s) pagado(s) previamente! Ya se suman a tu descuento por volumen.
                            </Typography>
                          </Stack>
                        ) : ciDebounced.length >= 5 && !loadingCotizacion ? (
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{
                              mt: 1.5,
                              px: 1.5,
                              py: 0.8,
                              borderRadius: "10px",
                              bgcolor: isDark
                                ? "rgba(255,255,255,0.04)"
                                : "rgba(255,255,255,0.8)",
                            }}
                          >
                            <Info sx={{ fontSize: 16, color: "text.secondary", flexShrink: 0 }} />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 600 }}
                            >
                              Sin cursos previos registrados con el CI {ciDebounced} en este periodo.
                            </Typography>
                          </Stack>
                        ) : null}
                      </Paper>

                      {/* ── SECCIÓN B: Agregar más cursos (colapsada si llegó con curso preseleccionado) ── */}
                      {cursosRestantes.length > 0 && (
                        <>
                          {cursosSeleccionados.length > 0 && !mostrarCatalogo ? (
                            <Box
                              sx={{
                                p: { xs: 2.5, sm: 3 },
                                borderRadius: "18px",
                                border: `1.5px dashed ${
                                  isDark ? "rgba(255,255,255,0.18)" : "rgba(1, 87, 155, 0.22)"
                                }`,
                                bgcolor: isDark
                                  ? "rgba(255,255,255,0.02)"
                                  : "rgba(248, 250, 252, 0.9)",
                                display: "flex",
                                flexDirection: { xs: "column", sm: "row" },
                                alignItems: { xs: "flex-start", sm: "center" },
                                justifyContent: "space-between",
                                gap: 2,
                              }}
                            >
                              <Box>
                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 800,
                                    mb: 0.4,
                                  }}
                                >
                                  ¿Quieres agregar más cursos?
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {cotizacion.siguiente_nivel
                                    ? `Agrega ${cotizacion.siguiente_nivel.faltan_cursos} curso${
                                        cotizacion.siguiente_nivel.faltan_cursos > 1 ? "s" : ""
                                      } más y ${
                                        cotizacion.siguiente_nivel.tipo_regla ===
                                        "precio_unitario_desde"
                                          ? `todos bajan a Bs. ${formatPrecio(
                                              cotizacion.siguiente_nivel.precio_objetivo
                                            )} c/u.`
                                          : `lleva ${cotizacion.siguiente_nivel.cantidad_cursos} por Bs. ${formatPrecio(
                                              cotizacion.siguiente_nivel.precio_objetivo
                                            )}.`
                                      }`
                                    : "Combina talleres en la misma inscripción y ahorra con nuestras tarifas por paquete."}
                                </Typography>
                              </Box>

                              <Button
                                variant="outlined"
                                startIcon={<Add />}
                                endIcon={<ExpandMore />}
                                onClick={() => setMostrarCatalogo(true)}
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  borderRadius: "12px",
                                  textTransform: "none",
                                  fontWeight: 800,
                                  px: 2.5,
                                  py: 1.1,
                                  flexShrink: 0,
                                  borderWidth: 1.5,
                                  borderColor: isDark ? "#facc15" : "#01579b",
                                  color: isDark ? "#facc15" : "#01579b",
                                  "&:hover": {
                                    borderWidth: 1.5,
                                    borderColor: isDark ? "#facc15" : "#01579b",
                                    bgcolor: alpha(isDark ? "#facc15" : "#01579b", 0.08),
                                  },
                                }}
                              >
                                Explorar más cursos ({cursosRestantes.length})
                              </Button>
                            </Box>
                          ) : null}

                          <Collapse in={catalogoAbierto} unmountOnExit>
                            <Box sx={{ mt: cursosSeleccionados.length > 0 ? 1 : 0 }}>
                              <Stack
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                flexWrap="wrap"
                                gap={1.5}
                                sx={{ mb: 2 }}
                              >
                                <Stack direction="row" alignItems="center" spacing={1}>
                                  <Typography
                                    variant="h6"
                                    sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800 }}
                                  >
                                    {cursosSeleccionados.length > 0
                                      ? "Agregar más cursos"
                                      : "Elige tus cursos"}
                                  </Typography>
                                  <Chip
                                    label={`${cursosRestantesFiltrados.length}`}
                                    size="small"
                                    sx={{
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontWeight: 800,
                                      height: 22,
                                      bgcolor: alpha("#0288d1", 0.12),
                                      color: isDark ? "#38bdf8" : "#01579b",
                                    }}
                                  />
                                </Stack>

                                {cursosSeleccionados.length > 0 && (
                                  <Button
                                    size="small"
                                    endIcon={<ExpandLess />}
                                    onClick={() => setMostrarCatalogo(false)}
                                    sx={{
                                      fontFamily: "'Montserrat', sans-serif",
                                      textTransform: "none",
                                      fontWeight: 700,
                                      color: isDark ? "#94a3b8" : "#64748b",
                                    }}
                                  >
                                    Ocultar catálogo
                                  </Button>
                                )}
                              </Stack>

                              {/* Buscador + chips de días */}
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: { xs: "column", md: "row" },
                                  alignItems: { xs: "stretch", md: "center" },
                                  justifyContent: "space-between",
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
                                  inputProps={{ "aria-label": "Buscar cursos para agregar" }}
                                  InputProps={{
                                    startAdornment: (
                                      <InputAdornment position="start">
                                        <Search
                                          sx={{
                                            fontSize: 18,
                                            color: isDark ? "#94a3b8" : "#64748b",
                                          }}
                                        />
                                      </InputAdornment>
                                    ),
                                    endAdornment: searchQuery ? (
                                      <InputAdornment position="end">
                                        <IconButton
                                          size="small"
                                          aria-label="Limpiar búsqueda"
                                          onClick={() => setSearchQuery("")}
                                        >
                                          <Close sx={{ fontSize: 16 }} />
                                        </IconButton>
                                      </InputAdornment>
                                    ) : null,
                                  }}
                                  sx={{
                                    maxWidth: { md: 340 },
                                    ...textFieldStyle,
                                    "& .MuiOutlinedInput-root": {
                                      ...textFieldStyle["& .MuiOutlinedInput-root"],
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontSize: "0.85rem",
                                      bgcolor: isDark ? "rgba(255,255,255,0.04)" : "#ffffff",
                                    },
                                  }}
                                />

                                {opcionesDias.length > 1 && (
                                  <Stack direction="row" spacing={0.8} flexWrap="wrap" useFlexGap>
                                    <Chip
                                      label="Todos"
                                      size="small"
                                      onClick={() => setDiasFiltro("todos")}
                                      sx={{
                                        fontFamily: "'Montserrat', sans-serif",
                                        fontWeight: 700,
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        bgcolor:
                                          diasFiltro === "todos"
                                            ? isDark
                                              ? "#facc15"
                                              : "#01579b"
                                            : isDark
                                            ? "rgba(255,255,255,0.05)"
                                            : "rgba(1, 87, 155, 0.07)",
                                        color:
                                          diasFiltro === "todos"
                                            ? isDark
                                              ? "#111827"
                                              : "#ffffff"
                                            : isDark
                                            ? "#cbd5e1"
                                            : "#01579b",
                                      }}
                                    />
                                    {opcionesDias.map((dia) => {
                                      const activo = diasFiltro === dia;
                                      return (
                                        <Chip
                                          key={dia}
                                          label={dia}
                                          size="small"
                                          onClick={() => setDiasFiltro(activo ? "todos" : dia)}
                                          sx={{
                                            fontFamily: "'Montserrat', sans-serif",
                                            fontWeight: 700,
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                            bgcolor: activo
                                              ? isDark
                                                ? "#facc15"
                                                : "#01579b"
                                              : isDark
                                              ? "rgba(255,255,255,0.05)"
                                              : "rgba(1, 87, 155, 0.07)",
                                            color: activo
                                              ? isDark
                                                ? "#111827"
                                                : "#ffffff"
                                              : isDark
                                              ? "#cbd5e1"
                                              : "#01579b",
                                          }}
                                        />
                                      );
                                    })}
                                  </Stack>
                                )}
                              </Box>

                              {cursosRestantesFiltrados.length === 0 ? (
                                <Paper
                                  elevation={0}
                                  sx={{
                                    p: 4,
                                    textAlign: "center",
                                    borderRadius: "16px",
                                    border: `1px solid ${
                                      isDark ? "rgba(255,255,255,0.08)" : "rgba(1,87,155,0.12)"
                                    }`,
                                    bgcolor: isDark ? "rgba(255,255,255,0.02)" : "#f8fafc",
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
                                      setSearchQuery("");
                                      setDiasFiltro("todos");
                                    }}
                                    sx={{
                                      textTransform: "none",
                                      fontWeight: 700,
                                      borderRadius: "50px",
                                    }}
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
                                            height: "100%",
                                            display: "flex",
                                            flexDirection: "column",
                                            position: "relative",
                                            cursor: conflicto ? "not-allowed" : "pointer",
                                            opacity: conflicto ? 0.62 : 1,
                                            borderRadius: "18px",
                                            overflow: "hidden",
                                            border: `1px solid ${
                                              conflicto
                                                ? alpha("#f59e0b", 0.5)
                                                : isDark
                                                ? "rgba(255,255,255,0.08)"
                                                : "rgba(15,23,42,0.08)"
                                            }`,
                                            bgcolor: isDark ? "rgba(255,255,255,0.025)" : "#ffffff",
                                            transition: "all 0.25s ease",
                                            "&:hover": conflicto
                                              ? {}
                                              : {
                                                  transform: "translateY(-4px)",
                                                  borderColor: isDark ? "#facc15" : "#01579b",
                                                  boxShadow: isDark
                                                    ? "0 14px 28px -12px rgba(250, 204, 21, 0.2)"
                                                    : "0 14px 28px -12px rgba(1, 87, 155, 0.16)",
                                                  "& .add-curso-btn": {
                                                    bgcolor: "#facc15",
                                                    color: "#111827",
                                                    borderColor: "#facc15",
                                                  },
                                                },
                                          }}
                                        >
                                          {/* Imagen 16:9 completa sin recorte */}
                                          <Box
                                            sx={{
                                              position: "relative",
                                              width: "100%",
                                              aspectRatio: "16 / 9",
                                              overflow: "hidden",
                                              bgcolor: isDark ? "#0b1426" : "#f1f5f9",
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
                                                    position: "absolute",
                                                    inset: 0,
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                    transform: "scale(1.16)",
                                                    filter: isDark
                                                      ? "blur(14px) brightness(0.45)"
                                                      : "blur(14px) brightness(0.92)",
                                                    opacity: isDark ? 0.8 : 0.4,
                                                    pointerEvents: "none",
                                                  }}
                                                />
                                                <CardMedia
                                                  component="img"
                                                  image={curso.foto_url}
                                                  alt={curso.nombre}
                                                  sx={{
                                                    position: "relative",
                                                    zIndex: 1,
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "contain",
                                                  }}
                                                />
                                              </>
                                            ) : (
                                              <Box
                                                sx={{
                                                  width: "100%",
                                                  height: "100%",
                                                  display: "flex",
                                                  alignItems: "center",
                                                  justifyContent: "center",
                                                  background:
                                                    "linear-gradient(135deg, #01579b, #0288d1)",
                                                }}
                                              >
                                                <School sx={{ fontSize: 48, color: alpha("#fff", 0.45) }} />
                                              </Box>
                                            )}
                                          </Box>

                                          <CardContent
                                            sx={{
                                              flexGrow: 1,
                                              p: 2,
                                              pb: "16px !important",
                                              display: "flex",
                                              flexDirection: "column",
                                            }}
                                          >
                                            <Typography
                                              variant="subtitle2"
                                              sx={{
                                                fontFamily: "'Montserrat', sans-serif",
                                                fontWeight: 800,
                                                mb: 1,
                                                lineHeight: 1.3,
                                                minHeight: "2.6em",
                                                fontSize: "0.95rem",
                                                color: isDark ? "#ffffff" : "#0f172a",
                                                display: "-webkit-box",
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical",
                                                overflow: "hidden",
                                              }}
                                            >
                                              {curso.nombre}
                                            </Typography>

                                            <Stack
                                              direction="row"
                                              spacing={0.6}
                                              flexWrap="wrap"
                                              useFlexGap
                                              sx={{ mb: conflicto ? 1 : 1.75 }}
                                            >
                                              {curso.dias_semana && (
                                                <Box
                                                  sx={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: 0.4,
                                                    px: 0.9,
                                                    py: 0.3,
                                                    borderRadius: "7px",
                                                    bgcolor: isDark
                                                      ? "rgba(56, 189, 248, 0.1)"
                                                      : "rgba(1, 87, 155, 0.07)",
                                                    color: isDark ? "#7dd3fc" : "#01579b",
                                                    fontSize: "0.7rem",
                                                    fontWeight: 700,
                                                    fontFamily: "'Montserrat', sans-serif",
                                                  }}
                                                >
                                                  <CalendarMonth sx={{ fontSize: 12 }} />
                                                  {formatDiasCortos(curso.dias_semana)}
                                                </Box>
                                              )}
                                              {curso.hora_inicio && (
                                                <Box
                                                  sx={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: 0.4,
                                                    px: 0.9,
                                                    py: 0.3,
                                                    borderRadius: "7px",
                                                    bgcolor: isDark
                                                      ? "rgba(255,255,255,0.06)"
                                                      : "#f1f5f9",
                                                    color: isDark ? "#cbd5e1" : "#475569",
                                                    fontSize: "0.7rem",
                                                    fontWeight: 700,
                                                    fontFamily: "'Montserrat', sans-serif",
                                                  }}
                                                >
                                                  <AccessTime sx={{ fontSize: 12 }} />
                                                  {`${formatHoraCorta(curso.hora_inicio)}${
                                                    curso.hora_fin
                                                      ? ` – ${formatHoraCorta(curso.hora_fin)}`
                                                      : ""
                                                  }`}
                                                </Box>
                                              )}
                                            </Stack>

                                            {conflicto && (
                                              <Chip
                                                icon={
                                                  <WarningAmber
                                                    sx={{ fontSize: "14px !important" }}
                                                  />
                                                }
                                                label={`Cruce con ${conflicto.nombre}`}
                                                size="small"
                                                color="warning"
                                                variant="outlined"
                                                sx={{
                                                  mb: 1.5,
                                                  height: 22,
                                                  maxWidth: "100%",
                                                  fontSize: "0.68rem",
                                                  fontWeight: 700,
                                                }}
                                              />
                                            )}

                                            <Box
                                              sx={{
                                                mt: "auto",
                                                pt: 1.4,
                                                borderTop: `1px solid ${
                                                  isDark
                                                    ? "rgba(255,255,255,0.06)"
                                                    : "rgba(15,23,42,0.06)"
                                                }`,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                gap: 1,
                                              }}
                                            >
                                              <Typography
                                                variant="subtitle1"
                                                sx={{
                                                  fontFamily: "'Montserrat', sans-serif",
                                                  fontWeight: 900,
                                                  fontSize: "1.15rem",
                                                  color: priceColor,
                                                }}
                                              >
                                                Bs. {formatPrecio(curso.costo)}
                                              </Typography>

                                              <Button
                                                className="add-curso-btn"
                                                size="small"
                                                variant="outlined"
                                                disabled={Boolean(conflicto)}
                                                startIcon={
                                                  conflicto ? undefined : (
                                                    <Add sx={{ fontSize: "15px !important" }} />
                                                  )
                                                }
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleCursoToggle(curso.id);
                                                }}
                                                sx={{
                                                  fontFamily: "'Montserrat', sans-serif",
                                                  borderRadius: "50px",
                                                  px: 1.6,
                                                  py: 0.45,
                                                  fontSize: "0.75rem",
                                                  fontWeight: 800,
                                                  textTransform: "none",
                                                  borderWidth: 1.5,
                                                  bgcolor: isDark
                                                    ? "rgba(255,255,255,0.04)"
                                                    : "rgba(1, 87, 155, 0.06)",
                                                  borderColor: isDark
                                                    ? "rgba(255,255,255,0.2)"
                                                    : "rgba(1, 87, 155, 0.18)",
                                                  color: isDark ? "#ffffff" : "#01579b",
                                                  transition: "all 0.2s ease",
                                                }}
                                              >
                                                {conflicto ? "No disponible" : "Agregar"}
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
                          </Collapse>
                        </>
                      )}
                    </Box>
                  )}

                  {/* STEP 1: Datos del Estudiante y Tutor */}
                  {activeStep === 1 && (
                    <Box>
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
                              helperText={
                                cursosPrevios > 0
                                  ? `${cursosPrevios} curso(s) previo(s) detectado(s)`
                                  : "Usado para acumular descuentos"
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
                              label="C.I. del Tutor (opcional)"
                              fullWidth
                              value={formData.ci_tutor}
                              onChange={(e) => handleChange("ci_tutor", e.target.value)}
                              sx={textFieldStyle}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    </Box>
                  )}

                  {/* STEP 2: Confirmación y Pago QR */}
                  {activeStep === 2 && (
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
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            flexWrap="wrap"
                            gap={1}
                            sx={{ mb: 1.5 }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: "'Montserrat', sans-serif",
                                fontWeight: 800,
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                color: isDark ? "#38bdf8" : "#01579b",
                              }}
                            >
                              Cursos Seleccionados ({cursosSeleccionadosData.length})
                            </Typography>
                            {cotizacion.regla_aplicada && (
                              <Chip
                                icon={<LocalOffer sx={{ fontSize: 13 }} />}
                                label={`${cotizacion.regla_aplicada.nombre}${
                                  cotizacion.aplico_acumulativo ? " (acumulativo)" : ""
                                }`}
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
                                <Box>
                                  <Typography variant="body2" fontWeight={700}>
                                    {curso.nombre}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {formatDiasCortos(curso.dias_semana)}
                                    {curso.hora_inicio
                                      ? ` · ${formatHoraCorta(curso.hora_inicio)}${
                                          curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ""
                                        }`
                                      : ""}
                                  </Typography>
                                </Box>
                                <Box sx={{ textAlign: "right" }}>
                                  {cotizacion.regla_aplicada?.tipo_regla ===
                                  "precio_unitario_desde" ? (
                                    <Stack direction="row" spacing={1} alignItems="baseline">
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          textDecoration: "line-through",
                                          color: "text.secondary",
                                        }}
                                      >
                                        Bs. {Number(curso.costo).toFixed(2)}
                                      </Typography>
                                      <Typography variant="body2" fontWeight={800} color="success.main">
                                        Bs. {cotizacion.regla_aplicada.precio.toFixed(2)}
                                      </Typography>
                                    </Stack>
                                  ) : (
                                    <Typography variant="body2" fontWeight={700}>
                                      Bs. {Number(curso.costo).toFixed(2)}
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            ))}
                          </Stack>

                          {cursosPrevios > 0 && (
                            <Alert severity="success" sx={{ mt: 2, py: 0.5, borderRadius: "10px" }}>
                              <Typography variant="caption" fontWeight={700}>
                                Incluye conteo de {cursosPrevios} curso(s) previo(s) pagado(s) con CI {formData.ci.trim()} ({cotizacion.total_acumulado} acumulados en el periodo).
                              </Typography>
                            </Alert>
                          )}
                        </Box>

                        {/* Estudiante + Tutor */}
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

                        {/* Sección de Pago: QR Estático + Comprobante o SIP Dinámico */}
                        {esQrEstatico ? (
                          <Paper
                            elevation={0}
                            sx={{
                              p: { xs: 2.25, sm: 3 },
                              borderRadius: "18px",
                              border: `1.5px solid ${
                                isDark ? "rgba(250, 204, 21, 0.35)" : "rgba(1, 87, 155, 0.2)"
                              }`,
                              bgcolor: isDark
                                ? "rgba(250, 204, 21, 0.04)"
                                : "rgba(240, 249, 255, 0.7)",
                            }}
                          >
                            <Grid container spacing={3} alignItems="center">
                              {/* Columna QR estático */}
                              <Grid size={{ xs: 12, sm: 5 }}>
                                <Stack spacing={1.5} alignItems="center" textAlign="center">
                                  <Box
                                    sx={{
                                      p: 1.5,
                                      bgcolor: "#ffffff",
                                      borderRadius: "16px",
                                      border: "3px solid #facc15",
                                      boxShadow: "0 10px 26px rgba(1, 87, 155, 0.12)",
                                      maxWidth: 230,
                                      width: "100%",
                                    }}
                                  >
                                    <Box
                                      component="img"
                                      src="/Qr.png"
                                      alt="QR de pago La Voz de Cristo"
                                      sx={{ width: "100%", height: "auto", display: "block", borderRadius: "8px" }}
                                    />
                                  </Box>

                                  <Box>
                                    {cotizacion.ahorro > 0 && (
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          textDecoration: "line-through",
                                          color: "text.secondary",
                                          display: "block",
                                        }}
                                      >
                                        Regular: Bs. {formatPrecio(cotizacion.precio_original)}
                                      </Typography>
                                    )}
                                    <Typography
                                      variant="h5"
                                      sx={{
                                        fontFamily: "'Montserrat', sans-serif",
                                        fontWeight: 900,
                                        color: priceColor,
                                      }}
                                    >
                                      Bs. {formatPrecio(cotizacion.monto_final)}
                                    </Typography>
                                  </Box>

                                  <Button
                                    component="a"
                                    href="/Qr.png"
                                    download="QR-La-Voz-de-Cristo.png"
                                    size="small"
                                    variant="outlined"
                                    startIcon={<Download />}
                                    sx={{
                                      fontFamily: "'Montserrat', sans-serif",
                                      textTransform: "none",
                                      fontWeight: 700,
                                      borderRadius: "50px",
                                      px: 2,
                                    }}
                                  >
                                    Descargar QR
                                  </Button>
                                </Stack>
                              </Grid>

                              {/* Columna comprobante */}
                              <Grid size={{ xs: 12, sm: 7 }}>
                                <Stack spacing={2}>
                                  <Box>
                                    <Typography
                                      variant="subtitle1"
                                      sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 0.4 }}
                                    >
                                      1. Escanea el QR y realiza el pago
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: "block" }}>
                                      Transfiere el monto exacto de <strong>Bs. {formatPrecio(cotizacion.monto_final)}</strong> desde la app de tu banco. Luego registra el número y sube la captura de tu comprobante.
                                    </Typography>
                                  </Box>

                                  <TextField
                                    label="N° de comprobante / referencia *"
                                    placeholder="Ej: 001234567"
                                    fullWidth
                                    size="small"
                                    value={numeroComprobante}
                                    onChange={(e) => {
                                      setNumeroComprobante(e.target.value);
                                      if (errors.numero_comprobante) {
                                        setErrors((prev) => ({ ...prev, numero_comprobante: "" }));
                                      }
                                    }}
                                    error={!!errors.numero_comprobante}
                                    helperText={errors.numero_comprobante || "Número de operación o transacción de tu banco"}
                                    sx={{
                                      ...textFieldStyle,
                                      "& .MuiOutlinedInput-root": {
                                        ...textFieldStyle["& .MuiOutlinedInput-root"],
                                        bgcolor: isDark ? "rgba(15, 23, 42, 0.7)" : "#ffffff",
                                      },
                                    }}
                                  />

                                  <Box>
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        fontWeight: 700,
                                        display: "block",
                                        mb: 0.8,
                                        color: errors.comprobante ? "error.main" : "text.secondary",
                                      }}
                                    >
                                      Foto o captura del comprobante * (máx. 5MB)
                                    </Typography>

                                    {comprobantePreview ? (
                                      <Box
                                        sx={{
                                          p: 1.5,
                                          borderRadius: "14px",
                                          border: "1.5px solid #10b981",
                                          bgcolor: isDark ? "rgba(16, 185, 129, 0.08)" : "#ecfdf5",
                                          display: "flex",
                                          alignItems: "center",
                                          gap: 2,
                                        }}
                                      >
                                        <Box
                                          component="img"
                                          src={comprobantePreview}
                                          alt="Vista previa comprobante"
                                          sx={{
                                            width: 72,
                                            height: 72,
                                            borderRadius: "10px",
                                            objectFit: "cover",
                                            border: "1px solid rgba(0,0,0,0.1)",
                                            flexShrink: 0,
                                          }}
                                        />
                                        <Box sx={{ flex: 1, minWidth: 0 }}>
                                          <Typography variant="body2" fontWeight={700} noWrap>
                                            {comprobanteFile?.name || "Comprobante cargado"}
                                          </Typography>
                                          <Typography variant="caption" color="success.main" fontWeight={700}>
                                            Listo para enviar
                                          </Typography>
                                          <Stack direction="row" spacing={1} sx={{ mt: 0.6 }}>
                                            <Button
                                              component="label"
                                              size="small"
                                              sx={{ textTransform: "none", fontWeight: 700, p: 0, minWidth: "auto" }}
                                            >
                                              Cambiar
                                              <input
                                                hidden
                                                type="file"
                                                accept="image/*"
                                                onChange={handleComprobanteChange}
                                              />
                                            </Button>
                                            <Button
                                              size="small"
                                              color="error"
                                              onClick={handleQuitarComprobante}
                                              sx={{ textTransform: "none", fontWeight: 700, p: 0, minWidth: "auto" }}
                                            >
                                              Quitar
                                            </Button>
                                          </Stack>
                                        </Box>
                                      </Box>
                                    ) : (
                                      <Box
                                        component="label"
                                        sx={{
                                          display: "flex",
                                          flexDirection: "column",
                                          alignItems: "center",
                                          justifyContent: "center",
                                          gap: 0.75,
                                          py: 2.5,
                                          px: 2,
                                          borderRadius: "14px",
                                          cursor: "pointer",
                                          border: `2px dashed ${
                                            errors.comprobante
                                              ? "#ef4444"
                                              : isDark
                                                ? "rgba(56, 189, 248, 0.35)"
                                                : "rgba(2, 136, 209, 0.35)"
                                          }`,
                                          bgcolor: isDark ? "rgba(15, 23, 42, 0.55)" : "#ffffff",
                                          transition: "all 0.2s ease",
                                          "&:hover": {
                                            borderColor: isDark ? "#facc15" : "#01579b",
                                            bgcolor: isDark
                                              ? "rgba(250, 204, 21, 0.06)"
                                              : "rgba(2, 136, 209, 0.04)",
                                          },
                                        }}
                                      >
                                        <CloudUpload
                                          sx={{
                                            fontSize: 32,
                                            color: errors.comprobante
                                              ? "#ef4444"
                                              : isDark
                                                ? "#38bdf8"
                                                : "#0288d1",
                                          }}
                                        />
                                        <Typography variant="body2" fontWeight={700}>
                                          Haz clic para subir tu comprobante
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                          JPG, PNG o WEBP (máx. 5MB)
                                        </Typography>
                                        <input
                                          hidden
                                          type="file"
                                          accept="image/*"
                                          onChange={handleComprobanteChange}
                                        />
                                      </Box>
                                    )}
                                    {errors.comprobante && (
                                      <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
                                        {errors.comprobante}
                                      </Typography>
                                    )}
                                  </Box>
                                </Stack>
                              </Grid>
                            </Grid>
                          </Paper>
                        ) : (
                          <>
                            {/* Total a pagar (SIP Dinámico) */}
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
                              <Box sx={{ textAlign: "right" }}>
                                {cotizacion.ahorro > 0 && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      textDecoration: "line-through",
                                      color: "text.secondary",
                                      display: "block",
                                    }}
                                  >
                                    Precio regular: Bs. {cotizacion.precio_original.toFixed(2)}
                                  </Typography>
                                )}
                                <Typography
                                  variant="h4"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 900,
                                    color: priceColor,
                                  }}
                                >
                                  Bs. {cotizacion.monto_final.toFixed(2)}
                                </Typography>
                                {cotizacion.ahorro > 0 && (
                                  <Typography variant="caption" fontWeight={800} color="success.main">
                                    Ahorras Bs. {cotizacion.ahorro.toFixed(2)} ({cotizacion.porcentaje_ahorro}% OFF)
                                  </Typography>
                                )}
                              </Box>
                            </Box>

                            <Alert severity="info" icon={<Info />} sx={{ borderRadius: "14px" }}>
                              Al hacer clic en <strong>Generar QR de Pago</strong>, reservaremos tus
                              cupos por <strong>30 minutos</strong>. No necesitas subir comprobantes.
                            </Alert>
                          </>
                        )}
                      </Stack>
                    </Box>
                  )}
                </Box>
              </Fade>

              {/* Navegación inferior */}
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

                {activeStep < STEPS.length - 1 ? (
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
                      isInscribiendo ? (
                        <CircularProgress size={20} color="inherit" />
                      ) : (
                        <QrCode2 />
                      )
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
                    {isInscribiendo
                      ? esQrEstatico
                        ? "Enviando inscripción..."
                        : "Generando QR..."
                      : esQrEstatico
                        ? "Confirmar y enviar comprobante"
                        : "Generar QR de Pago"}
                  </Button>
                )}
              </Box>
            </Paper>
          </Grid>

          {/* Sidebar Resumen Dinámico (Sticky) */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Stack spacing={2.5} sx={{ position: { lg: "sticky" }, top: { lg: 128 } }}>
              {/* Card Principal de Resumen / Carrito con header destacado */}
              <Paper
                elevation={0}
                sx={{
                  borderRadius: "24px",
                  overflow: "hidden",
                  bgcolor: isDark ? "rgba(15, 23, 42, 0.9)" : "#ffffff",
                  border: isDark
                    ? "1.5px solid rgba(56, 189, 248, 0.28)"
                    : "1.5px solid rgba(1, 87, 155, 0.2)",
                  boxShadow: isDark
                    ? "0 20px 50px rgba(0,0,0,0.55)"
                    : "0 20px 50px -15px rgba(1, 87, 155, 0.22)",
                }}
              >
                {/* Header con degradado institucional */}
                <Box
                  sx={{
                    p: 2.8,
                    position: "relative",
                    overflow: "hidden",
                    background: isDark
                      ? "linear-gradient(145deg, #0b2545 0%, #01579b 100%)"
                      : "linear-gradient(145deg, #01579b 0%, #0277bd 55%, #0288d1 100%)",
                    color: "#ffffff",
                  }}
                >
                  <Box
                    aria-hidden="true"
                    sx={{
                      position: "absolute",
                      top: -45,
                      right: -45,
                      width: 140,
                      height: 140,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(250, 204, 21, 0.26), transparent 70%)",
                      pointerEvents: "none",
                    }}
                  />

                  <Box sx={{ position: "relative", zIndex: 1 }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <ShoppingCart sx={{ fontSize: 18, color: "#facc15" }} />
                        <Typography
                          variant="overline"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 800,
                            letterSpacing: "0.1em",
                            fontSize: "0.72rem",
                            lineHeight: 1,
                            color: "rgba(255,255,255,0.9)",
                          }}
                        >
                          Resumen de inscripción
                        </Typography>
                      </Stack>
                      <Chip
                        label={`${cursosSeleccionadosData.length} ${
                          cursosSeleccionadosData.length === 1 ? "curso" : "cursos"
                        }`}
                        size="small"
                        sx={{
                          height: 24,
                          bgcolor: "#facc15",
                          color: "#111827",
                          fontFamily: "'Montserrat', sans-serif",
                          fontWeight: 800,
                          fontSize: "0.72rem",
                          borderRadius: "50px",
                        }}
                      />
                    </Stack>

                    <Box sx={{ mt: 1.8 }}>
                      {cotizacion.ahorro > 0 && (
                        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.4 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              textDecoration: "line-through",
                              color: "rgba(255,255,255,0.7)",
                              fontWeight: 600,
                            }}
                          >
                            Bs. {formatPrecio(cotizacion.precio_original)}
                          </Typography>
                          <Chip
                            label={`-${cotizacion.porcentaje_ahorro}% OFF`}
                            size="small"
                            sx={{
                              height: 22,
                              bgcolor: "#10b981",
                              color: "#ffffff",
                              fontWeight: 800,
                              fontSize: "0.7rem",
                              borderRadius: "50px",
                            }}
                          />
                        </Stack>
                      )}
                      <Typography
                        variant="h3"
                        sx={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontWeight: 900,
                          fontSize: "2.35rem",
                          lineHeight: 1.05,
                          letterSpacing: "-0.02em",
                          color: "#ffffff",
                        }}
                      >
                        Bs. {formatPrecio(cotizacion.monto_final)}
                      </Typography>
                      {cursosSeleccionadosData.length > 0 && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            color: "rgba(255,255,255,0.85)",
                            fontWeight: 600,
                            display: "block",
                            mt: 0.5,
                          }}
                        >
                          Bs. {formatPrecio(cotizacion.precio_unitario_efectivo)} por curso
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>

                {/* Cuerpo del carrito */}
                <Box sx={{ p: 2.5 }}>
                  {/* Badge regla aplicada */}
                  {cotizacion.regla_aplicada && (
                    <Box
                      sx={{
                        p: 1.5,
                        mb: 2,
                        borderRadius: "12px",
                        bgcolor: isDark ? "rgba(16, 185, 129, 0.14)" : "#ecfdf5",
                        border: "1px solid rgba(16, 185, 129, 0.35)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.1,
                      }}
                    >
                      <LocalOffer sx={{ fontSize: 18, color: "#10b981", mt: 0.2, flexShrink: 0 }} />
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 800,
                            color: isDark ? "#34d399" : "#047857",
                            lineHeight: 1.25,
                          }}
                        >
                          {cotizacion.regla_aplicada.nombre}
                          {cotizacion.aplico_acumulativo ? " (acumulativo)" : ""}
                        </Typography>
                        {cotizacion.ahorro > 0 && (
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              color: isDark ? "#6ee7b7" : "#059669",
                            }}
                          >
                            ¡Ahorras Bs. {formatPrecio(cotizacion.ahorro)}!
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  )}

                  {/* Badge cursos previos */}
                  {cursosPrevios > 0 && (
                    <Chip
                      label={`${cursosPrevios} curso(s) previo(s) por CI`}
                      color="info"
                      size="small"
                      variant="outlined"
                      sx={{ mb: 2, fontWeight: 700, width: "100%" }}
                    />
                  )}

                  {/* Banner llamativo de siguiente nivel / upsell */}
                  {cotizacion.siguiente_nivel && (
                    <Box
                      sx={{
                        p: 1.8,
                        mb: 2,
                        borderRadius: "14px",
                        border: "1.5px solid #f59e0b",
                        background: isDark
                          ? "linear-gradient(135deg, rgba(245, 158, 11, 0.18), rgba(250, 204, 21, 0.08))"
                          : "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={0.6} sx={{ mb: 0.5 }}>
                        <Bolt sx={{ fontSize: 15, color: isDark ? "#facc15" : "#d97706" }} />
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 900,
                            fontSize: "0.68rem",
                            letterSpacing: "0.08em",
                            color: isDark ? "#facc15" : "#b45309",
                          }}
                        >
                          MEJORA TU TARIFA
                        </Typography>
                      </Stack>
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontWeight: 700,
                          color: isDark ? "#fef3c7" : "#78350f",
                          display: "block",
                          lineHeight: 1.5,
                        }}
                      >
                        Agrega <strong>{cotizacion.siguiente_nivel.faltan_cursos}</strong> curso
                        {cotizacion.siguiente_nivel.faltan_cursos > 1 ? "s" : ""} más y{" "}
                        {cotizacion.siguiente_nivel.tipo_regla === "precio_unitario_desde"
                          ? `todos bajarán a Bs. ${formatPrecio(
                              cotizacion.siguiente_nivel.precio_objetivo
                            )} c/u`
                          : `lleva ${
                              cotizacion.siguiente_nivel.cantidad_cursos
                            } por Bs. ${formatPrecio(
                              cotizacion.siguiente_nivel.precio_objetivo
                            )}`}
                        .
                      </Typography>
                      {activeStep === 0 && !catalogoAbierto && cursosRestantes.length > 0 && (
                        <Button
                          size="small"
                          startIcon={<Add sx={{ fontSize: "15px !important" }} />}
                          onClick={() => setMostrarCatalogo(true)}
                          sx={{
                            mt: 1.1,
                            fontFamily: "'Montserrat', sans-serif",
                            textTransform: "none",
                            fontWeight: 800,
                            fontSize: "0.75rem",
                            borderRadius: "8px",
                            px: 1.4,
                            py: 0.35,
                            bgcolor: isDark ? "rgba(250, 204, 21, 0.2)" : "rgba(217, 119, 6, 0.14)",
                            color: isDark ? "#facc15" : "#92400e",
                            "&:hover": {
                              bgcolor: isDark ? "rgba(250, 204, 21, 0.3)" : "rgba(217, 119, 6, 0.22)",
                            },
                          }}
                        >
                          Agregar curso
                        </Button>
                      )}
                    </Box>
                  )}

                  {/* Lista de cursos en carrito */}
                  {cursosSeleccionadosData.length === 0 ? (
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 2.5,
                        px: 1.5,
                        borderRadius: "12px",
                        border: `1px dashed ${
                          isDark ? "rgba(255,255,255,0.14)" : "rgba(1,87,155,0.2)"
                        }`,
                      }}
                    >
                      <Typography variant="body2" color="text.secondary" fontWeight={600}>
                        Aún no agregaste cursos. Selecciona al menos uno para comenzar.
                      </Typography>
                    </Box>
                  ) : (
                    <Stack spacing={1}>
                      {cursosSeleccionadosData.map((curso) => (
                        <Box
                          key={curso.id}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1.2,
                            p: 1.3,
                            borderRadius: "12px",
                            border: `1px solid ${
                              isDark ? "rgba(255,255,255,0.08)" : "rgba(15, 23, 42, 0.08)"
                            }`,
                            bgcolor: isDark ? "rgba(255,255,255,0.03)" : "#f8fafc",
                          }}
                        >
                          <Box
                            sx={{
                              width: 7,
                              height: 7,
                              borderRadius: "50%",
                              bgcolor: "#10b981",
                              flexShrink: 0,
                            }}
                          />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography variant="body2" fontWeight={800} noWrap>
                              {curso.nombre}
                            </Typography>
                            {(curso.dias_semana || curso.hora_inicio) && (
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                noWrap
                              >
                                {[
                                  formatDiasCortos(curso.dias_semana),
                                  curso.hora_inicio
                                    ? `${formatHoraCorta(curso.hora_inicio)}${
                                        curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ""
                                      }`
                                    : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </Typography>
                            )}
                            <Typography
                              variant="caption"
                              fontWeight={800}
                              color={
                                cotizacion.regla_aplicada?.tipo_regla === "precio_unitario_desde"
                                  ? "success.main"
                                  : priceColor
                              }
                            >
                              {cotizacion.regla_aplicada?.tipo_regla === "precio_unitario_desde"
                                ? `Bs. ${formatPrecio(cotizacion.regla_aplicada.precio)} (antes Bs. ${formatPrecio(curso.costo)})`
                                : `Bs. ${formatPrecio(curso.costo)}`}
                            </Typography>
                          </Box>
                          <Tooltip title="Quitar curso">
                            <IconButton
                              size="small"
                              onClick={() => handleCursoToggle(curso.id)}
                              sx={{
                                color: "text.secondary",
                                "&:hover": { color: "error.main" },
                              }}
                            >
                              <Close fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      ))}
                    </Stack>
                  )}

                  {/* CTA Principal */}
                  {activeStep < STEPS.length - 1 ? (
                    <Button
                      fullWidth
                      variant="contained"
                      endIcon={<ArrowForward />}
                      disabled={activeStep === 0 && cursosSeleccionadosData.length === 0}
                      onClick={handleNext}
                      sx={{
                        ...buttonStyle,
                        mt: 2.5,
                        py: 1.45,
                        bgcolor: "#facc15",
                        color: "#111827",
                        fontWeight: 900,
                        fontSize: "0.95rem",
                        boxShadow: "0 8px 22px rgba(250, 204, 21, 0.36)",
                        "&:hover": {
                          bgcolor: "#f59e0b",
                          transform: "translateY(-2px)",
                          boxShadow: "0 12px 26px rgba(245, 158, 11, 0.42)",
                        },
                      }}
                    >
                      {activeStep === 0 ? "Continuar con mis datos" : "Revisar y pagar"}
                    </Button>
                  ) : (
                    <Button
                      fullWidth
                      variant="contained"
                      disabled={isInscribiendo}
                      startIcon={
                        isInscribiendo ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <QrCode2 />
                        )
                      }
                      onClick={handleSubmit}
                      sx={{
                        ...buttonStyle,
                        mt: 2.5,
                        py: 1.45,
                        background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                        color: "#ffffff",
                        fontWeight: 900,
                        fontSize: "0.95rem",
                        boxShadow: "0 8px 22px rgba(16, 185, 129, 0.38)",
                        "&:hover": {
                          background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                          transform: "translateY(-2px)",
                        },
                      }}
                    >
                      {isInscribiendo
                      ? esQrEstatico
                        ? "Enviando inscripción..."
                        : "Generando QR..."
                      : esQrEstatico
                        ? "Confirmar y enviar comprobante"
                        : "Generar QR de Pago"}
                    </Button>
                  )}
                </Box>
              </Paper>

              {/* Aviso QR al final (resaltado) */}
              <Paper
                elevation={0}
                sx={{
                  borderRadius: "18px",
                  p: 2.5,
                  bgcolor: isDark ? "rgba(250, 204, 21, 0.07)" : "#fffbeb",
                  border: `1px solid ${
                    isDark ? "rgba(250, 204, 21, 0.25)" : "rgba(245, 158, 11, 0.35)"
                  }`,
                  borderLeft: "4px solid #f59e0b",
                }}
              >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "11px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      bgcolor: isDark ? "rgba(250, 204, 21, 0.16)" : "rgba(245, 158, 11, 0.16)",
                      color: isDark ? "#facc15" : "#b45309",
                    }}
                  >
                    <QrCode2 sx={{ fontSize: 22 }} />
                  </Box>
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 800,
                        fontSize: "0.68rem",
                        letterSpacing: "0.06em",
                        color: isDark ? "#facc15" : "#b45309",
                        display: "block",
                        mb: 0.3,
                      }}
                    >
                      {esQrEstatico ? "PAGO CON QR + COMPROBANTE" : "PAGO 100% EN LÍNEA · BANCO BISA"}
                    </Typography>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 0.4 }}
                    >
                      {esQrEstatico ? "Paga por QR en el último paso" : "Pago automático con QR al finalizar"}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ lineHeight: 1.5, display: "block" }}
                    >
                      {esQrEstatico
                        ? "En el último paso verás el QR para pagar desde tu banco y subir la captura de tu comprobante para validación."
                        : "Sin subir comprobantes: al confirmar generamos tu QR SIP válido por 30 minutos con validación automática."}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              {/* Ayuda accionable */}
              <Paper elevation={0} sx={{ ...paperStyle, p: 2.5 }}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, mb: 1.8 }}
                >
                  ¿Necesitas Ayuda?
                </Typography>
                <Stack spacing={1.25}>
                  <Box
                    component="a"
                    href="https://wa.me/59169624189"
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.2,
                      p: 1.5,
                      borderRadius: "14px",
                      bgcolor: isDark ? "rgba(16, 185, 129, 0.12)" : "#ecfdf5",
                      border: "1px solid rgba(16, 185, 129, 0.35)",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        borderColor: "#10b981",
                      },
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1.2}>
                      <Avatar
                        sx={{
                          bgcolor: "#10b981",
                          color: "#ffffff",
                          width: 34,
                          height: 34,
                        }}
                      >
                        <Phone sx={{ fontSize: 17 }} />
                      </Avatar>
                      <Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: isDark ? "#6ee7b7" : "#047857",
                            fontWeight: 700,
                            display: "block",
                          }}
                        >
                          WhatsApp directo
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 800,
                            color: isDark ? "#ffffff" : "#064e3b",
                          }}
                        >
                          +591 69624189
                        </Typography>
                      </Box>
                    </Stack>
                    <Chip
                      label="Escribir"
                      size="small"
                      sx={{
                        height: 24,
                        bgcolor: "#10b981",
                        color: "#ffffff",
                        fontWeight: 800,
                        fontSize: "0.7rem",
                        borderRadius: "50px",
                        pointerEvents: "none",
                      }}
                    />
                  </Box>

                  <Box
                    component="a"
                    href="mailto:lavozdecristochighschool@gmail.com"
                    sx={{
                      textDecoration: "none",
                      display: "flex",
                      alignItems: "center",
                      gap: 1.2,
                      px: 1.2,
                      py: 1,
                      borderRadius: "12px",
                      color: "inherit",
                      transition: "background-color 0.2s ease",
                      "&:hover": {
                        bgcolor: isDark ? "rgba(255,255,255,0.05)" : "rgba(1,87,155,0.05)",
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: alpha("#0288d1", 0.14),
                        color: isDark ? "#38bdf8" : "#01579b",
                        width: 34,
                        height: 34,
                      }}
                    >
                      <Email sx={{ fontSize: 17 }} />
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="caption" color="text.secondary" display="block">
                        Correo Electrónico
                      </Typography>
                      <Typography variant="caption" fontWeight={700} noWrap display="block">
                        lavozdecristochighschool@gmail.com
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Box>

      {/* Barra fija inferior para mobile/tablet */}
      {!inscripcionCreada && (
        <Box
          sx={{
            display: { xs: "flex", lg: "none" },
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 40,
            px: 2.5,
            py: 1.5,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            bgcolor: isDark ? "rgba(15, 23, 42, 0.96)" : "rgba(255, 255, 255, 0.96)",
            backdropFilter: "blur(12px)",
            borderTop: `1px solid ${
              isDark ? "rgba(56, 189, 248, 0.2)" : "rgba(1, 87, 155, 0.16)"
            }`,
            boxShadow: "0 -10px 30px rgba(0, 0, 0, 0.14)",
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" alignItems="center" spacing={0.8}>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  lineHeight: 1.1,
                  color: cotizacion.ahorro > 0 ? "#10b981" : priceColor,
                }}
              >
                Bs. {formatPrecio(cotizacion.monto_final)}
              </Typography>
              {cotizacion.ahorro > 0 && (
                <Chip
                  label={`-${cotizacion.porcentaje_ahorro}%`}
                  size="small"
                  sx={{
                    height: 20,
                    bgcolor: "#10b981",
                    color: "#fff",
                    fontWeight: 800,
                    fontSize: "0.65rem",
                  }}
                />
              )}
            </Stack>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              {cursosSeleccionadosData.length}{" "}
              {cursosSeleccionadosData.length === 1 ? "curso" : "cursos"}
            </Typography>
          </Box>

          {activeStep < STEPS.length - 1 ? (
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              disabled={activeStep === 0 && cursosSeleccionadosData.length === 0}
              onClick={handleNext}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 900,
                px: 2.8,
                py: 1.1,
                flexShrink: 0,
                bgcolor: "#facc15",
                color: "#111827",
                boxShadow: "0 6px 16px rgba(250, 204, 21, 0.35)",
                "&:hover": { bgcolor: "#f59e0b" },
              }}
            >
              Continuar
            </Button>
          ) : (
            <Button
              variant="contained"
              disabled={isInscribiendo}
              startIcon={
                isInscribiendo ? <CircularProgress size={16} color="inherit" /> : <QrCode2 />
              }
              onClick={handleSubmit}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 900,
                px: 2.5,
                py: 1.1,
                flexShrink: 0,
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "#ffffff",
              }}
            >
              {isInscribiendo
                ? "Enviando..."
                : esQrEstatico
                  ? "Confirmar"
                  : "Generar QR"}
            </Button>
          )}
        </Box>
      )}

      <Footer />
    </Box>
  );
}

export default function InscripcionPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            width: "100%",
            maxWidth: "1600px",
            mx: "auto",
            px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
            py: 8,
          }}
        >
          <Skeleton variant="rectangular" height={600} sx={{ borderRadius: "24px" }} />
        </Box>
      }
    >
      <InscripcionContent />
    </Suspense>
  );
}
