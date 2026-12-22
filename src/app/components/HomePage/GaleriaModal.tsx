"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Chip,
  CircularProgress,
  Backdrop,
  Fade,
  alpha,
  useTheme,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CollectionsRoundedIcon from "@mui/icons-material/CollectionsRounded";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import galeriaService from "@/services/galeriaService";
import type { FotoGaleria } from "@/types/galeriaTypes";

const SESSION_KEY = "galeriaModalClosed";
const AUTO_OPEN_DELAY_MS = 2000;
const AUTO_ADVANCE_MS = 5500;
const SWIPE_THRESHOLD_PX = 40;

interface GaleriaModalProps {
  open: boolean;
  onClose: () => void;
  fotos: FotoGaleria[];
  loading: boolean;
}

export default function GaleriaModal({
  open,
  onClose,
  fotos,
  loading,
}: GaleriaModalProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const accent = isDark ? "#facc15" : "#0288d1";
  const accentSoft = isDark ? "#38bdf8" : "#0288d1";

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const thumbnailsRef = useRef<HTMLDivElement | null>(null);

  const safeIndex = fotos.length > 0 ? currentIndex % fotos.length : 0;
  const currentFoto = fotos[safeIndex];

  const handleNext = useCallback(() => {
    if (fotos.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % fotos.length);
  }, [fotos.length]);

  const handlePrev = useCallback(() => {
    if (fotos.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
  }, [fotos.length]);

  // Resetear índice cuando cambia la lista de fotos o se cierra
  useEffect(() => {
    if (currentIndex >= fotos.length) {
      setCurrentIndex(0);
    }
  }, [fotos.length, currentIndex]);

  // Auto-avance del carrusel mientras esté abierto y no pausado
  useEffect(() => {
    if (!open || fotos.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % fotos.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [open, fotos.length, isPaused]);

  // Navegación con teclado (flechas izquierda/derecha)
  useEffect(() => {
    if (!open || fotos.length <= 1) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, fotos.length, handleNext, handlePrev]);

  // Desplazar miniatura activa a la vista
  useEffect(() => {
    if (!open || !thumbnailsRef.current) return;
    const activeThumb = thumbnailsRef.current.children[safeIndex] as HTMLElement | undefined;
    activeThumb?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [open, safeIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || fotos.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    if (delta < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slots={{ backdrop: Backdrop, transition: Fade }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(0, 0, 0, 0.82)",
            backdropFilter: "blur(6px)",
          },
        },
        transition: { timeout: 350 },
        paper: {
          sx: {
            borderRadius: { xs: 0, sm: 3 },
            overflow: "hidden",
            backgroundColor: isDark ? "#0b1224" : "#ffffff",
            border: `1px solid ${isDark ? alpha("#38bdf8", 0.22) : alpha("#0288d1", 0.16)}`,
            boxShadow: "0 25px 60px -12px rgba(0, 0, 0, 0.65)",
            maxHeight: { xs: "100vh", sm: "92vh" },
            margin: { xs: 0, sm: 2 },
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      {/* Encabezado */}
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 },
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          borderBottom: `1px solid ${isDark ? alpha("#fff", 0.1) : alpha("#0f172a", 0.08)}`,
          background: isDark
            ? "linear-gradient(135deg, rgba(15, 23, 42, 0.98) 0%, rgba(11, 18, 36, 0.98) 100%)"
            : "linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
          <Box
            sx={{
              width: { xs: 38, sm: 42 },
              height: { xs: 38, sm: 42 },
              borderRadius: 2.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: isDark
                ? `linear-gradient(135deg, ${alpha("#facc15", 0.22)}, ${alpha("#38bdf8", 0.18)})`
                : "linear-gradient(135deg, #0288d1 0%, #0369a1 100%)",
              color: isDark ? "#facc15" : "#ffffff",
              boxShadow: isDark ? "none" : "0 6px 16px rgba(2, 136, 209, 0.25)",
            }}
          >
            <CollectionsRoundedIcon sx={{ fontSize: { xs: 20, sm: 22 } }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: "1rem", sm: "1.15rem" },
                lineHeight: 1.2,
                color: isDark ? "#f8fafc" : "#0f172a",
              }}
              noWrap
            >
              Galería Institucional
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: isDark ? alpha("#cbd5e1", 0.8) : alpha("#334155", 0.78),
                display: "block",
              }}
              noWrap
            >
              Unidad Educativa La Voz de Cristo
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0 }}>
          {!loading && fotos.length > 0 && (
            <Chip
              label={`${safeIndex + 1} / ${fotos.length}`}
              size="small"
              sx={{
                fontWeight: 700,
                bgcolor: alpha(accentSoft, isDark ? 0.18 : 0.12),
                color: isDark ? "#facc15" : "#0288d1",
                border: `1px solid ${alpha(isDark ? "#facc15" : "#0288d1", 0.28)}`,
              }}
            />
          )}
          <IconButton
            onClick={onClose}
            aria-label="Cerrar galería"
            sx={{
              color: isDark ? "#e2e8f0" : "#334155",
              bgcolor: isDark ? alpha("#fff", 0.06) : alpha("#0f172a", 0.05),
              transition: "all 0.25s ease",
              "&:hover": {
                bgcolor: isDark ? alpha("#fff", 0.14) : alpha("#0f172a", 0.12),
                transform: "rotate(90deg)",
              },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Cuerpo */}
      {loading ? (
        <Box
          sx={{
            minHeight: { xs: 300, sm: 380 },
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            p: 4,
            bgcolor: isDark ? "#050a18" : "#f8fafc",
          }}
        >
          <CircularProgress sx={{ color: accent }} />
          <Typography
            variant="body2"
            sx={{ color: isDark ? alpha("#e2e8f0", 0.78) : alpha("#334155", 0.78) }}
          >
            Cargando galería institucional...
          </Typography>
        </Box>
      ) : fotos.length === 0 || !currentFoto ? (
        <Box
          sx={{
            minHeight: { xs: 280, sm: 340 },
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: 1.5,
            p: 4,
            bgcolor: isDark ? "#050a18" : "#f8fafc",
          }}
        >
          <CollectionsRoundedIcon
            sx={{
              fontSize: 56,
              color: isDark ? alpha("#94a3b8", 0.45) : alpha("#64748b", 0.45),
            }}
          />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, color: isDark ? "#f1f5f9" : "#1e293b" }}
          >
            No hay imágenes publicadas en este momento
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: isDark ? alpha("#cbd5e1", 0.7) : alpha("#475569", 0.75),
              maxWidth: 420,
            }}
          >
            Vuelve pronto para ver los anuncios, actividades y momentos destacados de nuestra comunidad educativa.
          </Typography>
        </Box>
      ) : (
        <>
          {/* Escenario principal */}
          <Box
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            sx={{
              position: "relative",
              bgcolor: "#050a18",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: { xs: "45vh", sm: "52vh" },
              maxHeight: { xs: "55vh", sm: "62vh" },
              overflow: "hidden",
              userSelect: "none",
            }}
          >
            {/* Fondo ambiental difuminado para afiches verticales y horizontales */}
            <Box
              component="img"
              src={currentFoto.imagen_url}
              alt=""
              aria-hidden="true"
              sx={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(24px) brightness(0.4)",
                transform: "scale(1.1)",
                pointerEvents: "none",
              }}
            />

            {/* Imagen principal completa sin recortar */}
            <Box
              component="img"
              key={currentFoto.id}
              src={currentFoto.imagen_url}
              alt={currentFoto.titulo}
              sx={{
                position: "relative",
                zIndex: 1,
                maxWidth: "100%",
                maxHeight: { xs: "55vh", sm: "62vh" },
                width: "auto",
                height: "auto",
                objectFit: "contain",
                display: "block",
                animation: "galeriaFadeIn 0.4s ease-out",
                "@keyframes galeriaFadeIn": {
                  from: { opacity: 0.35, transform: "scale(0.985)" },
                  to: { opacity: 1, transform: "scale(1)" },
                },
              }}
            />

            {/* Flechas de navegación */}
            {fotos.length > 1 && (
              <>
                <IconButton
                  onClick={handlePrev}
                  aria-label="Imagen anterior"
                  sx={{
                    position: "absolute",
                    left: { xs: 8, sm: 16 },
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 2,
                    color: "#fff",
                    bgcolor: "rgba(0, 0, 0, 0.52)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    "&:hover": { bgcolor: "rgba(0, 0, 0, 0.78)" },
                  }}
                >
                  <ArrowBackIosNewRoundedIcon fontSize="small" />
                </IconButton>

                <IconButton
                  onClick={handleNext}
                  aria-label="Imagen siguiente"
                  sx={{
                    position: "absolute",
                    right: { xs: 8, sm: 16 },
                    top: "50%",
                    transform: "translateY(-50%)",
                    zIndex: 2,
                    color: "#fff",
                    bgcolor: "rgba(0, 0, 0, 0.52)",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(255,255,255,0.18)",
                    "&:hover": { bgcolor: "rgba(0, 0, 0, 0.78)" },
                  }}
                >
                  <ArrowForwardIosRoundedIcon fontSize="small" />
                </IconButton>
              </>
            )}
          </Box>

          {/* Pie con título y miniaturas */}
          <Box
            sx={{
              px: { xs: 2, sm: 3 },
              py: { xs: 1.5, sm: 2 },
              borderTop: `1px solid ${isDark ? alpha("#fff", 0.08) : alpha("#0f172a", 0.08)}`,
              bgcolor: isDark ? "#0b1224" : "#ffffff",
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "0.95rem", sm: "1.05rem" },
                color: isDark ? "#f8fafc" : "#0f172a",
                textAlign: "center",
                mb: fotos.length > 1 ? 1.5 : 0,
              }}
            >
              {currentFoto.titulo}
            </Typography>

            {fotos.length > 1 && (
              <>
                {/* Miniaturas horizontales */}
                <Box
                  ref={thumbnailsRef}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: { xs: "flex-start", sm: "center" },
                    gap: 1,
                    overflowX: "auto",
                    pb: 0.5,
                    "&::-webkit-scrollbar": { height: 5 },
                    "&::-webkit-scrollbar-thumb": {
                      bgcolor: isDark ? alpha("#fff", 0.2) : alpha("#0f172a", 0.2),
                      borderRadius: 3,
                    },
                  }}
                >
                  {fotos.map((foto, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <Box
                        key={foto.id}
                        component="button"
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        aria-label={`Ver ${foto.titulo}`}
                        sx={{
                          p: 0,
                          m: 0,
                          flexShrink: 0,
                          width: { xs: 56, sm: 66 },
                          height: { xs: 42, sm: 48 },
                          borderRadius: 1.5,
                          overflow: "hidden",
                          cursor: "pointer",
                          bgcolor: "#050a18",
                          border: active
                            ? `2px solid ${accent}`
                            : `2px solid ${isDark ? alpha("#fff", 0.12) : alpha("#0f172a", 0.12)}`,
                          opacity: active ? 1 : 0.62,
                          transition: "all 0.2s ease",
                          "&:hover": { opacity: 1 },
                        }}
                      >
                        <Box
                          component="img"
                          src={foto.imagen_url}
                          alt={foto.titulo}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      </Box>
                    );
                  })}
                </Box>

                {/* Puntos indicadores */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 0.75,
                    mt: 1,
                  }}
                >
                  {fotos.map((foto, idx) => (
                    <Box
                      key={`dot-${foto.id}`}
                      onClick={() => setCurrentIndex(idx)}
                      sx={{
                        width: idx === safeIndex ? 22 : 7,
                        height: 7,
                        borderRadius: 4,
                        cursor: "pointer",
                        transition: "all 0.25s ease",
                        bgcolor:
                          idx === safeIndex
                            ? accent
                            : isDark
                              ? alpha("#fff", 0.28)
                              : alpha("#0f172a", 0.22),
                      }}
                    />
                  ))}
                </Box>
              </>
            )}
          </Box>
        </>
      )}
    </Dialog>
  );
}

