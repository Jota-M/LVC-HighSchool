"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  useTheme,
  Skeleton,
  Alert,
  Stack,
  Paper,
  alpha,
  Pagination,
  Fade,
  LinearProgress,
} from "@mui/material";
import {
  EventAvailable,
  School,
  CalendarMonth,
  Star,
  AccessTime,
  EventSeat,
  Savings,
  EmojiEvents,
  GridView,
  ViewList,
  Group,
  Bolt,
  LocalOffer,
  MenuBook,
  Palette,
  Science,
  ChevronRight as ChevronRightIcon,
  RocketLaunch as RocketLaunchIcon,
} from "@mui/icons-material";
import { keyframes } from "@mui/system";
import { useRouter } from "next/navigation";
import "@fontsource/roboto";
import {
  usePeriodoActivo,
  useCursosPublicos,
  usePaquetesVacacionales,
} from "@/hooks/useCursosVacacionales";
import { CursoVacacional, PaqueteVacacional } from "@/types/cursoVacacionalTypes";
import Navbar from "./Navbar";
import Footer from "../components/HomePage/Footer";

// ─── Animaciones (Estilo PreInscripcion) ─────────────────────────────────────
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const glowPulse = keyframes`
  0%, 100% {
    text-shadow:
      0 0 10px rgba(250, 204, 21, 0.5),
      0 0 20px rgba(250, 204, 21, 0.4),
      0 0 30px rgba(250, 204, 21, 0.2);
  }
  50% {
    text-shadow:
      0 0 20px rgba(250, 204, 21, 0.8),
      0 0 30px rgba(250, 204, 21, 0.6),
      0 0 40px rgba(250, 204, 21, 0.3);
  }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MINI_CARD_ICONS = [School, MenuBook, Palette, Science, EmojiEvents];

const PACKAGE_ACCENTS = [
  { light: "#01579b", dark: "#38bdf8", grad: "linear-gradient(90deg, #01579b, #0288d1)" },
  { light: "#0288d1", dark: "#60a5fa", grad: "linear-gradient(90deg, #0288d1, #38bdf8)" },
  { light: "#d97706", dark: "#facc15", grad: "linear-gradient(90deg, #f59e0b, #facc15)" },
  { light: "#059669", dark: "#34d399", grad: "linear-gradient(90deg, #059669, #10b981)" },
];

// ─── Card de Paquete (Estilo Minimalista Boutique / Tienda) ──────────────────
interface PaqueteCardProps {
  paquete: PaqueteVacacional;
  index: number;
  precioBaseUnitario: number;
  cursosPreview: CursoVacacional[];
  isDark: boolean;
  onSelect: (id: number) => void;
}

const PaqueteCard: React.FC<PaqueteCardProps> = ({
  paquete,
  index,
  precioBaseUnitario,
  cursosPreview,
  isDark,
  onSelect,
}) => {
  const esVolumen = paquete.tipo_regla === "precio_unitario_desde";
  const esMasPopular = esVolumen || paquete.cantidad_cursos === 3;
  const palette = esVolumen
    ? PACKAGE_ACCENTS[3]
    : esMasPopular
    ? PACKAGE_ACCENTS[2]
    : PACKAGE_ACCENTS[index % PACKAGE_ACCENTS.length];
  const accentColor = isDark ? palette.dark : palette.light;

  const precioRegla = Number(paquete.precio);
  const precioPaquete = esVolumen
    ? precioRegla * paquete.cantidad_cursos
    : precioRegla;
  const precioIndividual = esVolumen
    ? precioRegla.toFixed(2)
    : (precioRegla / paquete.cantidad_cursos).toFixed(2);
  const precioOriginal = precioBaseUnitario * paquete.cantidad_cursos;
  const ahorro = precioOriginal - precioPaquete;
  const tieneAhorro = precioOriginal > 0 && ahorro > 0.01;
  const porcentajeAhorro = tieneAhorro
    ? Math.min(100, Math.round((ahorro / precioOriginal) * 100))
    : 0;

  const cardCount = Math.min(4, Math.max(1, paquete.cantidad_cursos));
  const miniCards = Array.from({ length: cardCount }, (_, i) => {
    const curso = cursosPreview[i % Math.max(1, cursosPreview.length)];
    const IconComp = MINI_CARD_ICONS[i % MINI_CARD_ICONS.length];
    return { curso, IconComp, idx: i };
  });

  return (
    <Fade in timeout={300 + index * 100}>
      <Card
        onClick={() => onSelect(paquete.id)}
        elevation={0}
        sx={{
          height: "100%",
          borderRadius: "24px",
          border: esMasPopular
            ? `1.5px solid ${alpha(accentColor, 0.7)}`
            : `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(15, 23, 42, 0.08)"}`,
          bgcolor: isDark ? "rgba(255,255,255,0.025)" : "#ffffff",
          transition: "all 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
          cursor: "pointer",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          "&:hover": {
            transform: "translateY(-8px)",
            borderColor: accentColor,
            boxShadow: isDark
              ? `0 20px 40px -12px ${alpha(accentColor, 0.25)}`
              : `0 20px 40px -12px ${alpha(accentColor, 0.18)}`,
            "& .mini-course-card": {
              transform: "var(--hover-transform)",
            },
            "& .pack-cta": {
              bgcolor: accentColor,
              color: isDark ? "#090B26" : "#ffffff",
              borderColor: accentColor,
            },
          },
        }}
      >
        {/* Zona visual superior estilo escaparate con mini-cards de cursos */}
        <Box
          sx={{
            position: "relative",
            height: 190,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            background: isDark
              ? `radial-gradient(circle at 50% 45%, ${alpha(accentColor, 0.2)}, ${alpha(
                  accentColor,
                  0.04
                )} 72%)`
              : `radial-gradient(circle at 50% 45%, ${alpha(accentColor, 0.13)}, ${alpha(
                  accentColor,
                  0.03
                )} 72%)`,
            borderBottom: `1px solid ${
              isDark ? "rgba(255,255,255,0.05)" : "rgba(15, 23, 42, 0.05)"
            }`,
          }}
        >
          {/* Marca de agua editorial sutil */}
          <Typography
            sx={{
              position: "absolute",
              right: 16,
              bottom: -14,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: "5.5rem",
              lineHeight: 1,
              color: isDark ? alpha(accentColor, 0.07) : alpha(accentColor, 0.07),
              userSelect: "none",
              pointerEvents: "none",
            }}
          >
            {esVolumen ? `${paquete.cantidad_cursos}+` : `×${paquete.cantidad_cursos}`}
          </Typography>

          {/* Etiqueta minimalista izquierda */}
          <Typography
            variant="caption"
            sx={{
              position: "absolute",
              top: 16,
              left: 18,
              zIndex: 3,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              fontSize: "0.68rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: isDark ? "rgba(255,255,255,0.65)" : "rgba(15, 23, 42, 0.55)",
            }}
          >
            {esVolumen
              ? `DESDE ${paquete.cantidad_cursos}+ CURSOS`
              : `PACK ×${paquete.cantidad_cursos}`}
          </Typography>

          {/* Pills flotantes derecha */}
          <Box sx={{ position: "absolute", top: 14, right: 14, zIndex: 3, display: "flex", gap: 0.8 }}>
            {tieneAhorro && (
              <Chip
                label={`-${porcentajeAhorro}%`}
                size="small"
                sx={{
                  height: 24,
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 800,
                  fontSize: "0.7rem",
                  bgcolor: isDark ? "rgba(16, 185, 129, 0.22)" : "#dcfce7",
                  color: isDark ? "#34d399" : "#15803d",
                  borderRadius: "50px",
                }}
              />
            )}
            {esMasPopular && (
              <Chip
                icon={<Bolt sx={{ fontSize: "13px !important", color: "#111827 !important" }} />}
                label="Top"
                size="small"
                sx={{
                  height: 24,
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 800,
                  fontSize: "0.7rem",
                  bgcolor: "#facc15",
                  color: "#111827",
                  borderRadius: "50px",
                }}
              />
            )}
          </Box>

          {/* Abanico de mini-tarjetas de cursos */}
          <Box
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mt: 2.5,
              width: "100%",
              height: 118,
            }}
          >
            {miniCards.map(({ curso, IconComp, idx }) => {
              const mid = (cardCount - 1) / 2;
              const offset = idx - mid;
              const baseX = offset * (cardCount === 2 ? 36 : cardCount === 3 ? 34 : 28);
              const baseY = Math.abs(offset) * 4;
              const baseRot = offset * 8;
              const hoverX = offset * (cardCount === 2 ? 44 : cardCount === 3 ? 42 : 34);
              const hoverRot = offset * 11;

              return (
                <Box
                  key={idx}
                  className="mini-course-card"
                  sx={{
                    position: "absolute",
                    width: cardCount === 1 ? 104 : 84,
                    height: cardCount === 1 ? 112 : 98,
                    borderRadius: "16px",
                    overflow: "hidden",
                    bgcolor: isDark ? "#0f172a" : "#ffffff",
                    border: `2px solid ${isDark ? "rgba(255,255,255,0.14)" : "#ffffff"}`,
                    boxShadow: isDark
                      ? "0 12px 24px rgba(0,0,0,0.45)"
                      : "0 10px 24px rgba(15, 23, 42, 0.14)",
                    transform: `translate(${baseX}px, ${baseY}px) rotate(${baseRot}deg)`,
                    "--hover-transform": `translate(${hoverX}px, ${baseY - 4}px) rotate(${hoverRot}deg) scale(1.04)`,
                    transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                    zIndex: cardCount - Math.abs(Math.round(offset)),
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {curso?.foto_url ? (
                    <Box
                      component="img"
                      src={curso.foto_url}
                      alt={curso.nombre}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 0.5,
                        background: `linear-gradient(145deg, ${alpha(accentColor, 0.2)}, ${alpha(
                          accentColor,
                          0.06
                        )})`,
                        color: accentColor,
                        p: 1,
                      }}
                    >
                      <IconComp sx={{ fontSize: cardCount === 1 ? 34 : 26 }} />
                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: "'Montserrat', sans-serif",
                          fontWeight: 800,
                          fontSize: "0.56rem",
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          opacity: 0.85,
                        }}
                      >
                        Curso {idx + 1}
                      </Typography>
                    </Box>
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Contenido editorial */}
        <CardContent
          sx={{
            p: 3.2,
            flex: 1,
            display: "flex",
            flexDirection: "column",
            textAlign: "left",
          }}
        >
          {/* Micro-categoría */}
          <Typography
            variant="caption"
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 700,
              fontSize: "0.7rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: accentColor,
              mb: 0.6,
            }}
          >
            {esVolumen
              ? `Tarifa por volumen · Acumulable por CI`
              : `${paquete.cantidad_cursos} ${paquete.cantidad_cursos === 1 ? "Curso completo" : "Cursos completos"} · Certificado`}
          </Typography>

          {/* Nombre del paquete */}
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              fontSize: "1.22rem",
              lineHeight: 1.25,
              color: isDark ? "#ffffff" : "#0f172a",
              mb: 1.8,
            }}
          >
            {paquete.nombre}
          </Typography>

          {/* Precio destacado: azul en claro, amarillo en oscuro */}
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.2, mb: 0.6, flexWrap: "wrap" }}>
            <Typography
              variant="h4"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: "2rem",
                letterSpacing: "-0.02em",
                color: isDark ? "#facc15" : "#01579b",
              }}
            >
              Bs. {esVolumen ? precioRegla : precioPaquete}
              {esVolumen && (
                <Box component="span" sx={{ fontSize: "1rem", fontWeight: 700, ml: 0.5, opacity: 0.85 }}>
                  / curso
                </Box>
              )}
            </Typography>
            {tieneAhorro && (
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  textDecoration: "line-through",
                  color: isDark ? "#64748b" : "#94a3b8",
                  fontWeight: 600,
                }}
              >
                Bs. {esVolumen ? precioBaseUnitario.toFixed(0) : precioOriginal.toFixed(0)}
              </Typography>
            )}
          </Box>

          {/* Subtexto minimalista */}
          <Typography
            variant="body2"
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              color: isDark ? "#94a3b8" : "#64748b",
              fontSize: "0.84rem",
              fontWeight: 500,
              mb: 3,
            }}
          >
            {esVolumen
              ? `Llevando ${paquete.cantidad_cursos} o más cursos (ej. ${paquete.cantidad_cursos} × Bs. ${precioRegla} = Bs. ${precioPaquete}) · Acumulable en el periodo`
              : `Bs. ${precioIndividual} por curso${tieneAhorro ? ` · Ahorras Bs. ${ahorro.toFixed(0)}` : " · Pago único"}`}
          </Typography>

          {/* Botón CTA pill minimalista */}
          <Button
            className="pack-cta"
            fullWidth
            variant="outlined"
            endIcon={<ChevronRightIcon />}
            sx={{
              mt: "auto",
              py: 1.25,
              borderRadius: "50px",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              fontSize: "0.86rem",
              textTransform: "none",
              letterSpacing: "0.02em",
              borderWidth: 1.5,
              borderColor: isDark ? "rgba(255,255,255,0.2)" : "rgba(15, 23, 42, 0.16)",
              color: isDark ? "#ffffff" : "#0f172a",
              transition: "all 0.25s ease",
            }}
          >
            {esVolumen ? "Aprovechar tarifa" : "Seleccionar paquete"}
          </Button>
        </CardContent>
      </Card>
    </Fade>
  );
};

