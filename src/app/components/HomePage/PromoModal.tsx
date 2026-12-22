"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  Box,
  Typography,
  IconButton,
  Button,
  Chip,
  Backdrop,
  Fade,
  alpha,
  useTheme,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";
import ArrowForwardIosRoundedIcon from "@mui/icons-material/ArrowForwardIosRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import galeriaService from "@/services/galeriaService";
import type { FotoGaleria } from "@/types/galeriaTypes";

const AUTO_ADVANCE_MS = 4500;
const SWIPE_THRESHOLD_PX = 40;
const FONT_DISPLAY = "'Montserrat', 'Roboto', system-ui, sans-serif";
const FONT_BODY = "'Roboto', system-ui, sans-serif";

interface PromoModalProps {
  open: boolean;
  onClose: () => void;
  fotos: FotoGaleria[];
}

function isValidEnlaceUrl(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return (
    (trimmed.startsWith("/") && !trimmed.startsWith("//")) ||
    /^https?:\/\/.+/i.test(trimmed)
  );
}

export default function PromoModal({ open, onClose, fotos }: PromoModalProps) {
  const theme = useTheme();
  const router = useRouter();
  const isDark = theme.palette.mode === "dark";
  const brand = isDark ? "#facc15" : "#0288d1";

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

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

  useEffect(() => {
    if (currentIndex >= fotos.length) {
      setCurrentIndex(0);
    }
  }, [fotos.length, currentIndex]);

  useEffect(() => {
    if (!open || fotos.length <= 1 || isHovered) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % fotos.length);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(interval);
  }, [open, fotos.length, isHovered]);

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

  if (fotos.length === 0 || !currentFoto) {
    return null;
  }

  const enlaceValido = isValidEnlaceUrl(currentFoto.enlace_url)
    ? currentFoto.enlace_url.trim()
    : null;
  const esExterno = Boolean(enlaceValido && /^https?:\/\//i.test(enlaceValido));
  const etiqueta = currentFoto.etiqueta?.trim() || null;
  const descripcion = currentFoto.descripcion?.trim() || null;
  const textoBoton = currentFoto.texto_boton?.trim() || "Más información";

  const handleNavigate = (url: string) => {
    if (url.startsWith("/") && !url.startsWith("//")) {
      router.push(url);
      onClose();
    } else if (/^https?:\/\//i.test(url)) {
      window.open(url, "_blank", "noopener,noreferrer");
      onClose();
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
            backgroundColor: "rgba(0, 0, 0, 0.78)",
            backdropFilter: "blur(6px)",
          },
        },
        transition: { timeout: 350 },
        paper: {
          sx: {
            borderRadius: "24px",
            overflow: "hidden",
            maxWidth: 780,
            bgcolor: isDark ? "#080d24" : "#ffffff",
            border: `1px solid ${alpha(brand, isDark ? 0.28 : 0.18)}`,
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.55)",
            margin: { xs: 1.5, sm: 2 },
            maxHeight: "92vh",
            display: "flex",
            flexDirection: "column",
          },
        },
      }}
    >
      <Box
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          display: "flex",
          flexDirection: "column",
          maxHeight: "92vh",
          overflow: "hidden",
        }}
      >
        {/* Bloque superior: Imagen completa al 100% sin recortes */}
        <Box
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={enlaceValido ? () => handleNavigate(enlaceValido) : undefined}
          sx={{
            position: "relative",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: isDark ? "#050a18" : "#f1f5f9",
            overflow: "hidden",
            flexShrink: 0,
            userSelect: "none",
            cursor: enlaceValido ? "pointer" : "default",
          }}
        >
          <Box
            component="img"
            key={currentFoto.id}
            src={currentFoto.imagen_url}
            alt={currentFoto.titulo}
            sx={{
              width: "100%",
              height: "auto",
              maxHeight: { xs: "50vh", sm: "62vh" },
              objectFit: "contain",
              display: "block",
              animation: "fadeCarousel 0.5s ease-in-out",
              "@keyframes fadeCarousel": {
                from: { opacity: 0.4 },
                to: { opacity: 1 },
              },
            }}
          />

          {/* Botón de cierre flotante */}
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Cerrar anuncio"
            sx={{
              position: "absolute",
              top: { xs: 12, sm: 16 },
              right: { xs: 12, sm: 16 },
              zIndex: 3,
              width: 40,
              height: 40,
              bgcolor: "rgba(0,0,0,0.58)",
              backdropFilter: "blur(10px)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.2)",
              transition: "all 0.25s ease",
              "&:hover": {
                bgcolor: "rgba(0,0,0,0.85)",
                transform: "rotate(90deg)",
              },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>

          {/* Flechas de navegación */}
          {fotos.length > 1 && (
            <>
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Anuncio anterior"
                sx={{
                  position: "absolute",
                  left: { xs: 10, sm: 16 },
                  top: "50%",
                  transform: "translateY(-50%)",
                  zIndex: 3,
                  bgcolor: "rgba(0,0,0,0.55)",
                  color: "#fff",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    bgcolor: brand,
                    color: isDark ? "#080d24" : "#ffffff",
                    borderColor: brand,
                  },
                }}
              >
                <ArrowBackIosNewRoundedIcon fontSize="small" />
              </IconButton>

              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Anuncio siguiente"
                sx={{
                  position: "absolute",
                  right: { xs: 10, sm: 16 },
                  top: "50%",
                  transform: "translateY(-50%)",
                  zIndex: 3,
                  bgcolor: "rgba(0,0,0,0.55)",
                  color: "#fff",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  transition: "all 0.25s ease",
                  "&:hover": {
                    bgcolor: brand,
                    color: isDark ? "#080d24" : "#ffffff",
                    borderColor: brand,
                  },
                }}
              >
                <ArrowForwardIosRoundedIcon fontSize="small" />
              </IconButton>
            </>
          )}
        </Box>

        {/* Bloque inferior: Panel de texto separado de la imagen */}
        <Box
          sx={{
            p: { xs: 2.5, sm: 3, md: 3.5 },
            bgcolor: isDark ? "#080d24" : "#ffffff",
            borderTop: `1px solid ${isDark ? alpha("#fff", 0.08) : alpha("#0f172a", 0.08)}`,
            overflowY: "auto",
          }}
        >
          {(etiqueta || fotos.length > 1) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexWrap: "wrap",
                mb: 1.25,
              }}
            >
              {etiqueta && (
                <Chip
                  label={etiqueta}
                  size="small"
                  sx={{
                    fontFamily: FONT_DISPLAY,
                    bgcolor: alpha(brand, 0.94),
                    color: isDark ? "#080d24" : "#ffffff",
                    fontWeight: 800,
                    fontSize: { xs: "0.68rem", sm: "0.72rem" },
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    height: 24,
                  }}
                />
              )}

              {fotos.length > 1 && (
                <Chip
                  label={`${safeIndex + 1} / ${fotos.length}`}
                  size="small"
                  sx={{
                    fontFamily: FONT_BODY,
                    bgcolor: isDark ? alpha("#fff", 0.08) : alpha("#0f172a", 0.06),
                    color: isDark ? "rgba(226, 232, 240, 0.85)" : "#475569",
                    border: `1px solid ${isDark ? alpha("#fff", 0.14) : alpha("#0f172a", 0.12)}`,
                    fontWeight: 700,
                    fontSize: "0.7rem",
                    height: 24,
                  }}
                />
              )}
            </Box>
          )}

          <Typography
            component="h2"
            sx={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: { xs: "1.15rem", sm: "1.4rem" },
              lineHeight: 1.3,
              color: isDark ? "#f8fafc" : "#0f172a",
            }}
          >
            {currentFoto.titulo}
          </Typography>

          {descripcion && (
            <Typography
              component="p"
              sx={{
                fontFamily: FONT_BODY,
                fontSize: { xs: "0.88rem", sm: "0.95rem" },
                lineHeight: 1.6,
                color: isDark ? "rgba(226, 232, 240, 0.85)" : "#475569",
                mt: 1,
                whiteSpace: "pre-line",
              }}
            >
              {descripcion}
            </Typography>
          )}

          {(enlaceValido || fotos.length > 1) && (
            <Box
              sx={{
                mt: 2.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
              }}
            >
              {enlaceValido && (
                <Button
                  variant="contained"
                  size="medium"
                  endIcon={
                    esExterno ? (
                      <OpenInNewRoundedIcon fontSize="small" />
                    ) : (
                      <ArrowForwardRoundedIcon fontSize="small" />
                    )
                  }
                  onClick={() => handleNavigate(enlaceValido)}
                  sx={{
                    fontFamily: FONT_DISPLAY,
                    borderRadius: "12px",
                    textTransform: "none",
                    fontWeight: 800,
                    px: { xs: 2.5, sm: 3 },
                    py: { xs: 0.9, sm: 1.05 },
                    fontSize: { xs: "0.86rem", sm: "0.92rem" },
                    background: isDark
                      ? "linear-gradient(135deg, #facc15 0%, #f59e0b 100%)"
                      : "linear-gradient(135deg, #0288d1 0%, #01579b 100%)",
                    color: isDark ? "#080d24" : "#ffffff",
                    boxShadow: `0 8px 20px ${alpha(brand, 0.3)}`,
                    transition: "all 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: `0 12px 26px ${alpha(brand, 0.42)}`,
                    },
                  }}
                >
                  {textoBoton}
                </Button>
              )}

              {fotos.length > 1 && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.85,
                    ml: "auto",
                  }}
                >
                  {fotos.map((foto, idx) => (
                    <Box
                      key={foto.id}
                      onClick={() => setCurrentIndex(idx)}
                      role="button"
                      aria-label={`Ver ${foto.titulo}`}
                      sx={{
                        width: idx === safeIndex ? 26 : 8,
                        height: 8,
                        borderRadius: 4,
                        bgcolor:
                          idx === safeIndex
                            ? brand
                            : isDark
                              ? "rgba(255,255,255,0.28)"
                              : "rgba(15,23,42,0.2)",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          bgcolor:
                            idx === safeIndex
                              ? brand
                              : isDark
                                ? "rgba(255,255,255,0.5)"
                                : "rgba(15,23,42,0.38)",
                        },
                      }}
                    />
                  ))}
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Dialog>
  );
}

// Hook para controlar el modal de publicaciones vigentes
export function usePromoModal() {
  const [open, setOpen] = useState(false);
  const [fotos, setFotos] = useState<FotoGaleria[]>([]);

  useEffect(() => {
    let cancelled = false;

    const cargarVigentes = async () => {
      try {
        const res = await galeriaService.vigentes();
        const lista = res?.data?.fotos ?? [];
        if (cancelled) return;

        setFotos(lista);

        if (lista.length > 0) {
          setOpen(true);
        }
      } catch (error) {
        console.warn("[PromoModal] Error al cargar galería vigente:", error);
        if (!cancelled) {
          setFotos([]);
        }
      }
    };

    cargarVigentes();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOpen = useCallback(() => {
    if (fotos.length > 0) {
      setOpen(true);
    }
  }, [fotos.length]);

  return {
    open,
    fotos,
    handleClose,
    handleOpen,
  };
}
