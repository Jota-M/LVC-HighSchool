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
  TextField,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  EventAvailable,
  School,
  CalendarMonth,
  Star,
  AccessTime,
  Savings,
  EmojiEvents,
  GridView,
  ViewList,
  Bolt,
  LocalOffer,
  MenuBook,
  Palette,
  Science,
  Search,
  Close,
  ChevronRight as ChevronRightIcon,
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

const pulseDot = keyframes`
  0%, 100% {
    opacity: 1;
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.55);
  }
  50% {
    opacity: 0.85;
    box-shadow: 0 0 0 6px rgba(16, 185, 129, 0);
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const MINI_CARD_ICONS = [School, MenuBook, Palette, Science, EmojiEvents];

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

interface CursoImageFrameProps {
  fotoUrl: string | null;
  nombre: string;
  isDark: boolean;
  className?: string;
  iconSize?: number;
}

const CursoImageFrame: React.FC<CursoImageFrameProps> = ({
  fotoUrl,
  nombre,
  isDark,
  className,
  iconSize = 72,
}) => {
  if (!fotoUrl) {
    return (
      <Box
        sx={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #01579b 0%, #0288d1 100%)",
        }}
      >
        <School sx={{ fontSize: iconSize, color: alpha("#fff", 0.45) }} />
      </Box>
    );
  }

  return (
    <>
      <Box
        component="img"
        src={fotoUrl}
        alt=""
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.18)",
          filter: isDark
            ? "blur(18px) brightness(0.45) saturate(1.2)"
            : "blur(18px) brightness(0.92) saturate(1.15)",
          opacity: isDark ? 0.8 : 0.45,
          pointerEvents: "none",
        }}
      />
      <CardMedia
        component="img"
        image={fotoUrl}
        alt={nombre}
        className={className}
        sx={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          height: "100%",
          objectFit: "contain",
          objectPosition: "center",
          display: "block",
          transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </>
  );
};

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
            borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(15, 23, 42, 0.05)"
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
  const [searchQuery, setSearchQuery] = useState("");
  const [diasFiltro, setDiasFiltro] = useState<string>("todos");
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

  // Ordenar ofertas: mayor ahorro / destacadas ("Top") primero, hasta la opción base
  const paquetesOrdenados = useMemo(() => {
    const getMetrics = (p: PaqueteVacacional) => {
      const esVolumen = p.tipo_regla === "precio_unitario_desde";
      const precioRegla = Number(p.precio);
      const precioUnitario = esVolumen
        ? precioRegla
        : p.cantidad_cursos > 0
          ? precioRegla / p.cantidad_cursos
          : precioRegla;
      const porcentajeAhorro =
        precioBaseUnitario > 0
          ? Math.max(0, ((precioBaseUnitario - precioUnitario) / precioBaseUnitario) * 100)
          : 0;
      const esDestacado = esVolumen || p.cantidad_cursos === 3 ? 1 : 0;
      return { precioUnitario, porcentajeAhorro, esDestacado };
    };

    return [...paquetes].sort((a, b) => {
      const ma = getMetrics(a);
      const mb = getMetrics(b);
      if (Math.abs(mb.porcentajeAhorro - ma.porcentajeAhorro) > 0.5) {
        return mb.porcentajeAhorro - ma.porcentajeAhorro;
      }
      if (mb.esDestacado !== ma.esDestacado) {
        return mb.esDestacado - ma.esDestacado;
      }
      if (b.cantidad_cursos !== a.cantidad_cursos) {
        return b.cantidad_cursos - a.cantidad_cursos;
      }
      return ma.precioUnitario - mb.precioUnitario;
    });
  }, [paquetes, precioBaseUnitario]);

  const costosPositivos = cursos
    .map((c) => Number(c.costo))
    .filter((n) => Number.isFinite(n) && n > 0);
  const precioMinimo =
    costosPositivos.length > 0
      ? Math.min(...costosPositivos)
      : precioBaseUnitario > 0
        ? precioBaseUnitario
        : 0;

  const opcionesDias = useMemo(() => {
    const set = new Set<string>();
    cursos.forEach((c) => {
      const label = formatDiasCortos(c.dias_semana);
      if (label) set.add(label);
    });
    return Array.from(set);
  }, [cursos]);

  const cursosFiltrados = useMemo(() => {
    const q = normalizarTexto(searchQuery);
    return cursos.filter((curso) => {
      if (diasFiltro !== "todos" && formatDiasCortos(curso.dias_semana) !== diasFiltro) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizarTexto(
        `${curso.nombre} ${curso.descripcion || ""} ${curso.dias_semana || ""} ${formatDiasCortos(curso.dias_semana)} ${formatHoraCorta(curso.hora_inicio)} ${formatHoraCorta(curso.hora_fin)}`
      );
      return haystack.includes(q);
    });
  }, [cursos, searchQuery, diasFiltro]);

  // Paginación (12 cursos por página)
  const cursosPerPage = 12;
  const totalPages = Math.ceil(cursosFiltrados.length / cursosPerPage);
  const startIndex = (currentPage - 1) * cursosPerPage;
  const cursosPaginados = cursosFiltrados.slice(startIndex, startIndex + cursosPerPage);

  const handleLimpiarFiltros = () => {
    setSearchQuery("");
    setDiasFiltro("todos");
    setCurrentPage(1);
  };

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
        <Box
          sx={{
            width: "100%",
            maxWidth: "1600px",
            mx: "auto",
            px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
            pt: { xs: 13, md: 15 },
            pb: 10,
          }}
        >
          <Skeleton variant="rectangular" height={280} sx={{ borderRadius: "20px", mb: 5 }} />
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((i) => (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={i}>
                <Skeleton variant="rectangular" height={360} sx={{ borderRadius: "18px" }} />
              </Grid>
            ))}
          </Grid>
        </Box>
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

      {/* ======================================================== */}
      {/* HERO SECTION FULL-BLEED 100%                             */}
      {/* ======================================================== */}
      <Box
        sx={{
          width: "100%",
          position: "relative",
          overflow: "hidden",
          pt: { xs: 13, md: 15 },
          pb: { xs: 5, md: 6.5 },
          background: isDark
            ? "linear-gradient(135deg, #020c1b 0%, #071b33 50%, #091229 100%)"
            : "linear-gradient(135deg, #edf6ff 0%, #e0f2fe 48%, #f8fafc 100%)",
          borderBottom: `1px solid ${isDark ? "rgba(56, 189, 248, 0.14)" : "rgba(1, 87, 155, 0.12)"
            }`,
        }}
      >
        {/* Brillos radiales decorativos a lo ancho */}
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            top: "-30%",
            right: "-8%",
            width: { xs: 320, md: 560 },
            height: { xs: 320, md: 560 },
            borderRadius: "50%",
            background: isDark
              ? "radial-gradient(circle, rgba(2, 136, 209, 0.2), transparent 68%)"
              : "radial-gradient(circle, rgba(2, 136, 209, 0.14), transparent 68%)",
            pointerEvents: "none",
          }}
        />
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            bottom: "-40%",
            left: "-6%",
            width: { xs: 280, md: 480 },
            height: { xs: 280, md: 480 },
            borderRadius: "50%",
            background: isDark
              ? "radial-gradient(circle, rgba(250, 204, 21, 0.1), transparent 70%)"
              : "radial-gradient(circle, rgba(250, 204, 21, 0.14), transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <Box
          sx={{
            width: "100%",
            maxWidth: "1600px",
            mx: "auto",
            px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
            position: "relative",
            zIndex: 1,
            animation: `${fadeInUp} 0.55s ease-out forwards`,
          }}
        >
          <Grid container spacing={{ xs: 3, md: 6 }} alignItems="center">
            {/* Columna izquierda: texto y acciones */}
            <Grid size={{ xs: 12, md: 7 }}>
              {/* Pill de estado */}
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  px: 1.6,
                  py: 0.65,
                  mb: 2,
                  borderRadius: "50px",
                  bgcolor: isDark
                    ? "rgba(16, 185, 129, 0.12)"
                    : "rgba(16, 185, 129, 0.11)",
                  border: `1px solid ${isDark ? "rgba(16, 185, 129, 0.3)" : "rgba(16, 185, 129, 0.28)"
                    }`,
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    bgcolor: "#10b981",
                    flexShrink: 0,
                    animation: `${pulseDot} 2.2s ease-in-out infinite`,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 700,
                    fontSize: "0.75rem",
                    color: isDark ? "#34d399" : "#047857",
                    letterSpacing: "0.02em",
                  }}
                >
                  Inscripciones abiertas · {periodoRango}
                </Typography>
              </Box>

              {/* Título principal */}
              <Typography
                variant="h1"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: { xs: "1.85rem", sm: "2.35rem", md: "2.85rem" },
                  fontWeight: 900,
                  color: isDark ? "#ffffff" : "#01579b",
                  letterSpacing: "-0.02em",
                  lineHeight: 1.15,
                  mb: 1,
                }}
              >
                {periodo?.nombre || "Cursos Vacacionales"}
              </Typography>

              {/* Subtítulo acentuado */}
              <Typography
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: { xs: "0.95rem", md: "1.05rem" },
                  fontWeight: 700,
                  color: isDark ? "#facc15" : "#0288d1",
                  mb: 1.5,
                }}
              >
                Aprende, crea y diviértete en grupos reducidos
              </Typography>

              {/* Descripción concisa */}
              <Typography
                variant="body1"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  maxWidth: 660,
                  color: isDark ? "rgba(255, 255, 255, 0.78)" : "#334155",
                  lineHeight: 1.65,
                  fontSize: { xs: "0.92rem", md: "1rem" },
                  animation: `${fadeIn} 0.6s ease forwards`,
                }}
              >
                {periodo?.descripcion ||
                  "Aprovecha las vacaciones para reforzar conocimientos, descubrir nuevas habilidades y disfrutar de una experiencia formativa única."}
              </Typography>

              {/* Acciones */}
              <Stack
                direction="row"
                spacing={1.5}
                flexWrap="wrap"
                useFlexGap
                sx={{ mt: 2.5 }}
              >
                <Button
                  variant="contained"
                  onClick={() => router.push("/cursos-vacacionales/inscripcion")}
                  startIcon={<EventAvailable />}
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    backgroundColor: "#facc15",
                    color: "#111827",
                    px: 3,
                    py: 1.2,
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    borderRadius: "12px",
                    textTransform: "none",
                    boxShadow: "0px 6px 18px rgba(250, 204, 21, 0.32)",
                    "&:hover": {
                      backgroundColor: "#f59e0b",
                      transform: "translateY(-2px)",
                      boxShadow: "0px 10px 22px rgba(249, 168, 37, 0.42)",
                    },
                    transition: "all 0.25s ease",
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
                    borderColor: isDark
                      ? "rgba(255,255,255,0.28)"
                      : "rgba(1, 87, 155, 0.35)",
                    bgcolor: isDark ? "transparent" : "rgba(255,255,255,0.65)",
                    borderWidth: 1.5,
                    px: 2.2,
                    py: 1.2,
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    borderRadius: "12px",
                    textTransform: "none",
                    "&:hover": {
                      borderWidth: 1.5,
                      borderColor: isDark ? "#facc15" : "#01579b",
                      backgroundColor: isDark
                        ? "rgba(250, 204, 21, 0.08)"
                        : "rgba(1, 87, 155, 0.06)",
                      transform: "translateY(-2px)",
                    },
                    transition: "all 0.25s ease",
                  }}
                >
                  Ver cursos
                </Button>

                <Button
                  variant="text"
                  onClick={() => scrollToSection("paquetes-section")}
                  startIcon={<LocalOffer />}
                  sx={{
                    fontFamily: "'Montserrat', sans-serif",
                    color: isDark ? "#facc15" : "#01579b",
                    px: 1.8,
                    py: 1.2,
                    fontSize: "0.9rem",
                    fontWeight: 700,
                    borderRadius: "12px",
                    textTransform: "none",
                    "&:hover": {
                      backgroundColor: isDark
                        ? "rgba(250, 204, 21, 0.08)"
                        : "rgba(1, 87, 155, 0.06)",
                    },
                  }}
                >
                  Paquetes
                </Button>
              </Stack>
            </Grid>

            {/* Columna derecha: tarjeta resumen de temporada */}
            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: "20px",
                  p: { xs: 2.5, md: 3.2 },
                  background: isDark
                    ? "linear-gradient(145deg, rgba(1, 87, 155, 0.35), rgba(15, 23, 42, 0.85))"
                    : "linear-gradient(145deg, #01579b 0%, #0277bd 60%, #0288d1 100%)",
                  color: "#ffffff",
                  border: isDark
                    ? "1px solid rgba(56, 189, 248, 0.2)"
                    : "1px solid rgba(255,255,255,0.18)",
                  boxShadow: isDark
                    ? "0 16px 36px rgba(0,0,0,0.4)"
                    : "0 16px 36px -12px rgba(1, 87, 155, 0.45)",
                }}
              >
                {/* Brillo radial decorativo */}
                <Box
                  aria-hidden="true"
                  sx={{
                    position: "absolute",
                    top: -60,
                    right: -60,
                    width: 180,
                    height: 180,
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, rgba(250, 204, 21, 0.24), transparent 70%)",
                    pointerEvents: "none",
                  }}
                />

                <Box sx={{ position: "relative", zIndex: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: "0.7rem",
                      letterSpacing: "0.12em",
                      fontWeight: 800,
                      color: "#facc15",
                      textTransform: "uppercase",
                      display: "block",
                    }}
                  >
                    Resumen de temporada
                  </Typography>

                  <Grid container spacing={1.5} sx={{ mt: 1 }}>
                    <Grid size={{ xs: 6 }}>
                      <Box
                        sx={{
                          bgcolor: "rgba(255,255,255,0.1)",
                          borderRadius: "14px",
                          p: 1.8,
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 900,
                            fontSize: "1.65rem",
                            lineHeight: 1.1,
                            color: "#ffffff",
                          }}
                        >
                          {cursos.length}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            color: "rgba(255,255,255,0.82)",
                            fontWeight: 600,
                            fontSize: "0.72rem",
                          }}
                        >
                          Cursos disponibles
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 6 }}>
                      <Box
                        sx={{
                          bgcolor: "rgba(255,255,255,0.1)",
                          borderRadius: "14px",
                          p: 1.8,
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 900,
                            fontSize: "1.65rem",
                            lineHeight: 1.1,
                            color: "#ffffff",
                          }}
                        >
                          {paquetes.length}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            color: "rgba(255,255,255,0.82)",
                            fontWeight: 600,
                            fontSize: "0.72rem",
                          }}
                        >
                          Paquetes promo
                        </Typography>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Box
                        sx={{
                          bgcolor: "rgba(255,255,255,0.1)",
                          borderRadius: "14px",
                          px: 1.8,
                          py: 1.35,
                          border: "1px solid rgba(255,255,255,0.1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 1.2,
                          flexWrap: "wrap",
                        }}
                      >
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <CalendarMonth sx={{ fontSize: 18, color: "#facc15" }} />
                          <Typography
                            variant="caption"
                            sx={{
                              fontFamily: "'Montserrat', sans-serif",
                              color: "rgba(255,255,255,0.92)",
                              fontWeight: 600,
                              fontSize: "0.76rem",
                            }}
                          >
                            Periodo vigente: {periodoRango}
                          </Typography>
                        </Stack>

                        {precioMinimo > 0 && (
                          <Chip
                            label={`Desde Bs. ${precioMinimo % 1 === 0 ? precioMinimo : precioMinimo.toFixed(0)}`}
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
                        )}
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Mini tira de vista previa de cursos */}
                  {cursos.length > 0 && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      sx={{
                        mt: 2.2,
                        pt: 2,
                        borderTop: "1px solid rgba(255,255,255,0.14)",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center" }}>
                        {cursos.slice(0, 4).map((curso, idx) => (
                          <Box
                            key={curso.id}
                            sx={{
                              width: 36,
                              height: 36,
                              borderRadius: "10px",
                              overflow: "hidden",
                              border: "2px solid rgba(255,255,255,0.85)",
                              bgcolor: "rgba(15, 23, 42, 0.5)",
                              ml: idx === 0 ? 0 : -1.2,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                              zIndex: 4 - idx,
                            }}
                          >
                            {curso.foto_url ? (
                              <Box
                                component="img"
                                src={curso.foto_url}
                                alt={curso.nombre}
                                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                              />
                            ) : (
                              <School sx={{ fontSize: 18, color: "#facc15" }} />
                            )}
                          </Box>
                        ))}
                      </Box>

                      <Typography
                        variant="caption"
                        sx={{
                          fontFamily: "'Montserrat', sans-serif",
                          color: "rgba(255,255,255,0.88)",
                          fontWeight: 600,
                          fontSize: "0.75rem",
                          lineHeight: 1.35,
                        }}
                      >
                        {paquetes.length > 0
                          ? `Elige 1 taller o combina en paquete`
                          : `${cursos.length} talleres disponibles`}
                      </Typography>
                    </Stack>
                  )}
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>

      {/* ======================================================== */}
      {/* CONTENIDO PRINCIPAL (ANCHO COMPLETO HASTA 1600px)        */}
      {/* ======================================================== */}
      <Box
        sx={{
          width: "100%",
          maxWidth: "1600px",
          mx: "auto",
          px: { xs: 2.5, sm: 4, md: 6, lg: 8 },
          pt: { xs: 4, md: 5 },
          position: "relative",
          zIndex: 1,
        }}
      >

        {/* ======================================================== */}
        {/* PAQUETES PROMOCIONALES (Cards estilo Docente/Notas)      */}
        {/* ======================================================== */}
        <Box id="paquetes-section" sx={{ py: { xs: 2, md: 3 }, scrollMarginTop: "100px" }}>
          <Box sx={{ textAlign: "center", mb: 3.5 }}>
            <Typography
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                color: isDark ? "#facc15" : "#01579b",
                fontWeight: 800,
                fontSize: "0.78rem",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                mb: 0.6,
              }}
            >
              Ofertas especiales
            </Typography>

            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                color: isDark ? "#ffffff" : "#0f172a",
                mb: 1,
                fontSize: { xs: "1.5rem", md: "1.95rem" },
                letterSpacing: "-0.015em",
              }}
            >
              Paquetes promocionales
            </Typography>

            <Typography
              variant="body2"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                maxWidth: 620,
                mx: "auto",
                color: isDark ? "#94a3b8" : "#64748b",
                fontSize: { xs: "0.9rem", md: "0.96rem" },
                lineHeight: 1.6,
              }}
            >
              Ahorra inscribiéndote en múltiples cursos con nuestras tarifas preferenciales por paquete
            </Typography>
          </Box>

          {loadingPaquetes ? (
            <Grid container spacing={3} justifyContent="center">
              {[1, 2, 3, 4].map((i) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={i}>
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
              {paquetesOrdenados.map((paquete, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4, lg: paquetesOrdenados.length >= 4 ? 3 : 4 }} key={paquete.id}>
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

        {/* Separador sutil */}
        <Box
          sx={{
            width: "100%",
            borderTop: "1px solid",
            borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(15, 23, 42, 0.08)",
            my: { xs: 4, md: 5 },
          }}
        />

        {/* ======================================================== */}
        {/* CURSOS INDIVIDUALES                                      */}
        {/* ======================================================== */}
        <Box id="cursos-section" sx={{ pb: { xs: 10, md: 14 }, scrollMarginTop: "100px" }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", md: "flex-end" },
              gap: 2,
              mb: 4,
            }}
          >
            <Box sx={{ textAlign: "left" }}>
              <Typography
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  color: isDark ? "#facc15" : "#01579b",
                  fontWeight: 800,
                  fontSize: "0.78rem",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  mb: 0.6,
                }}
              >
                Cursos individuales
              </Typography>

              <Typography
                variant="h2"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  color: isDark ? "#ffffff" : "#0f172a",
                  mb: 0.8,
                  fontSize: { xs: "1.5rem", md: "1.95rem" },
                  letterSpacing: "-0.015em",
                }}
              >
                Explora nuestros cursos
              </Typography>

              <Typography
                variant="body2"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  color: isDark ? "#94a3b8" : "#64748b",
                  maxWidth: 620,
                  fontSize: { xs: "0.9rem", md: "0.96rem" },
                  lineHeight: 1.6,
                }}
              >
                También puedes inscribirte en cursos individuales. Elige el taller o área de tu preferencia.
              </Typography>
            </Box>

            {/* Toggle Vista */}
            <Paper
              elevation={0}
              sx={{
                display: "inline-flex",
                flexShrink: 0,
                p: 0.6,
                borderRadius: "12px",
                background: isDark ? "rgba(255,255,255,0.05)" : "rgba(1, 87, 155, 0.06)",
                border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
                  }`,
              }}
            >
              <Button
                onClick={() => setVistaGrid(true)}
                startIcon={<GridView />}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  px: 2.2,
                  py: 0.85,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.84rem",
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
                  px: 2.2,
                  py: 0.85,
                  borderRadius: "9px",
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "0.84rem",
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

          {/* Barra de búsqueda y filtro rápido por días */}
          {!loadingCursos && cursos.length > 0 && (
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", md: "row" },
                alignItems: { xs: "stretch", md: "center" },
                justifyContent: "space-between",
                gap: 2,
                mb: 3.5,
              }}
            >
              <TextField
                size="small"
                fullWidth
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Buscar taller, materia o nivel..."
                inputProps={{ "aria-label": "Buscar cursos" }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 19, color: isDark ? "#94a3b8" : "#64748b" }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        aria-label="Limpiar búsqueda"
                        onClick={() => {
                          setSearchQuery("");
                          setCurrentPage(1);
                        }}
                        sx={{ color: isDark ? "#94a3b8" : "#64748b" }}
                      >
                        <Close sx={{ fontSize: 17 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  maxWidth: { md: 420 },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: "0.88rem",
                    bgcolor: isDark ? "rgba(255,255,255,0.04)" : "#ffffff",
                    "& fieldset": {
                      borderColor: isDark
                        ? "rgba(255,255,255,0.12)"
                        : "rgba(1, 87, 155, 0.16)",
                    },
                    "&:hover fieldset": {
                      borderColor: isDark ? "rgba(250, 204, 21, 0.45)" : "#0288d1",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: isDark ? "#facc15" : "#01579b",
                      borderWidth: 1.5,
                    },
                  },
                }}
              />

              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                flexWrap="wrap"
                useFlexGap
              >
                {opcionesDias.length > 1 && (
                  <>
                    <Chip
                      label="Todos"
                      onClick={() => {
                        setDiasFiltro("todos");
                        setCurrentPage(1);
                      }}
                      sx={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 700,
                        fontSize: "0.78rem",
                        borderRadius: "10px",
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
                        "&:hover": {
                          bgcolor:
                            diasFiltro === "todos"
                              ? isDark
                                ? "#f59e0b"
                                : "#0277bd"
                              : isDark
                                ? "rgba(255,255,255,0.1)"
                                : "rgba(1, 87, 155, 0.13)",
                        },
                      }}
                    />
                    {opcionesDias.map((dia) => {
                      const activo = diasFiltro === dia;
                      return (
                        <Chip
                          key={dia}
                          label={dia}
                          onClick={() => {
                            setDiasFiltro(activo ? "todos" : dia);
                            setCurrentPage(1);
                          }}
                          sx={{
                            fontFamily: "'Montserrat', sans-serif",
                            fontWeight: 700,
                            fontSize: "0.78rem",
                            borderRadius: "10px",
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
                            "&:hover": {
                              bgcolor: activo
                                ? isDark
                                  ? "#f59e0b"
                                  : "#0277bd"
                                : isDark
                                  ? "rgba(255,255,255,0.1)"
                                  : "rgba(1, 87, 155, 0.13)",
                            },
                          }}
                        />
                      );
                    })}
                  </>
                )}

                {(searchQuery.trim() !== "" || diasFiltro !== "todos") && (
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 600,
                      color: isDark ? "#94a3b8" : "#64748b",
                      ml: 0.5,
                    }}
                  >
                    {cursosFiltrados.length} de {cursos.length} cursos
                  </Typography>
                )}
              </Stack>
            </Box>
          )}

          {loadingCursos ? (
            <Grid container spacing={3}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Grid
                  size={{ xs: 12, sm: vistaGrid ? 6 : 12, md: vistaGrid ? 4 : 12, xl: vistaGrid ? 3 : 12 }}
                  key={i}
                >
                  <Skeleton
                    variant="rectangular"
                    height={vistaGrid ? 340 : 200}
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
          ) : cursosFiltrados.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: "20px",
                bgcolor: isDark ? "rgba(255,255,255,0.03)" : "#ffffff",
                border: `1px solid ${
                  isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
                }`,
              }}
            >
              <Search
                sx={{
                  fontSize: 44,
                  color: isDark ? "#64748b" : "#94a3b8",
                  mb: 1.5,
                }}
              />
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 800,
                  color: isDark ? "#ffffff" : "#0f172a",
                  mb: 0.75,
                }}
              >
                No encontramos cursos para tu búsqueda
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  color: isDark ? "#94a3b8" : "#64748b",
                  mb: 2.5,
                }}
              >
                Prueba con otro término o limpia los filtros para ver todos los talleres disponibles.
              </Typography>
              <Button
                variant="outlined"
                onClick={handleLimpiarFiltros}
                sx={{
                  fontFamily: "'Montserrat', sans-serif",
                  borderRadius: "50px",
                  px: 3,
                  py: 0.9,
                  fontWeight: 700,
                  textTransform: "none",
                  borderColor: isDark ? "#facc15" : "#01579b",
                  color: isDark ? "#facc15" : "#01579b",
                }}
              >
                Limpiar filtros
              </Button>
            </Paper>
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

                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 4, xl: 3 }} key={curso.id}>
                        <Fade in timeout={200 + index * 50}>
                          <Card
                            elevation={0}
                            onClick={() => curso.cupos_disponibles > 0 && handleInscribirse(curso)}
                            sx={{
                              height: "100%",
                              display: "flex",
                              flexDirection: "column",
                              borderRadius: "20px",
                              overflow: "hidden",
                              cursor: curso.cupos_disponibles > 0 ? "pointer" : "default",
                              border: `1px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(15, 23, 42, 0.08)"
                                }`,
                              position: "relative",
                              background: isDark ? "rgba(255,255,255,0.025)" : "#ffffff",
                              transition: "all 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
                              "&:hover": {
                                transform: "translateY(-6px)",
                                borderColor: isDark ? "#facc15" : "#01579b",
                                boxShadow: isDark
                                  ? "0 20px 40px -12px rgba(250, 204, 21, 0.2)"
                                  : "0 20px 40px -12px rgba(1, 87, 155, 0.16)",
                                "& .curso-image": {
                                  transform: "scale(1.03)",
                                },
                                "& .curso-cta": {
                                  bgcolor: "#facc15",
                                  color: "#111827",
                                  borderColor: "#facc15",
                                },
                              },
                            }}
                          >
                            {/* Imagen 16:9 limpia sin tapar el arte */}
                            <Box
                              sx={{
                                position: "relative",
                                width: "100%",
                                aspectRatio: "16 / 9",
                                overflow: "hidden",
                                bgcolor: isDark ? "#0b1426" : "#f1f5f9",
                              }}
                            >
                              <CursoImageFrame
                                fotoUrl={curso.foto_url}
                                nombre={curso.nombre}
                                isDark={isDark}
                                className="curso-image"
                                iconSize={64}
                              />

                              {esPopular && (
                                <Chip
                                  icon={<Star sx={{ color: "#111827 !important", fontSize: 14 }} />}
                                  label="Popular"
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 10,
                                    right: 10,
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
                            </Box>

                            {/* Cuerpo compacto sin descripción */}
                            <CardContent
                              sx={{
                                flexGrow: 1,
                                p: 2.25,
                                pb: "18px !important",
                                display: "flex",
                                flexDirection: "column",
                              }}
                            >
                              <Typography
                                variant="h6"
                                sx={{
                                  fontFamily: "'Montserrat', sans-serif",
                                  fontWeight: 800,
                                  mb: 1.25,
                                  lineHeight: 1.3,
                                  minHeight: "2.6em",
                                  fontSize: "1.02rem",
                                  color: isDark ? "#ffffff" : "#0f172a",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                {curso.nombre}
                              </Typography>

                              {/* Metadata compacta: días y horario */}
                              <Stack
                                direction="row"
                                spacing={0.75}
                                flexWrap="wrap"
                                useFlexGap
                                sx={{ mb: 2 }}
                              >
                                {curso.dias_semana && (
                                  <Box
                                    sx={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: 0.5,
                                      px: 1.1,
                                      py: 0.4,
                                      borderRadius: "8px",
                                      bgcolor: isDark
                                        ? "rgba(56, 189, 248, 0.1)"
                                        : "rgba(1, 87, 155, 0.07)",
                                      color: isDark ? "#7dd3fc" : "#01579b",
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      lineHeight: 1.2,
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
                                      gap: 0.5,
                                      px: 1.1,
                                      py: 0.4,
                                      borderRadius: "8px",
                                      bgcolor: isDark ? "rgba(255,255,255,0.06)" : "#f1f5f9",
                                      color: isDark ? "#cbd5e1" : "#475569",
                                      fontFamily: "'Montserrat', sans-serif",
                                      fontSize: "0.72rem",
                                      fontWeight: 700,
                                      lineHeight: 1.2,
                                    }}
                                  >
                                    <AccessTime sx={{ fontSize: 13 }} />
                                    {`${formatHoraCorta(curso.hora_inicio)}${
                                      curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ""
                                    }`}
                                  </Box>
                                )}
                              </Stack>

                              <Box
                                sx={{
                                  mt: "auto",
                                  pt: 1.75,
                                  borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(15, 23, 42, 0.06)"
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
                                    fontSize: "1.32rem",
                                    letterSpacing: "-0.02em",
                                    color: isDark ? "#facc15" : "#01579b",
                                  }}
                                >
                                  Bs. {formatPrecio(curso.costo)}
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
                                    px: 2,
                                    py: 0.7,
                                    fontWeight: 800,
                                    fontSize: "0.8rem",
                                    textTransform: "none",
                                    borderWidth: 1.5,
                                    bgcolor: isDark
                                      ? "rgba(255,255,255,0.04)"
                                      : "rgba(1, 87, 155, 0.06)",
                                    borderColor: isDark
                                      ? "rgba(255,255,255,0.2)"
                                      : "rgba(1, 87, 155, 0.18)",
                                    color: isDark ? "#ffffff" : "#01579b",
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

                    return (
                      <Fade in timeout={200 + index * 50} key={curso.id}>
                        <Card
                          sx={{
                            display: "flex",
                            flexDirection: { xs: "column", sm: "row" },
                            overflow: "hidden",
                            borderRadius: "18px",
                            border: `1.5px solid ${isDark ? "rgba(255,255,255,0.08)" : "rgba(1, 87, 155, 0.12)"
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
                                transform: "scale(1.03)",
                              },
                            },
                          }}
                        >
                          {/* Imagen completa sin recorte */}
                          <Box
                            sx={{
                              width: { xs: "100%", sm: 280, md: 320 },
                              flexShrink: 0,
                              aspectRatio: "16 / 9",
                              alignSelf: "stretch",
                              position: "relative",
                              overflow: "hidden",
                              bgcolor: isDark ? "#0b1426" : "#f1f5f9",
                            }}
                          >
                            <CursoImageFrame
                              fotoUrl={curso.foto_url}
                              nombre={curso.nombre}
                              isDark={isDark}
                              className="curso-image-list"
                              iconSize={74}
                            />

                            {esPopular && (
                              <Chip
                                icon={<Star sx={{ color: "#111827 !important" }} />}
                                label="Popular"
                                size="small"
                                sx={{
                                  position: "absolute",
                                  top: 12,
                                  right: 12,
                                  zIndex: 2,
                                  bgcolor: "#facc15",
                                  color: "#111827",
                                  fontWeight: 800,
                                }}
                              />
                            )}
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
                                        {formatDiasCortos(curso.dias_semana)}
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
                                        {`${formatHoraCorta(curso.hora_inicio)}${
                                          curso.hora_fin ? ` – ${formatHoraCorta(curso.hora_fin)}` : ""
                                        }`}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                )}
                              </Stack>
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
                                  Bs. {formatPrecio(curso.costo)}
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
      </Box>

      {/* Footer oficial */}
      <Footer />
    </Box>
  );
}
