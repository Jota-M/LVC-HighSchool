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
            background: "transparent",
            boxShadow: "none",
            overflow: "visible",
            margin: { xs: 1.5, sm: 2 },
            maxHeight: "92vh",
          },
        },
      }}
    >
      <Box
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={enlaceValido ? () => handleNavigate(enlaceValido) : undefined}
        sx={{
          position: "relative",
          width: "100%",
          paddingTop: { xs: "75%", sm: "56.25%" },
          borderRadius: "24px",
          overflow: "hidden",
          bgcolor: "#000",
          border: `1px solid ${alpha(brand, isDark ? 0.3 : 0.25)}`,
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.55)",
          userSelect: "none",
          cursor: enlaceValido ? "pointer" : "default",
        }}
      >
        {/* Imagen principal del anuncio */}
        <Box
          component="img"
          key={currentFoto.id}
          src={currentFoto.imagen_url}
          alt={currentFoto.titulo}
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            animation: "fadeCarousel 0.6s ease-in-out",
            "@keyframes fadeCarousel": {
              from: { opacity: 0.4 },
              to: { opacity: 1 },
            },
          }}
        />

        {/* Overlay degradado superior */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            p: { xs: 2, sm: 2.5 },
            pb: { xs: 5, sm: 6 },
            background: "linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            zIndex: 3,
            pointerEvents: "none",
          }}
        >
          {/* Etiqueta propia del anuncio + contador */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              flexWrap: "wrap",
              pointerEvents: "auto",
            }}
          >
            {etiqueta && (
              <Chip
                label={etiqueta}
                size="small"
                sx={{
                  bgcolor: alpha(brand, 0.92),
                  color: isDark ? "#080d24" : "#ffffff",
                  fontWeight: 800,
                  fontSize: { xs: "0.7rem", sm: "0.75rem" },
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  height: 28,
                  boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
                }}
              />
            )}

            {fotos.length > 1 && (
              <Chip
                label={`${safeIndex + 1} / ${fotos.length}`}
                size="small"
                sx={{
                  bgcolor: "rgba(0,0,0,0.52)",
                  color: "#fff",
                  border: "1px solid rgba(255,255,255,0.2)",
                  backdropFilter: "blur(10px)",
                  fontWeight: 700,
                  fontSize: "0.72rem",
                  height: 28,
                }}
              />
            )}
          </Box>

          {/* Botón cerrar */}
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Cerrar anuncio"
            sx={{
              pointerEvents: "auto",
              width: 40,
              height: 40,
              flexShrink: 0,
              bgcolor: "rgba(0,0,0,0.52)",
              backdropFilter: "blur(10px)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.18)",
              transition: "all 0.3s ease",
              "&:hover": {
                bgcolor: "rgba(0,0,0,0.82)",
                transform: "rotate(90deg)",
              },
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>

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
                bgcolor: "rgba(0,0,0,0.5)",
                color: "#fff",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.15)",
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
                bgcolor: "rgba(0,0,0,0.5)",
                color: "#fff",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.15)",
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

        {/* Overlay degradado inferior */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            p: { xs: 2.5, sm: 4 },
            pt: { xs: 7, sm: 10 },
            background:
              "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.9) 100%)",
            color: "#fff",
            zIndex: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0, flex: "1 1 240px" }}>
            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                fontSize: { xs: "1.15rem", sm: "1.65rem" },
                color: "#fff",
                textShadow: "0 2px 8px rgba(0,0,0,0.6)",
                lineHeight: 1.25,
                mb: descripcion || enlaceValido ? 0.75 : 0,
              }}
            >
              {currentFoto.titulo}
            </Typography>

            {descripcion && (
              <Typography
                variant="body2"
                sx={{
                  color: "rgba(255,255,255,0.88)",
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                  fontSize: { xs: "0.82rem", sm: "0.92rem" },
                  lineHeight: 1.45,
                  mb: enlaceValido ? 1.5 : 0,
                  maxWidth: 560,
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {descripcion}
              </Typography>
            )}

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
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigate(enlaceValido);
                }}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 800,
                  px: { xs: 2.25, sm: 3 },
                  py: { xs: 0.85, sm: 1.05 },
                  fontSize: { xs: "0.85rem", sm: "0.92rem" },
                  background: isDark
                    ? "linear-gradient(135deg, #facc15 0%, #f59e0b 100%)"
                    : "linear-gradient(135deg, #0288d1 0%, #01579b 100%)",
                  color: isDark ? "#080d24" : "#ffffff",
                  boxShadow: `0 8px 22px ${alpha(brand, 0.35)}`,
                  transition: "all 0.25s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: `0 12px 28px ${alpha(brand, 0.45)}`,
                  },
                }}
              >
                {textoBoton}
              </Button>
            )}
          </Box>

          {/* Indicadores de píldora */}
          {fotos.length > 1 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.85,
                pb: 0.5,
                zIndex: 3,
              }}
            >
              {fotos.map((foto, idx) => (
                <Box
                  key={foto.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(idx);
                  }}
                  role="button"
                  aria-label={`Ver ${foto.titulo}`}
                  sx={{
                    width: idx === safeIndex ? 26 : 8,
                    height: 8,
                    borderRadius: 4,
                    bgcolor: idx === safeIndex ? brand : "rgba(255,255,255,0.5)",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      bgcolor: idx === safeIndex ? brand : "rgba(255,255,255,0.85)",
                    },
                  }}
                />
              ))}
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
