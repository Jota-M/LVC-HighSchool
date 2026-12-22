'use client';
// components/galeria/GaleriaCarouselPreview.tsx

import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    Chip,
    Button,
    alpha,
    useTheme,
    CircularProgress,
} from '@mui/material';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import CollectionsBookmarkRoundedIcon from '@mui/icons-material/CollectionsBookmarkRounded';
import ViewCarouselRoundedIcon from '@mui/icons-material/ViewCarouselRounded';
import type { FotoGaleria } from '@/types/galeriaTypes';

const FONT_DISPLAY = "'Montserrat', 'Roboto', system-ui, sans-serif";
const FONT_BODY = "'Roboto', system-ui, sans-serif";

interface GaleriaCarouselPreviewProps {
    fotos: FotoGaleria[];
    loading?: boolean;
}

export const GaleriaCarouselPreview: React.FC<GaleriaCarouselPreviewProps> = ({
    fotos,
    loading = false,
}) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    const brand = isDark ? '#facc15' : '#0288d1';

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        if (fotos.length <= 1 || isHovered) return;
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % fotos.length);
        }, 4500);
        return () => clearInterval(interval);
    }, [fotos.length, isHovered]);

    if (loading) {
        return (
            <Paper
                sx={{
                    p: 6,
                    borderRadius: '24px',
                    textAlign: 'center',
                    bgcolor: isDark ? alpha('#0a1128', 0.6) : '#ffffff',
                }}
            >
                <CircularProgress sx={{ color: brand, mb: 2 }} />
                <Typography color="text.secondary">Cargando carrusel de fotos vigentes...</Typography>
            </Paper>
        );
    }

    if (fotos.length === 0) {
        return (
            <Paper
                sx={{
                    p: 6,
                    borderRadius: '24px',
                    textAlign: 'center',
                    border: `1px dashed ${alpha(theme.palette.divider, 0.3)}`,
                    bgcolor: isDark ? alpha('#0a1128', 0.4) : '#ffffff',
                }}
            >
                <CollectionsBookmarkRoundedIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h6" fontWeight={700} gutterBottom>
                    No hay fotos vigentes actualmente
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
                    Las fotos vigentes son aquellas que están marcadas como <strong>Activas</strong> y cuya fecha
                    está dentro del rango actual (o sin límite de fechas).
                </Typography>
            </Paper>
        );
    }

    const safeIndex = currentIndex % fotos.length;
    const currentFoto = fotos[safeIndex] || fotos[0];
    const enlace = currentFoto.enlace_url?.trim() || null;
    const esExterno = Boolean(enlace && /^https?:\/\//i.test(enlace));

    const handlePrev = () => {
        setCurrentIndex((prev) => (prev - 1 + fotos.length) % fotos.length);
    };

    const handleNext = () => {
        setCurrentIndex((prev) => (prev + 1) % fotos.length);
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <ViewCarouselRoundedIcon sx={{ color: brand }} />
                    <Typography variant="subtitle1" fontWeight={800}>
                        Vista Previa: Modal Público Institucional ({fotos.length} vigentes)
                    </Typography>
                </Box>
                <Chip
                    label={`Slide ${safeIndex + 1} de ${fotos.length}`}
                    size="small"
                    sx={{ bgcolor: alpha(brand, 0.1), color: brand, fontWeight: 700 }}
                />
            </Box>

            <Paper
                elevation={0}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    borderRadius: '24px',
                    overflow: 'hidden',
                    bgcolor: isDark ? '#080d24' : '#ffffff',
                    border: `1px solid ${alpha(brand, isDark ? 0.28 : 0.18)}`,
                    boxShadow: '0 20px 45px rgba(0,0,0,0.3)',
                }}
            >
                {/* Bloque superior: Imagen completa al 100% sin recortes */}
                <Box
                    sx={{
                        position: 'relative',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: isDark ? '#050a18' : '#f1f5f9',
                        overflow: 'hidden',
                    }}
                >
                    <Box
                        component="img"
                        key={currentFoto.id}
                        src={currentFoto.imagen_url}
                        alt={currentFoto.titulo}
                        sx={{
                            width: '100%',
                            height: 'auto',
                            maxHeight: { xs: 360, sm: 500 },
                            objectFit: 'contain',
                            display: 'block',
                            animation: 'fadeCarousel 0.5s ease-in-out',
                            '@keyframes fadeCarousel': {
                                from: { opacity: 0.4 },
                                to: { opacity: 1 },
                            },
                        }}
                    />

                    {/* Flechas de navegación */}
                    {fotos.length > 1 && (
                        <>
                            <IconButton
                                onClick={handlePrev}
                                sx={{
                                    position: 'absolute',
                                    left: 16,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    zIndex: 3,
                                    bgcolor: 'rgba(0,0,0,0.55)',
                                    color: '#fff',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255,255,255,0.18)',
                                    '&:hover': {
                                        bgcolor: brand,
                                        color: isDark ? '#080d24' : '#ffffff',
                                        borderColor: brand,
                                    },
                                }}
                            >
                                <ArrowBackIosNewRoundedIcon fontSize="small" />
                            </IconButton>

                            <IconButton
                                onClick={handleNext}
                                sx={{
                                    position: 'absolute',
                                    right: 16,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    zIndex: 3,
                                    bgcolor: 'rgba(0,0,0,0.55)',
                                    color: '#fff',
                                    backdropFilter: 'blur(8px)',
                                    border: '1px solid rgba(255,255,255,0.18)',
                                    '&:hover': {
                                        bgcolor: brand,
                                        color: isDark ? '#080d24' : '#ffffff',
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
                        bgcolor: isDark ? '#080d24' : '#ffffff',
                        borderTop: `1px solid ${isDark ? alpha('#fff', 0.08) : alpha('#0f172a', 0.08)}`,
                    }}
                >
                    {currentFoto.etiqueta?.trim() && (
                        <Chip
                            label={currentFoto.etiqueta.trim()}
                            size="small"
                            sx={{
                                mb: 1.25,
                                fontFamily: FONT_DISPLAY,
                                bgcolor: alpha(brand, 0.94),
                                color: isDark ? '#080d24' : '#ffffff',
                                fontWeight: 800,
                                fontSize: '0.7rem',
                                letterSpacing: '0.06em',
                                textTransform: 'uppercase',
                                height: 24,
                            }}
                        />
                    )}

                    <Typography
                        component="h3"
                        sx={{
                            fontFamily: FONT_DISPLAY,
                            fontWeight: 800,
                            fontSize: { xs: '1.1rem', sm: '1.35rem' },
                            lineHeight: 1.3,
                            color: isDark ? '#f8fafc' : '#0f172a',
                        }}
                    >
                        {currentFoto.titulo}
                    </Typography>

                    {currentFoto.descripcion?.trim() && (
                        <Typography
                            component="p"
                            sx={{
                                fontFamily: FONT_BODY,
                                fontSize: { xs: '0.88rem', sm: '0.95rem' },
                                lineHeight: 1.6,
                                color: isDark ? 'rgba(226, 232, 240, 0.85)' : '#475569',
                                mt: 1,
                                whiteSpace: 'pre-line',
                            }}
                        >
                            {currentFoto.descripcion}
                        </Typography>
                    )}

                    <Box
                        sx={{
                            mt: 2.5,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 2,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
                            {enlace && (
                                <Button
                                    size="medium"
                                    variant="contained"
                                    endIcon={
                                        esExterno ? (
                                            <OpenInNewRoundedIcon fontSize="small" />
                                        ) : (
                                            <ArrowForwardRoundedIcon fontSize="small" />
                                        )
                                    }
                                    sx={{
                                        fontFamily: FONT_DISPLAY,
                                        borderRadius: '12px',
                                        textTransform: 'none',
                                        fontWeight: 800,
                                        px: 2.5,
                                        background: isDark
                                            ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                                            : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                                        color: isDark ? '#080d24' : '#ffffff',
                                        pointerEvents: 'none',
                                    }}
                                >
                                    {currentFoto.texto_boton?.trim() || 'Más información'}
                                </Button>
                            )}

                            <Typography
                                variant="caption"
                                sx={{
                                    fontFamily: FONT_BODY,
                                    color: isDark ? 'rgba(203, 213, 225, 0.72)' : '#64748b',
                                }}
                            >
                                {currentFoto.fecha_inicio || currentFoto.fecha_fin
                                    ? `Vigente: ${
                                          currentFoto.fecha_inicio && currentFoto.fecha_fin
                                              ? `Del ${currentFoto.fecha_inicio} al ${currentFoto.fecha_fin}`
                                              : currentFoto.fecha_inicio
                                                  ? `Desde ${currentFoto.fecha_inicio}`
                                                  : `Hasta ${currentFoto.fecha_fin}`
                                      }`
                                    : 'Vigente de forma continua'}
                            </Typography>
                        </Box>

                        {fotos.length > 1 && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.85, ml: 'auto' }}>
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
                                                        ? 'rgba(255,255,255,0.28)'
                                                        : 'rgba(15,23,42,0.2)',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                        }}
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
};

export default GaleriaCarouselPreview;