export function useGaleriaModal() {
  const [open, setOpen] = useState(false);
  const [fotos, setFotos] = useState<FotoGaleria[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let openTimer: ReturnType<typeof setTimeout> | undefined;

    const cargarVigentes = async () => {
      try {
        const res = await galeriaService.vigentes();
        const lista = res?.data?.fotos ?? [];
        if (cancelled) return;

        setFotos(lista);
        setLoading(false);

        const hasClosed = sessionStorage.getItem(SESSION_KEY);
        if (lista.length > 0 && !hasClosed) {
          openTimer = setTimeout(() => {
            if (!cancelled) setOpen(true);
          }, AUTO_OPEN_DELAY_MS);
        }
      } catch {
        // Si el backend no está disponible o aún no expone /vigentes público,
        // no abrimos el modal automáticamente.
        if (!cancelled) {
          setFotos([]);
          setLoading(false);
        }
      }
    };

    cargarVigentes();

    return () => {
      cancelled = true;
      if (openTimer) clearTimeout(openTimer);
    };
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    sessionStorage.setItem(SESSION_KEY, "true");
  }, []);

  const handleOpen = useCallback(() => {
    setOpen(true);
    if (fotos.length === 0 && !loading) {
      setLoading(true);
      galeriaService
        .vigentes()
        .then((res) => {
          setFotos(res?.data?.fotos ?? []);
        })
        .catch(() => {
          setFotos([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [fotos.length, loading]);

  return {
    open,
    fotos,
    loading,
    handleClose,
    handleOpen,
  };
}