// ─── Página Principal Pública ─────────────────────────────────────────────────
export default function CursosVacacionalesPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const router = useRouter();

  const [vistaGrid, setVistaGrid] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [mounted, setMounted] = useState(false);

  const { periodo, isLoading: loadingPeriodo, hayPeriodoActivo } = usePeriodoActivo();
  const { paquetes, isLoading: loadingPaquetes } = usePaquetesVacacionales(
    periodo?.id ? { periodo_vacacional_id: periodo.id } : undefined,
    { enabled: !!periodo?.id }
  );

  const filtrosCursos = useMemo(() => {
    if (!periodo?.id) return null;
    return {
      periodo_vacacional_id: periodo.id,
      activo: true,
      con_cupos: true,
      limit: 100,
    };
  }, [periodo?.id]);

  const { cursos, isLoading: loadingCursos } = useCursosPublicos(
    filtrosCursos || {},
    { enabled: !!filtrosCursos }
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleInscribirse = (curso: CursoVacacional) => {
    router.push(`/cursos-vacacionales/inscripcion?curso=${curso.id}`);
  };

  const handleSeleccionarPaquete = (paqueteId: number) => {
    router.push(`/cursos-vacacionales/inscripcion?paquete=${paqueteId}`);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Precio base unitario para calcular ahorro (ignorar reglas precio_unitario_desde)
  const paqueteUno = paquetes.find(
    (p) => (!p.tipo_regla || p.tipo_regla === "paquete_fijo") && p.cantidad_cursos === 1
  );
  const precioBaseUnitario = paqueteUno
    ? Number(paqueteUno.precio)
    : cursos.length > 0
    ? cursos.reduce((acc, c) => acc + Number(c.costo || 0), 0) / cursos.length
    : 0;

  // Paginación (12 cursos por página)
  const cursosPerPage = 12;
  const totalPages = Math.ceil(cursos.length / cursosPerPage);
  const startIndex = (currentPage - 1) * cursosPerPage;
  const cursosPaginados = cursos.slice(startIndex, startIndex + cursosPerPage);

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
    scrollToSection("cursos-section");
  };

  const periodoRango =
    periodo?.fecha_inicio && periodo?.fecha_fin
      ? `${new Date(periodo.fecha_inicio).toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "short",
        })} - ${new Date(periodo.fecha_fin).toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "short",
        })}`
      : "Inscripciones Abiertas";

  if (!mounted) return null;

  const pageBackground = isDark
    ? "linear-gradient(135deg, #010c17 0%, #090B26 50%, #010c17 100%)"
    : "linear-gradient(135deg, #fdfcfb 0%, #f0f7ff 50%, #fdfcfb 100%)";

  if (loadingPeriodo) {
    return (
      <Box sx={{ width: "100%", minHeight: "100vh", background: pageBackground }}>
        <Navbar />
        <Container maxWidth="lg" sx={{ pt: { xs: 16, md: 20 }, pb: 10 }}>
          <Skeleton variant="rectangular" height={340} sx={{ borderRadius: 4, mb: 5 }} />
          <Grid container spacing={3}>
            {[1, 2, 3].map((i) => (
              <Grid size={{ xs: 12, md: 4 }} key={i}>
                <Skeleton variant="rectangular" height={360} sx={{ borderRadius: "18px" }} />
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    );
  }

  if (!hayPeriodoActivo) {
    return (
      <Box
        sx={{
          width: "100%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          background: pageBackground,
          color: isDark ? "#ffffff" : "#0f172a",
        }}
      >
        <Navbar />
        <Container maxWidth="lg" sx={{ flex: 1, pt: { xs: 18, md: 22 }, pb: 12 }}>
          <Paper
            elevation={0}
            sx={{
              background: isDark ? "rgba(255,255,255,0.03)" : "#ffffff",
              borderRadius: "24px",
              p: { xs: 4, md: 8 },
              textAlign: "center",
              border: `2px dashed ${isDark ? "rgba(250, 204, 21, 0.35)" : "rgba(1, 87, 155, 0.25)"}`,
              boxShadow: isDark
                ? "0 20px 60px rgba(0,0,0,0.45)"
                : "0 20px 60px rgba(1, 87, 155, 0.08)",
            }}
          >
            <CalendarMonth
              sx={{
                fontSize: 88,
                color: isDark ? "#facc15" : "#01579b",
                mb: 3,
              }}
            />
            <Typography
              variant="h3"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                mb: 2,
                fontSize: { xs: "1.6rem", md: "2.2rem" },
              }}
            >
              No hay inscripciones abiertas
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#94a3b8" : "#64748b",
                maxWidth: 600,
                mx: "auto",
                lineHeight: 1.7,
              }}
            >
              Actualmente no hay un periodo vacacional activo. Vuelve pronto para conocer las próximas fechas de inscripción.
            </Typography>
          </Paper>
        </Container>
        <Footer />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        background: pageBackground,
        color: isDark ? "#ffffff" : "#0f172a",
        overflowX: "hidden",
        position: "relative",
      }}
    >
      {/* Fuentes oficiales */}
      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800;900&family=Bebas+Neue&display=swap"
        rel="stylesheet"
      />

      {/* Navbar */}
      <Navbar subtitle={periodo?.nombre || "Cursos Vacacionales"} />

      {/* Fondo radial sutil como en PreInscripcion */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "520px",
          background: isDark
            ? "radial-gradient(ellipse at top, rgba(1, 87, 155, 0.18), transparent 70%)"
            : "radial-gradient(ellipse at top, rgba(1, 87, 155, 0.08), transparent 70%)",
          zIndex: 0,
          pointerEvents: "none",
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1, pt: { xs: 15, md: 18 } }}>
        {/* ======================================================== */}
        {/* HERO SECTION (Inspirado en PreInscripcion)               */}
        {/* ======================================================== */}
        <Box
          sx={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2.5,
            px: { xs: 2, md: 4 },
            pb: 6,
          }}
        >
          {/* Badge superior animado */}
          <Chip
            icon={<RocketLaunchIcon sx={{ color: "#facc15 !important" }} />}
            label={`CURSOS VACACIONALES · ${periodo?.nombre?.toUpperCase() || "TEMPORADA"}`}
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 800,
              fontSize: { xs: "0.75rem", sm: "0.85rem" },
              letterSpacing: "0.08em",
              px: 2,
              py: 2.2,
              borderRadius: "50px",
              bgcolor: isDark ? "rgba(250, 204, 21, 0.12)" : "rgba(1, 87, 155, 0.08)",
              color: isDark ? "#facc15" : "#01579b",
              border: `1.5px solid ${
                isDark ? "rgba(250, 204, 21, 0.3)" : "rgba(1, 87, 155, 0.2)"
              }`,
              boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
              animation: `${fadeInUp} 0.6s ease-out forwards`,
              "& .MuiChip-icon": {
                animation: `${float} 2s ease-in-out infinite`,
              },
            }}
          />

          {/* Título Principal */}
          <Box sx={{ animation: `${fadeInUp} 0.8s ease-out forwards` }}>
            <Typography
              variant="h1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: { xs: "1.9rem", sm: "2.6rem", md: "3.4rem" },
                fontWeight: 900,
                color: isDark ? "#ffffff" : "#01579b",
                textTransform: "uppercase",
                letterSpacing: "0.03em",
                lineHeight: 1.2,
                mb: 1,
              }}
            >
              {periodo?.nombre || "Cursos Vacacionales"}
            </Typography>

            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: { xs: "1.6rem", sm: "2.2rem", md: "2.8rem" },
                fontWeight: 900,
                color: "#facc15",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                lineHeight: 1.2,
                animation: `${glowPulse} 3s ease-in-out infinite`,
              }}
            >
              Aprende, Crea y Diviértete
            </Typography>

            <Box
              sx={{
                width: 120,
                height: 4,
                background: "linear-gradient(90deg, #01579b, #facc15)",
                mx: "auto",
                borderRadius: 2,
                mt: 2.5,
                mb: 1,
              }}
            />
          </Box>

          {/* Subtítulo descriptivo */}
          <Typography
            variant="body1"
            sx={{
              fontFamily: "'Montserrat', sans-serif",
              maxWidth: 720,
              color: isDark ? "rgba(255, 255, 255, 0.8)" : "#475569",
              lineHeight: 1.8,
              fontSize: { xs: "1rem", md: "1.15rem" },
              px: 2,
              animation: `${fadeIn} 0.8s ease forwards 0.3s`,
            }}
          >
            {periodo?.descripcion ||
              "Aprovecha las vacaciones para reforzar conocimientos, descubrir nuevas habilidades y disfrutar de una experiencia formativa única."}
          </Typography>

          {/* Botones de Acción */}
          <Box
            sx={{
              display: "flex",
              gap: 2.5,
              flexWrap: "wrap",
              justifyContent: "center",
              mt: 2,
              animation: `${fadeInUp} 0.8s ease forwards 0.4s`,
            }}
          >
            <Button
              variant="contained"
              onClick={() => router.push("/cursos-vacacionales/inscripcion")}
              startIcon={<EventAvailable />}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                backgroundColor: "#facc15",
                color: "#111827",
                px: 4.5,
                py: 1.6,
                fontSize: "0.95rem",
                fontWeight: 900,
                borderRadius: "12px",
                textTransform: "none",
                letterSpacing: "0.02em",
                boxShadow: "0px 6px 20px rgba(250, 204, 21, 0.35)",
                "&:hover": {
                  backgroundColor: "#f59e0b",
                  transform: "translateY(-3px)",
                  boxShadow: "0px 10px 25px rgba(249, 168, 37, 0.45)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Armar mi inscripción
            </Button>

            <Button
              variant="outlined"
              onClick={() => scrollToSection("cursos-section")}
              startIcon={<School />}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#ffffff" : "#01579b",
                borderColor: isDark ? "rgba(255,255,255,0.4)" : "#0277bd",
                borderWidth: 2,
                px: 3.5,
                py: 1.6,
                fontSize: "0.95rem",
                fontWeight: 700,
                borderRadius: "12px",
                textTransform: "none",
                "&:hover": {
                  borderWidth: 2,
                  borderColor: isDark ? "#facc15" : "#01579b",
                  backgroundColor: isDark
                    ? "rgba(250, 204, 21, 0.1)"
                    : "rgba(1, 87, 155, 0.08)",
                  transform: "translateY(-3px)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Ver Cursos Disponibles
            </Button>

            <Button
              variant="outlined"
              onClick={() => scrollToSection("paquetes-section")}
              startIcon={<LocalOffer />}
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#facc15" : "#01579b",
                borderColor: isDark ? "rgba(250, 204, 21, 0.4)" : "rgba(1, 87, 155, 0.25)",
                borderWidth: 1.5,
                px: 3,
                py: 1.6,
                fontSize: "0.95rem",
                fontWeight: 700,
                borderRadius: "12px",
                textTransform: "none",
                "&:hover": {
                  borderColor: isDark ? "#facc15" : "#01579b",
                  backgroundColor: isDark
                    ? "rgba(250, 204, 21, 0.1)"
                    : "rgba(1, 87, 155, 0.08)",
                  transform: "translateY(-3px)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Tarifas y Paquetes
            </Button>
          </Box>

          {/* Stats Cards (Estilo PreInscripcion) */}
          <Box
            sx={{
              display: "flex",
              gap: { xs: 2.5, md: 4 },
              flexWrap: "wrap",
              justifyContent: "center",
              mt: 4,
              animation: `${fadeInUp} 0.8s ease forwards 0.5s`,
            }}
          >
            {[
              {
                label: "Periodo Vigente",
                value: periodoRango,
                icon: <EventAvailable />,
                color: "#01579b",
              },
              {
                label: "Cursos Disponibles",
                value: `${cursos.length}`,
                icon: <School />,
                color: "#10b981",
              },
              {
                label: "Paquetes Promocionales",
                value: `${paquetes.length}`,
                icon: <LocalOffer />,
                color: "#f59e0b",
              },
            ].map((stat, i) => (
              <Box
                key={i}
                sx={{
                  textAlign: "center",
                  minWidth: { xs: 150, sm: 190 },
                  p: { xs: 2, sm: 2.5 },
                  borderRadius: "18px",
                  background: isDark ? "rgba(255,255,255,0.04)" : "rgba(255, 255, 255, 0.9)",
                  backdropFilter: "blur(10px)",
                  border: `1.5px solid ${
                    isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
                  }`,
                  boxShadow: isDark
                    ? "0 8px 25px rgba(0,0,0,0.3)"
                    : "0 8px 25px rgba(1, 87, 155, 0.06)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-5px)",
                    borderColor: stat.color,
                    boxShadow: `0 12px 30px ${stat.color}30`,
                  },
                }}
              >
                <Box
                  sx={{
                    display: "inline-flex",
                    p: 1,
                    borderRadius: "50%",
                    background: `${stat.color}15`,
                    color: stat.color,
                    mb: 1,
                  }}
                >
                  {stat.icon}
                </Box>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    color: stat.color,
                    fontWeight: 900,
                    fontSize: { xs: "1.1rem", md: "1.35rem" },
                    mb: 0.5,
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    color: isDark ? "#94a3b8" : "#64748b",
                    fontWeight: 600,
                    fontSize: "0.8rem",
                  }}
                >
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Línea divisoria estilo PreInscripcion */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 1000,
            height: 3,
            background: "linear-gradient(90deg, #01579b, #facc15, #01579b)",
            mx: "auto",
            borderRadius: 2,
            my: { xs: 4, md: 6 },
          }}
        />

        {/* ======================================================== */}
        {/* PAQUETES PROMOCIONALES (Cards estilo Docente/Notas)      */}
        {/* ======================================================== */}
        <Box id="paquetes-section" sx={{ py: { xs: 4, md: 6 }, scrollMarginTop: "100px" }}>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Typography
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#facc15" : "#01579b",
                fontWeight: 800,
                fontSize: "0.85rem",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                mb: 1,
              }}
            >
              OFERTAS ESPECIALES
            </Typography>

            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                color: isDark ? "#ffffff" : "#0f172a",
                mb: 2,
                fontSize: { xs: "1.8rem", md: "2.5rem" },
                textTransform: "uppercase",
              }}
            >
              Paquetes Promocionales
            </Typography>

            <Typography
              variant="body1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                maxWidth: 650,
                mx: "auto",
                color: isDark ? "#94a3b8" : "#64748b",
                fontSize: { xs: "0.95rem", md: "1.05rem" },
                lineHeight: 1.7,
              }}
            >
              Ahorra inscribiéndote en múltiples cursos con nuestras tarifas preferenciales por paquete
            </Typography>
          </Box>

          {loadingPaquetes ? (
            <Grid container spacing={3} justifyContent="center">
              {[1, 2, 3].map((i) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                  <Skeleton variant="rectangular" height={410} sx={{ borderRadius: "18px" }} />
                </Grid>
              ))}
            </Grid>
          ) : paquetes.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: "14px" }}>
              No hay paquetes promocionales configurados para este periodo.
            </Alert>
          ) : (
            <Grid container spacing={3} justifyContent="center">
              {paquetes.map((paquete, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={paquete.id}>
                  <PaqueteCard
                    paquete={paquete}
                    index={index}
                    precioBaseUnitario={precioBaseUnitario}
                    cursosPreview={cursos}
                    isDark={isDark}
                    onSelect={handleSeleccionarPaquete}
                  />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* Línea divisoria */}
        <Box
          sx={{
            width: "100%",
            maxWidth: 1000,
            height: 3,
            background: "linear-gradient(90deg, #01579b, #facc15, #01579b)",
            mx: "auto",
            borderRadius: 2,
            my: { xs: 5, md: 7 },
          }}
        />

        {/* ======================================================== */}
        {/* CURSOS INDIVIDUALES                                      */}
        {/* ======================================================== */}
        <Box id="cursos-section" sx={{ pb: { xs: 10, md: 14 }, scrollMarginTop: "100px" }}>
          <Box sx={{ textAlign: "center", mb: 6 }}>
            <Typography
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#facc15" : "#01579b",
                fontWeight: 800,
                fontSize: "0.85rem",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                mb: 1,
              }}
            >
              CURSOS INDIVIDUALES
            </Typography>

            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                color: isDark ? "#ffffff" : "#0f172a",
                mb: 2,
                fontSize: { xs: "1.8rem", md: "2.5rem" },
                textTransform: "uppercase",
              }}
            >
              Explora Nuestros Cursos
            </Typography>

            <Typography
              variant="body1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#94a3b8" : "#64748b",
                maxWidth: 680,
                mx: "auto",
                mb: 4,
                fontSize: { xs: "0.95rem", md: "1.05rem" },
                lineHeight: 1.7,
              }}
            >
              También puedes inscribirte en cursos individuales. Elige el taller o área de tu preferencia.
            </Typography>

            {/* Toggle Vista */}
            <Paper
              elevation={0}
              sx={{
                display: "inline-flex",
                p: 0.6,
                borderRadius: "12px",
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(1, 87, 155, 0.06)",
                border: `1px solid ${
                  isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
                }`,
              }}
            >
              <Button
                onClick={() => setVistaGrid(true)}
                startIcon={<GridView />}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  px: 2.5,
                  py: 1,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  background: vistaGrid ? "#01579b" : "transparent",
                  color: vistaGrid ? "#fff" : isDark ? "#cbd5e1" : "#475569",
                  "&:hover": {
                    background: vistaGrid ? "#01579b" : alpha("#01579b", 0.08),
                  },
                }}
              >
                Cuadrícula
              </Button>
              <Button
                onClick={() => setVistaGrid(false)}
                startIcon={<ViewList />}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  px: 2.5,
                  py: 1,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  background: !vistaGrid ? "#01579b" : "transparent",
                  color: !vistaGrid ? "#fff" : isDark ? "#cbd5e1" : "#475569",
                  "&:hover": {
                    background: !vistaGrid ? "#01579b" : alpha("#01579b", 0.08),
                  },
                }}
              >
                Lista
              </Button>
            </Paper>
          </Box>

          {loadingCursos ? (
            <Grid container spacing={3}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Grid size={{ xs: 12, sm: vistaGrid ? 6 : 12, md: vistaGrid ? 4 : 12 }} key={i}>
                  <Skeleton
                    variant="rectangular"
                    height={vistaGrid ? 430 : 200}
                    sx={{ borderRadius: "18px" }}
                  />
                </Grid>
              ))}
            </Grid>
          ) : cursos.length === 0 ? (
            <Alert
              severity="info"
              sx={{
                borderRadius: "16px",
                fontSize: "1rem",
                py: 3,
              }}
            >
              No hay cursos disponibles en este momento. Por favor, vuelve más tarde.
            </Alert>
          ) : (
            <>
              {vistaGrid ? (
                <Grid container spacing={3}>
                  {cursosPaginados.map((curso, index) => {
                    const ocupacion =
                      curso.cupos_totales > 0
                        ? ((curso.cupos_totales - curso.cupos_disponibles) / curso.cupos_totales) *
                          100
                        : 0;
                    const esPopular = ocupacion > 70;
                    const cuposColor =
                      curso.cupos_disponibles > 10
                        ? "#10b981"
                        : curso.cupos_disponibles > 5
                        ? "#f59e0b"
                        : "#ef4444";

                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={curso.id}>
                        <Fade in timeout={200 + index * 50}>
                          <Card
                            elevation={0}
                            onClick={() => curso.cupos_disponibles > 0 && handleInscribirse(curso)}
                            sx={{
                              height: "100%",
                              display: "flex",
                              flexDirection: "column",
                              borderRadius: "24px",
                              overflow: "hidden",
                              cursor: curso.cupos_disponibles > 0 ? "pointer" : "default",
                              border: `1px solid ${
                                isDark ? "rgba(255,255,255,0.08)" : "rgba(15, 23, 42, 0.08)"
                              }`,
                              position: "relative",
                              background: isDark ? "rgba(255,255,255,0.025)" : "#ffffff",
                              transition: "all 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                              "&:hover": {
                                transform: "translateY(-8px)",
                                borderColor: isDark ? "#facc15" : "#01579b",
                                boxShadow: isDark
                                  ? "0 20px 40px -12px rgba(250, 204, 21, 0.2)"
                                  : "0 20px 40px -12px rgba(1, 87, 155, 0.16)",
                                "& .curso-image": {
                                  transform: "scale(1.06)",
                                },
                                "& .curso-cta": {
                                  bgcolor: "#facc15",
                                  color: "#111827",
                                  borderColor: "#facc15",
                                },
                              },
                            }}
                          >
                            {/* Imagen limpia estilo lookbook */}
                            <Box
                              sx={{
                                position: "relative",
                                height: 235,
                                overflow: "hidden",
                                background: curso.foto_url
                                  ? "transparent"
                                  : "linear-gradient(135deg, #01579b 0%, #0288d1 100%)",
                              }}
                            >
                              {curso.foto_url ? (
                                <CardMedia
                                  component="img"
                                  image={curso.foto_url}
                                  alt={curso.nombre}
                                  className="curso-image"
                                  sx={{
                                    height: "100%",
                                    objectFit: "cover",
                                    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                                  }}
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
                                  <School sx={{ fontSize: 72, color: alpha("#fff", 0.45) }} />
                                </Box>
                              )}

                              {/* Gradiente inferior sutil para legibilidad de badge */}
                              <Box
                                sx={{
                                  position: "absolute",
                                  inset: 0,
                                  background:
                                    "linear-gradient(to top, rgba(2,6,23,0.45) 0%, transparent 45%)",
                                  pointerEvents: "none",
                                }}
                              />

                              {esPopular && (
                                <Chip
                                  icon={<Star sx={{ color: "#111827 !important", fontSize: 14 }} />}
                                  label="Popular"
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 14,
                                    right: 14,
                                    zIndex: 2,
                                    height: 24,
                                    bgcolor: "#facc15",
                                    color: "#111827",
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 800,
                                    fontSize: "0.7rem",
                                    borderRadius: "50px",
                                  }}
                                />
                              )}

                              <Chip
                                label={`${curso.cupos_disponibles} cupos`}
                                size="small"
                                sx={{
                                  position: "absolute",
                                  bottom: 14,
                                  left: 14,
                                  zIndex: 2,
                                  height: 24,
                                  backdropFilter: "blur(8px)",
                                  bgcolor: alpha(cuposColor, 0.88),
                                  color: "#fff",
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 700,
                                  fontSize: "0.7rem",
                                  borderRadius: "50px",
                                }}
                              />
                            </Box>

                            {/* Cuerpo editorial */}
                            <CardContent
                              sx={{
                                flexGrow: 1,
                                p: 3,
                                display: "flex",
                                flexDirection: "column",
                              }}
                            >
                              {(curso.dias_semana || curso.hora_inicio) && (
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 700,
                                    fontSize: "0.68rem",
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    color: isDark ? "#38bdf8" : "#0288d1",
                                    mb: 0.7,
                                  }}
                                >
                                  {[
                                    curso.dias_semana,
                                    curso.hora_inicio
                                      ? `${curso.hora_inicio} - ${curso.hora_fin}`
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </Typography>
                              )}

                              <Typography
                                variant="h6"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  mb: 0.8,
                                  lineHeight: 1.25,
                                  fontSize: "1.12rem",
                                  color: isDark ? "#ffffff" : "#0f172a",
                                }}
                              >
                                {curso.nombre}
                              </Typography>

                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  color: isDark ? "#94a3b8" : "#64748b",
                                  mb: 2.5,
                                  lineHeight: 1.55,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  fontSize: "0.84rem",
                                }}
                              >
                                {curso.descripcion}
                              </Typography>

                              <Box
                                sx={{
                                  mt: "auto",
                                  pt: 2,
                                  borderTop: `1px solid ${
                                    isDark ? "rgba(255,255,255,0.06)" : "rgba(15, 23, 42, 0.06)"
                                  }`,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1.5,
                                }}
                              >
                                <Typography
                                  variant="h5"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 900,
                                    fontSize: "1.45rem",
                                    letterSpacing: "-0.02em",
                                    color: isDark ? "#facc15" : "#01579b",
                                  }}
                                >
                                  Bs. {curso.costo}
                                </Typography>

                                <Button
                                  className="curso-cta"
                                  variant="outlined"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleInscribirse(curso);
                                  }}
                                  disabled={curso.cupos_disponibles === 0}
                                  endIcon={
                                    curso.cupos_disponibles > 0 ? <ChevronRightIcon /> : undefined
                                  }
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    borderRadius: "50px",
                                    px: 2.2,
                                    py: 0.85,
                                    fontWeight: 800,
                                    fontSize: "0.82rem",
                                    textTransform: "none",
                                    borderWidth: 1.5,
                                    borderColor: isDark
                                      ? "rgba(255,255,255,0.22)"
                                      : "rgba(15, 23, 42, 0.18)",
                                    color: isDark ? "#ffffff" : "#0f172a",
                                    transition: "all 0.25s ease",
                                  }}
                                >
                                  {curso.cupos_disponibles === 0 ? "Agotado" : "Inscribirme"}
                                </Button>
                              </Box>
                            </CardContent>
                          </Card>
                        </Fade>
                      </Grid>
                    );
                  })}
                </Grid>
              ) : (
                // Vista Lista
                <Stack spacing={3}>
                  {cursosPaginados.map((curso, index) => {
                    const ocupacion =
                      curso.cupos_totales > 0
                        ? ((curso.cupos_totales - curso.cupos_disponibles) / curso.cupos_totales) *
                          100
                        : 0;
                    const esPopular = ocupacion > 70;
                    const cuposColor =
                      curso.cupos_disponibles > 10
                        ? "#10b981"
                        : curso.cupos_disponibles > 5
                        ? "#f59e0b"
                        : "#ef4444";

                    return (
                      <Fade in timeout={200 + index * 50} key={curso.id}>
                        <Card
                          sx={{
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            overflow: "hidden",
                            borderRadius: "18px",
                            border: `1.5px solid ${
                              isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
                            }`,
                            background: isDark ? "rgba(255,255,255,0.03)" : "#ffffff",
                            boxShadow: isDark
                              ? "0 8px 24px rgba(0,0,0,0.3)"
                              : "0 8px 24px rgba(1, 87, 155, 0.05)",
                            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                            position: "relative",
                            "&:hover": {
                              transform: "translateX(6px)",
                              borderColor: isDark ? "#facc15" : "#01579b",
                              boxShadow: isDark
                                ? "0 12px 32px rgba(250, 204, 21, 0.14)"
                                : "0 12px 32px rgba(1, 87, 155, 0.12)",
                              "& .curso-image-list": {
                                transform: "scale(1.06)",
                              },
                            },
                          }}
                        >
                          {esPopular && (
                            <Chip
                              icon={<Star sx={{ color: "#111827 !important" }} />}
                              label="Popular"
                              size="small"
                              sx={{
                                position: "absolute",
                                top: 12,
                                left: { xs: 12, sm: 200 },
                                zIndex: 2,
                                bgcolor: "#facc15",
                                color: "#111827",
                                fontWeight: 800,
                              }}
                            />
                          )}

                          {/* Imagen */}
                          <Box
                            sx={{
                              width: { xs: "100%", sm: 270 },
                              height: { xs: 195, sm: "auto" },
                              minHeight: { sm: 210 },
                              position: "relative",
                              overflow: "hidden",
                              background: curso.foto_url
                                ? "transparent"
                                : "linear-gradient(135deg, #01579b, #0288d1)",
                            }}
                          >
                            {curso.foto_url ? (
                              <CardMedia
                                component="img"
                                image={curso.foto_url}
                                alt={curso.nombre}
                                className="curso-image-list"
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                  transition: "transform 0.5s",
                                }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <School sx={{ fontSize: 74, color: alpha("#fff", 0.45) }} />
                              </Box>
                            )}

                            <Chip
                              icon={<EventSeat sx={{ color: "#fff !important", fontSize: 15 }} />}
                              label={`${curso.cupos_disponibles} cupos`}
                              size="small"
                              sx={{
                                position: "absolute",
                                bottom: 12,
                                left: 12,
                                bgcolor: alpha(cuposColor, 0.92),
                                color: "#fff",
                                fontWeight: 700,
                              }}
                            />
                          </Box>

                          {/* Contenido */}
                          <Box
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: { xs: "column", md: "row" },
                              p: 3,
                            }}
                          >
                            <Box sx={{ flex: 1, mb: { xs: 3, md: 0 }, pr: { md: 3 } }}>
                              <Typography
                                variant="h5"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  mb: 1,
                                  fontSize: "1.2rem",
                                }}
                              >
                                {curso.nombre}
                              </Typography>

                              <Typography
                                variant="body2"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  color: isDark ? "#94a3b8" : "#64748b",
                                  mb: 2.5,
                                  lineHeight: 1.7,
                                }}
                              >
                                {curso.descripcion}
                              </Typography>

                              <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
                                {curso.dias_semana && (
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <CalendarMonth sx={{ color: "#0288d1", fontSize: 20 }} />
                                    <Box>
                                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                        Días
                                      </Typography>
                                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {curso.dias_semana}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                )}

                                {curso.hora_inicio && (
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <AccessTime sx={{ color: "#10b981", fontSize: 20 }} />
                                    <Box>
                                      <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                        Horario
                                      </Typography>
                                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        {curso.hora_inicio} - {curso.hora_fin}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                )}

                                <Stack direction="row" alignItems="center" spacing={1}>
                                  <Group sx={{ color: "#f59e0b", fontSize: 20 }} />
                                  <Box>
                                    <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                      Inscritos
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                      {curso.cupos_totales - curso.cupos_disponibles} /{" "}
                                      {curso.cupos_totales}
                                    </Typography>
                                  </Box>
                                </Stack>
                              </Stack>

                              <Box sx={{ mt: 2 }}>
                                <LinearProgress
                                  variant="determinate"
                                  value={ocupacion}
                                  sx={{
                                    height: 7,
                                    borderRadius: 4,
                                    backgroundColor: isDark
                                      ? alpha("#fff", 0.08)
                                      : alpha("#000", 0.06),
                                    "& .MuiLinearProgress-bar": {
                                      borderRadius: 4,
                                      background: `linear-gradient(90deg, ${cuposColor}, ${alpha(
                                        cuposColor,
                                        0.7
                                      )})`,
                                    },
                                  }}
                                />
                              </Box>
                            </Box>

                            {/* Precio y acción */}
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                alignItems: { xs: "stretch", md: "flex-end" },
                                minWidth: { md: 210 },
                              }}
                            >
                              <Box sx={{ textAlign: { xs: "left", md: "right" }, mb: 2 }}>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: isDark ? "#94a3b8" : "#64748b",
                                    display: "block",
                                    mb: 0.5,
                                    fontWeight: 600,
                                  }}
                                >
                                  Precio individual
                                </Typography>
                                <Typography
                                  variant="h4"
                                  sx={{
                                    fontFamily: "'Montserrat', sans-serif",
                                    fontWeight: 900,
                                    color: isDark ? "#facc15" : "#01579b",
                                    mb: 1,
                                  }}
                                >
                                  Bs. {curso.costo}
                                </Typography>
                                <Box
                                  sx={{
                                    background: isDark
                                      ? "rgba(2, 136, 209, 0.12)"
                                      : "rgba(1, 87, 155, 0.08)",
                                    borderRadius: "8px",
                                    px: 1.5,
                                    py: 0.7,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <Savings
                                    sx={{
                                      fontSize: 15,
                                      color: isDark ? "#38bdf8" : "#01579b",
                                    }}
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: isDark ? "#38bdf8" : "#01579b",
                                      fontWeight: 700,
                                    }}
                                  >
                                    Ahorra con paquete
                                  </Typography>
                                </Box>
                              </Box>

                              <Button
                                variant="contained"
                                size="large"
                                fullWidth
                                onClick={() => handleInscribirse(curso)}
                                disabled={curso.cupos_disponibles === 0}
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  backgroundColor:
                                    curso.cupos_disponibles === 0 ? "grey" : "#facc15",
                                  color: "#111827",
                                  fontWeight: 900,
                                  py: 1.4,
                                  borderRadius: "12px",
                                  textTransform: "none",
                                  fontSize: "0.95rem",
                                  boxShadow: "0 6px 18px rgba(250, 204, 21, 0.3)",
                                  "&:hover": {
                                    backgroundColor:
                                      curso.cupos_disponibles === 0 ? "grey" : "#f59e0b",
                                    transform: "translateY(-2px)",
                                  },
                                  transition: "all 0.2s",
                                }}
                              >
                                {curso.cupos_disponibles === 0
                                  ? "Curso Agotado"
                                  : "Inscribirme Ahora"}
                              </Button>
                            </Box>
                          </Box>
                        </Card>
                      </Fade>
                    );
                  })}
                </Stack>
              )}

              {/* Paginación */}
              {totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    size="large"
                    sx={{
                      "& .MuiPaginationItem-root": {
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 700,
                        fontSize: "1rem",
                        "&.Mui-selected": {
                          backgroundColor: "#01579b",
                          color: "#fff",
                          "&:hover": {
                            backgroundColor: "#0277bd",
                          },
                        },
                      },
                    }}
                  />
                </Box>
              )}
            </>
          )}
        </Box>
      </Container>

      {/* Footer oficial */}
      <Footer />
    </Box>
  );
}
