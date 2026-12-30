// components/cursosVacacionales/OcupacionCursosTab.tsx
'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Grid,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Card,
  CardContent,
  Avatar,
  Chip,
  LinearProgress,
  Skeleton,
  Fade,
  alpha,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  School as SchoolIcon,
  ChevronRight as ChevronRightIcon,
  Settings as SettingsIcon,
  AccessTime as AccessTimeIcon,
  MeetingRoom as MeetingRoomIcon,
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import cursoVacacionalService from '@/services/cursoVacacionalService';
import { CursoVacacional } from '@/types/cursoVacacionalTypes';
import { getOcupacionColor, usePalette } from './common';

interface OcupacionCursosTabProps {
  periodoId: number;
  onGestionarCursos: () => void;
}

export const OcupacionCursosTab: React.FC<OcupacionCursosTabProps> = ({
  periodoId,
  onGestionarCursos,
}) => {
  const router = useRouter();
  const { isDark, gold: accentColor } = usePalette();

  const [search, setSearch] = useState('');
  const [disponibilidad, setDisponibilidad] = useState<'todos' | 'disponibles' | 'llenos'>('todos');

  const { data: cursos, isLoading } = useQuery<CursoVacacional[]>({
    queryKey: ['cursos-ocupacion-panel', periodoId],
    queryFn: async () => {
      const response = await cursoVacacionalService.cursos.listar({
        periodo_vacacional_id: periodoId,
        activo: true,
        limit: 100,
      });
      return response.cursos || [];
    },
    enabled: !!periodoId,
  });

  const cursosFiltrados = useMemo(() => {
    const lista = cursos || [];
    const term = search.trim().toLowerCase();

    return lista.filter((curso) => {
      const disponibles = Number(curso.cupos_disponibles) || 0;
      const totales = Number(curso.cupos_totales) || 0;
      const estaLleno = totales > 0 && disponibles <= 0;

      if (disponibilidad === 'disponibles' && estaLleno) return false;
      if (disponibilidad === 'llenos' && !estaLleno) return false;

      if (term) {
        const campos = [curso.nombre, curso.codigo, curso.aula, curso.grado_nombre, curso.materia_nombre]
          .filter(Boolean)
          .map((v) => String(v).toLowerCase());
        if (!campos.some((c) => c.includes(term))) return false;
      }

      return true;
    });
  }, [cursos, search, disponibilidad]);

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '14px',
      bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
      '& fieldset': { borderColor: alpha(isDark ? '#fff' : '#000', 0.1) },
      '&:hover fieldset': { borderColor: alpha(accentColor, 0.4) },
      '&.Mui-focused fieldset': { borderColor: accentColor },
    },
  };

  return (
    <Box>
      {/* Barra de filtros (referencia CuposAseguradosTab / ListaReservasTab) */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.5 },
          mb: 3,
          borderRadius: '18px',
          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
          boxShadow: isDark
            ? '0 4px 20px rgba(0,0,0,0.2)'
            : '0 4px 20px rgba(0,0,0,0.03)',
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar curso por nombre, código, aula o grado..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: accentColor, fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearch('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={inputSx}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Disponibilidad</InputLabel>
              <Select
                value={disponibilidad}
                label="Disponibilidad"
                onChange={(e) =>
                  setDisponibilidad(e.target.value as 'todos' | 'disponibles' | 'llenos')
                }
                sx={{
                  borderRadius: '14px',
                  bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: alpha(isDark ? '#fff' : '#000', 0.1),
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: alpha(accentColor, 0.4),
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: accentColor,
                  },
                }}
              >
                <MenuItem value="todos">Todos los cursos</MenuItem>
                <MenuItem value="disponibles">Con cupos disponibles</MenuItem>
                <MenuItem value="llenos">Cupos completos</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <Button
              fullWidth
              variant="outlined"
              size="small"
              startIcon={<SettingsIcon sx={{ fontSize: 18 }} />}
              onClick={onGestionarCursos}
              sx={{
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 700,
                py: 0.9,
                borderColor: alpha(accentColor, 0.4),
                color: accentColor,
                '&:hover': {
                  borderColor: accentColor,
                  bgcolor: alpha(accentColor, 0.1),
                },
              }}
            >
              Gestionar Cursos
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Grid de 4 columnas */}
      {isLoading ? (
        <Grid container spacing={2.5}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Skeleton variant="rounded" height={280} sx={{ borderRadius: '18px' }} />
            </Grid>
          ))}
        </Grid>
      ) : cursosFiltrados.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: '18px',
            bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
            border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
          }}
        >
          <SchoolIcon sx={{ fontSize: 56, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            No se encontraron cursos vacacionales
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {search || disponibilidad !== 'todos'
              ? 'Intenta ajustar los filtros de búsqueda.'
              : 'Aún no hay cursos activos registrados en este periodo.'}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={2.5}>
          {cursosFiltrados.map((curso) => {
            const totales = Number(curso.cupos_totales) || 0;
            const ocupados = Number(curso.cupos_ocupados) || 0;
            const disponibles = Number(curso.cupos_disponibles) || 0;
            const costo = Number(curso.costo) || 0;
            const porcentaje = totales > 0 ? Math.min(100, Math.round((ocupados / totales) * 100)) : 0;
            const estaLleno = totales > 0 && disponibles <= 0;
            const cardAccent = estaLleno ? '#ef4444' : getOcupacionColor(porcentaje);

            const horario =
              curso.hora_inicio && curso.hora_fin
                ? `${curso.hora_inicio.slice(0, 5)} - ${curso.hora_fin.slice(0, 5)}`
                : curso.dias_semana || 'Horario por definir';

            return (
              <Grid key={curso.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    onClick={() => router.push(`/dashboard/CursosVacacionales/cursos/${curso.id}`)}
                    sx={{
                      height: '100%',
                      borderRadius: '18px',
                      border: `1px solid ${alpha(estaLleno ? '#ef4444' : isDark ? '#fff' : '#000', estaLleno ? 0.35 : 0.08)}`,
                      bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        borderColor: cardAccent,
                        boxShadow: `0 10px 22px ${alpha(cardAccent, 0.2)}`,
                        '& .btn-gestionar': {
                          bgcolor: alpha(accentColor, 0.14),
                          borderColor: accentColor,
                        },
                      },
                    }}
                  >
                    {/* Chip de costo arriba izquierda */}
                    <Chip
                      label={`Bs. ${costo.toLocaleString('es-BO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        zIndex: 1,
                        fontWeight: 800,
                        fontSize: '0.64rem',
                        height: 21,
                        bgcolor: isDark ? 'rgba(250, 204, 21, 0.14)' : 'rgba(2, 136, 209, 0.12)',
                        color: accentColor,
                        border: `1px solid ${alpha(accentColor, 0.25)}`,
                      }}
                    />

                    {/* Chips de % y estado arriba derecha */}
                    <Box sx={{ position: 'absolute', top: 10, right: 10, zIndex: 1, display: 'flex', gap: 0.5 }}>
                      <Chip
                        label={`${porcentaje}%`}
                        size="small"
                        sx={{
                          fontWeight: 800,
                          fontSize: '0.62rem',
                          height: 21,
                          bgcolor: alpha(cardAccent, 0.15),
                          color: cardAccent,
                          border: `1px solid ${alpha(cardAccent, 0.3)}`,
                        }}
                      />
                      <Chip
                        label={estaLleno ? 'Lleno' : 'Activo'}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.62rem',
                          height: 21,
                          bgcolor: estaLleno ? alpha('#ef4444', 0.14) : alpha('#10b981', 0.14),
                          color: estaLleno ? '#ef4444' : '#10b981',
                          border: `1px solid ${alpha(estaLleno ? '#ef4444' : '#10b981', 0.28)}`,
                        }}
                      />
                    </Box>

                    <CardContent
                      sx={{
                        p: 2.2,
                        pt: 5,
                        textAlign: 'center',
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Avatar
                        src={curso.foto_url || undefined}
                        sx={{
                          width: 56,
                          height: 56,
                          mx: 'auto',
                          mb: 1.4,
                          bgcolor: alpha(cardAccent, 0.16),
                          color: cardAccent,
                          border: `2px solid ${alpha(cardAccent, 0.3)}`,
                          boxShadow: `0 4px 12px ${alpha(cardAccent, 0.2)}`,
                        }}
                      >
                        <SchoolIcon sx={{ fontSize: 28 }} />
                      </Avatar>

                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        sx={{ fontSize: '0.98rem', lineHeight: 1.25, mb: 0.4 }}
                      >
                        {curso.nombre}
                      </Typography>

                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          gap: 1,
                          flexWrap: 'wrap',
                          mb: 1.5,
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                          <AccessTimeIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            {horario}
                          </Typography>
                        </Box>
                        {curso.aula && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                            <MeetingRoomIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              {curso.aula}
                            </Typography>
                          </Box>
                        )}
                      </Box>

                      {/* 3 mini-contadores de cupos */}
                      <Grid container spacing={0.8} sx={{ mb: 1.2 }}>
                        <Grid size={{ xs: 4 }}>
                          <Box
                            sx={{
                              py: 0.7,
                              px: 0.4,
                              borderRadius: '10px',
                              bgcolor: alpha('#3b82f6', 0.08),
                              border: `1px solid ${alpha('#3b82f6', 0.18)}`,
                            }}
                          >
                            <Typography variant="body2" fontWeight={800} sx={{ color: '#3b82f6', lineHeight: 1.1 }}>
                              {ocupados}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '0.58rem', color: 'text.secondary', fontWeight: 700 }}>
                              Ocupados
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid size={{ xs: 4 }}>
                          <Box
                            sx={{
                              py: 0.7,
                              px: 0.4,
                              borderRadius: '10px',
                              bgcolor: alpha(estaLleno ? '#ef4444' : '#10b981', 0.08),
                              border: `1px solid ${alpha(estaLleno ? '#ef4444' : '#10b981', 0.18)}`,
                            }}
                          >
                            <Typography
                              variant="body2"
                              fontWeight={800}
                              sx={{ color: estaLleno ? '#ef4444' : '#10b981', lineHeight: 1.1 }}
                            >
                              {disponibles}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '0.58rem', color: 'text.secondary', fontWeight: 700 }}>
                              Libres
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid size={{ xs: 4 }}>
                          <Box
                            sx={{
                              py: 0.7,
                              px: 0.4,
                              borderRadius: '10px',
                              bgcolor: isDark ? alpha('#fff', 0.05) : alpha('#000', 0.04),
                              border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                            }}
                          >
                            <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                              {totales}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '0.58rem', color: 'text.secondary', fontWeight: 700 }}>
                              Totales
                            </Typography>
                          </Box>
                        </Grid>
                      </Grid>

                      <LinearProgress
                        variant="determinate"
                        value={porcentaje}
                        sx={{
                          height: 6,
                          borderRadius: 3,
                          mb: 1.8,
                          bgcolor: alpha(cardAccent, 0.15),
                          '& .MuiLinearProgress-bar': {
                            bgcolor: cardAccent,
                            borderRadius: 3,
                          },
                        }}
                      />

                      <Box sx={{ mt: 'auto' }}>
                        <Button
                          className="btn-gestionar"
                          fullWidth
                          size="small"
                          variant="outlined"
                          endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/dashboard/CursosVacacionales/cursos/${curso.id}`);
                          }}
                          sx={{
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            borderColor: alpha(accentColor, 0.35),
                            color: accentColor,
                            transition: 'all 0.2s ease',
                          }}
                        >
                          Ver Detalle
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Fade>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};
