// app/dashboard/CursosVacacionales/page.tsx
'use client';

import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Fade,
  Grid,
  Paper,
  Chip,
  alpha,
} from '@mui/material';
import {
  BeachAccess as BeachIcon,
  DashboardRounded as DashboardRoundedIcon,
  SchoolRounded as SchoolRoundedIcon,
  WarningAmber as WarningAmberIcon,
  Add as AddIcon,
  Refresh as RefreshIcon,
  ListAlt as ListAltIcon,
  CalendarMonth as CalendarMonthIcon,
  LocalOffer as LocalOfferIcon,
  WorkspacePremium as WorkspacePremiumIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { usePeriodoActivo, useEstadisticasPeriodo } from '@/hooks/useCursosVacacionales';
import { DashboardStats } from '@/components/cursosVacacionales/DashboardStats';
import { CursosPopulares } from '@/components/cursosVacacionales/CursosPopulares';
import { InscripcionesRecientes } from '@/components/cursosVacacionales/InscripcionesRecientes';
import { OcupacionCursosTab } from '@/components/cursosVacacionales/OcupacionCursosTab';
import { PendientesVerificacionTab } from '@/components/cursosVacacionales/PendientesVerificacionTab';
import InscripcionFormModal from '@/components/cursosVacacionales/inscripcion/InscripcionModal';
import { bounce, usePalette } from '@/components/cursosVacacionales/common';

export const CursosVacacionales: React.FC = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isDark, gold, gradBg } = usePalette();

  // 0: Panel General, 1: Ocupación de Cursos, 2: Pagos Pendientes
  const [activeTab, setActiveTab] = useState(0);
  const [inscripcionModalOpen, setInscripcionModalOpen] = useState(false);

  const { periodo, isLoading: loadingPeriodo, hayPeriodoActivo } = usePeriodoActivo();
  const { estadisticas, isLoading: loadingEstadisticas } = useEstadisticasPeriodo(
    periodo?.id || null
  );

  const pendientesCount = Number(estadisticas?.pendientes) || 0;
  const totalCursosPeriodo = Number(periodo?.total_cursos) || 0;

  const invalidarDashboard = () => {
    queryClient.invalidateQueries({ queryKey: ['periodo-vacacional-activo'] });
    queryClient.invalidateQueries({ queryKey: ['estadisticas-periodo'] });
    queryClient.invalidateQueries({ queryKey: ['cursos-populares'] });
    queryClient.invalidateQueries({ queryKey: ['cursos-ocupacion-panel'] });
    queryClient.invalidateQueries({ queryKey: ['inscripciones-recientes'] });
    queryClient.invalidateQueries({ queryKey: ['inscripciones-pendientes-panel'] });
  };

  const handleCloseInscripcionModal = () => {
    setInscripcionModalOpen(false);
    invalidarDashboard();
  };

  const handleGestionarPeriodos = () => router.push('/dashboard/CursosVacacionales/periodos');
  const handleGestionarCursos = () => router.push('/dashboard/CursosVacacionales/cursos');
  const handleGestionarPaquetes = () => router.push('/dashboard/CursosVacacionales/paquetes');
  const handleGestionarCertificados = () =>
    router.push('/dashboard/CursosVacacionales/certificados');
  const handleGestionarInscripciones = () =>
    router.push('/dashboard/CursosVacacionales/inscripciones');

  const outlinedActionSx = {
    borderRadius: '12px',
    fontWeight: 700,
    textTransform: 'none',
    px: 1.8,
    py: 0.9,
    borderColor: alpha(gold, 0.4),
    color: gold,
    '&:hover': {
      borderColor: gold,
      bgcolor: alpha(gold, 0.1),
    },
  };

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        <Fade in timeout={500}>
          <Box sx={{ mb: 4 }}>
            {/* ══ HEADER PRINCIPAL (referencia Reserva de Cupos) ══ */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', lg: 'center' },
                flexDirection: { xs: 'column', lg: 'row' },
                gap: 2,
                mb: 3,
              }}
            >
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <BeachIcon
                    sx={{
                      color: gold,
                      fontSize: 38,
                      animation: `${bounce} 1.5s infinite`,
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      fontWeight: 800,
                      background: gradBg,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Cursos Vacacionales
                  </Typography>
                  {hayPeriodoActivo && periodo && (
                    <Chip
                      size="small"
                      label={periodo.nombre}
                      sx={{
                        fontWeight: 800,
                        bgcolor: alpha(gold, 0.14),
                        color: gold,
                        border: `1px solid ${alpha(gold, 0.3)}`,
                      }}
                    />
                  )}
                </Box>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontWeight: 500, letterSpacing: 0.3, mt: 0.5 }}
                >
                  Supervisa y gestiona periodos, cursos, paquetes, inscripciones y certificados vacacionales.
                </Typography>
              </Box>

              {/* DERECHA: ACCESOS RÁPIDOS + ACCIONES PRINCIPALES */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  width: { xs: '100%', lg: 'auto' },
                  justifyContent: { xs: 'flex-start', lg: 'flex-end' },
                }}
              >
                <Tooltip title="Actualizar datos">
                  <IconButton
                    onClick={invalidarDashboard}
                    sx={{
                      borderRadius: '12px',
                      border: `1px solid ${alpha(gold, 0.4)}`,
                      color: gold,
                      p: 1,
                      '&:hover': {
                        borderColor: gold,
                        bgcolor: alpha(gold, 0.1),
                      },
                    }}
                  >
                    <RefreshIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Tooltip>

                <Button
                  variant="outlined"
                  startIcon={<CalendarMonthIcon sx={{ fontSize: 18 }} />}
                  onClick={handleGestionarPeriodos}
                  sx={outlinedActionSx}
                >
                  Periodos
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<SchoolRoundedIcon sx={{ fontSize: 18 }} />}
                  onClick={handleGestionarCursos}
                  sx={outlinedActionSx}
                >
                  Cursos
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<LocalOfferIcon sx={{ fontSize: 18 }} />}
                  onClick={handleGestionarPaquetes}
                  sx={outlinedActionSx}
                >
                  Paquetes
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<WorkspacePremiumIcon sx={{ fontSize: 18 }} />}
                  onClick={handleGestionarCertificados}
                  sx={outlinedActionSx}
                >
                  Certificados
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<ListAltIcon sx={{ fontSize: 18 }} />}
                  onClick={handleGestionarInscripciones}
                  sx={outlinedActionSx}
                >
                  Inscripciones
                </Button>

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  disabled={!hayPeriodoActivo}
                  onClick={() => setInscripcionModalOpen(true)}
                  sx={{
                    borderRadius: '12px',
                    fontWeight: 800,
                    textTransform: 'none',
                    px: 2.5,
                    py: 1,
                    background: gradBg,
                    color: isDark ? '#000' : '#fff',
                    boxShadow: isDark
                      ? '0 4px 14px rgba(250, 204, 21, 0.4)'
                      : '0 4px 14px rgba(2, 136, 209, 0.4)',
                    '&:hover': {
                      background: isDark
                        ? 'linear-gradient(135deg, #eab308 0%, #d97706 100%)'
                        : 'linear-gradient(135deg, #0277bd 0%, #014377 100%)',
                    },
                  }}
                >
                  Nueva Inscripción
                </Button>
              </Box>
            </Box>

            {/* ══ TARJETAS DE ESTADÍSTICAS CUANTITATIVAS ══ */}
            {(hayPeriodoActivo || loadingPeriodo) && (
              <DashboardStats
                estadisticas={estadisticas}
                isLoading={loadingPeriodo || loadingEstadisticas}
              />
            )}

            {/* ══ SIN PERIODO ACTIVO ══ */}
            {!hayPeriodoActivo && !loadingPeriodo && (
              <Paper
                elevation={0}
                sx={{
                  textAlign: 'center',
                  py: 8,
                  px: 3,
                  borderRadius: '18px',
                  bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                  border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                  boxShadow: isDark
                    ? '0 4px 20px rgba(0,0,0,0.2)'
                    : '0 4px 20px rgba(0,0,0,0.03)',
                  mb: 3,
                }}
              >
                <BeachIcon sx={{ fontSize: 72, color: gold, opacity: 0.7, mb: 1.5 }} />
                <Typography variant="h5" sx={{ mb: 1, fontWeight: 800 }}>
                  No hay periodo vacacional activo
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3, maxWidth: 460, mx: 'auto' }}
                >
                  Crea o activa un periodo vacacional para habilitar las estadísticas, los cursos y las inscripciones en tiempo real.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleGestionarPeriodos}
                  sx={{
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontWeight: 800,
                    px: 3,
                    py: 1.1,
                    background: gradBg,
                    color: isDark ? '#000' : '#fff',
                    boxShadow: isDark
                      ? '0 4px 14px rgba(250, 204, 21, 0.4)'
                      : '0 4px 14px rgba(2, 136, 209, 0.4)',
                  }}
                >
                  Crear / Activar Periodo
                </Button>
              </Paper>
            )}

            {/* ══ PESTAÑAS (TABS) - ESTILO OFICIAL RESERVA DE CUPOS ══ */}
            {hayPeriodoActivo && periodo && (
              <>
                <Fade in timeout={450}>
                  <Box sx={{ mb: 3 }}>
                    <Tabs
                      value={activeTab}
                      onChange={(_, v) => setActiveTab(v)}
                      variant="scrollable"
                      scrollButtons="auto"
                      allowScrollButtonsMobile
                      sx={{
                        background: gradBg,
                        borderRadius: '16px',
                        p: { xs: 0.6, md: 0.9 },
                        minHeight: { xs: 40, md: 48 },
                        boxShadow: isDark
                          ? '0 6px 22px rgba(250, 204, 21, 0.28)'
                          : '0 6px 22px rgba(2, 136, 209, 0.28)',
                        '& .MuiTabs-flexContainer': {
                          flexWrap: 'nowrap',
                          gap: 0.6,
                        },
                        '& .MuiTabs-scrollButtons': {
                          color: isDark ? '#000' : '#fff',
                          width: { xs: 28, md: 40 },
                          flexShrink: 0,
                          '&.Mui-disabled': { opacity: 0.3 },
                        },
                        '& .MuiTab-root': {
                          borderRadius: '12px',
                          textTransform: 'none',
                          fontWeight: 700,
                          minWidth: 'max-content',
                          flexShrink: 0,
                          minHeight: { xs: 38, md: 44 },
                          fontSize: { xs: '0.8rem', md: '0.9rem' },
                          whiteSpace: 'nowrap',
                          color: isDark ? alpha('#000', 0.72) : alpha('#fff', 0.85),
                          px: { xs: 2, md: 2.8 },
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          '&:hover': {
                            color: isDark ? '#000' : '#fff',
                            bgcolor: isDark ? alpha('#000', 0.1) : alpha('#fff', 0.12),
                          },
                        },
                        '& .Mui-selected': {
                          color: `${isDark ? '#000' : '#fff'} !important`,
                          bgcolor: isDark ? alpha('#000', 0.2) : alpha('#fff', 0.24),
                          boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                        },
                        '& .MuiTabs-indicator': {
                          backgroundColor: isDark ? '#000' : '#fff',
                          height: 3,
                          borderRadius: '3px 3px 0 0',
                        },
                      }}
                    >
                      <Tab
                        icon={<DashboardRoundedIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                        iconPosition="start"
                        label="Panel General"
                      />
                      <Tab
                        icon={<SchoolRoundedIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                        iconPosition="start"
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <span>Ocupación de Cursos</span>
                            {totalCursosPeriodo > 0 && (
                              <Box
                                sx={{
                                  fontSize: '0.68rem',
                                  fontWeight: 800,
                                  bgcolor: isDark ? alpha('#000', 0.25) : alpha('#fff', 0.25),
                                  color: isDark ? '#000' : '#fff',
                                  borderRadius: '20px',
                                  px: 0.9,
                                  py: 0.1,
                                }}
                              >
                                {totalCursosPeriodo}
                              </Box>
                            )}
                          </Box>
                        }
                      />
                      <Tab
                        icon={<WarningAmberIcon sx={{ mr: 0.8, fontSize: 19 }} />}
                        iconPosition="start"
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <span>Pagos Pendientes</span>
                            {pendientesCount > 0 && (
                              <Box
                                sx={{
                                  fontSize: '0.68rem',
                                  fontWeight: 800,
                                  bgcolor: '#ef4444',
                                  color: '#ffffff',
                                  borderRadius: '20px',
                                  px: 0.9,
                                  py: 0.1,
                                  boxShadow: '0 2px 6px rgba(239, 68, 68, 0.4)',
                                }}
                              >
                                {pendientesCount}
                              </Box>
                            )}
                          </Box>
                        }
                      />
                    </Tabs>
                  </Box>
                </Fade>

                {/* TAB 0: PANEL GENERAL */}
                {activeTab === 0 && (
                  <Fade in timeout={400}>
                    <Grid container spacing={3}>
                      <Grid size={{ xs: 12, lg: 6 }}>
                        <CursosPopulares periodoId={periodo.id} />
                      </Grid>
                      <Grid size={{ xs: 12, lg: 6 }}>
                        <InscripcionesRecientes periodoId={periodo.id} />
                      </Grid>
                    </Grid>
                  </Fade>
                )}

                {/* TAB 1: OCUPACIÓN DE CURSOS */}
                {activeTab === 1 && (
                  <Fade in timeout={400}>
                    <Box>
                      <OcupacionCursosTab
                        periodoId={periodo.id}
                        onGestionarCursos={handleGestionarCursos}
                      />
                    </Box>
                  </Fade>
                )}

                {/* TAB 2: PAGOS PENDIENTES */}
                {activeTab === 2 && (
                  <Fade in timeout={400}>
                    <Box>
                      <PendientesVerificacionTab
                        periodoId={periodo.id}
                        onVerTodasInscripciones={handleGestionarInscripciones}
                      />
                    </Box>
                  </Fade>
                )}
              </>
            )}
          </Box>
        </Fade>

        {/* MODAL DE NUEVA INSCRIPCIÓN */}
        <InscripcionFormModal
          open={inscripcionModalOpen}
          onClose={handleCloseInscripcionModal}
        />
      </Container>
    </Box>
  );
};

export default CursosVacacionales;
