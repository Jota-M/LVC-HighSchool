// client/src/components/fusionMaterias/MateriasApoyoTab.tsx
'use client';

import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Card,
  CardContent,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Skeleton,
  Fade,
  Stack,
  alpha,
} from '@mui/material';
import {
  ExtensionRounded as ExtensionRoundedIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  CheckCircle as CheckCircleIcon,
  LinkOffRounded as LinkOffRoundedIcon,
  AddLinkRounded as AddLinkRoundedIcon,
  EditOutlined as EditIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';
import {
  FusionRegla,
  MateriaGradoFusion,
} from '@/services/materiaFusionService';
import { getMateriaInitials, usePalette } from './common';

interface MateriasApoyoTabProps {
  materiasApoyo: MateriaGradoFusion[];
  fusiones: FusionRegla[];
  materiasOficiales: MateriaGradoFusion[];
  isLoading: boolean;
  onFusionarApoyo: (apoyo: MateriaGradoFusion) => void;
  onEditarReglaDestino: (destino: MateriaGradoFusion) => void;
}

interface UsoApoyoItem {
  destino: MateriaGradoFusion | undefined;
  regla: FusionRegla;
  porcentaje: number;
}

export const MateriasApoyoTab: React.FC<MateriasApoyoTabProps> = ({
  materiasApoyo,
  fusiones,
  materiasOficiales,
  isLoading,
  onFusionarApoyo,
  onEditarReglaDestino,
}) => {
  const { isDark, gold: accentColor, gradBg } = usePalette();
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState<string>('');

  const usoPorApoyo = useMemo(() => {
    const oficialesMap = new Map<number, MateriaGradoFusion>();
    for (const m of materiasOficiales) {
      oficialesMap.set(m.grado_materia_id, m);
    }

    const map = new Map<number, UsoApoyoItem[]>();
    for (const regla of fusiones) {
      const destino = oficialesMap.get(regla.destino_gm_id);
      for (const comp of regla.componentes) {
        if (comp.origen_gm_id === regla.destino_gm_id) continue;
        const list = map.get(comp.origen_gm_id) ?? [];
        list.push({ destino, regla, porcentaje: comp.porcentaje });
        map.set(comp.origen_gm_id, list);
      }
    }
    return map;
  }, [fusiones, materiasOficiales]);

  const filtradas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materiasApoyo.filter((ap) => {
      const usos = usoPorApoyo.get(ap.grado_materia_id) ?? [];
      const enUso = ap.es_componente_externo || usos.length > 0;
      if (estadoFilter === 'en_uso' && !enUso) return false;
      if (estadoFilter === 'independiente' && enUso) return false;
      if (q) {
        const matchNombre = ap.materia_nombre.toLowerCase().includes(q);
        const matchCodigo = ap.materia_codigo.toLowerCase().includes(q);
        if (!matchNombre && !matchCodigo) return false;
      }
      return true;
    });
  }, [materiasApoyo, usoPorApoyo, search, estadoFilter]);

  const enUsoTotal = materiasApoyo.filter(
    (ap) => ap.es_componente_externo || (usoPorApoyo.get(ap.grado_materia_id)?.length ?? 0) > 0
  ).length;
  const independientesTotal = Math.max(0, materiasApoyo.length - enUsoTotal);

  return (
    <Box>
      {/* Header del Tab */}
      <Box
        sx={{
          p: { xs: 2.5, md: 3 },
          mb: 3,
          borderRadius: '18px',
          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
          boxShadow: isDark
            ? '0 4px 20px rgba(0,0,0,0.2)'
            : '0 4px 20px rgba(0,0,0,0.03)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            mb: materiasApoyo.length > 0 ? 2.5 : 0,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: gradBg,
                color: isDark ? '#000' : '#fff',
                boxShadow: `0 6px 16px ${alpha(accentColor, 0.3)}`,
                flexShrink: 0,
              }}
            >
              <ExtensionRoundedIcon sx={{ fontSize: 26 }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Typography variant="h6" fontWeight={800}>
                  Materias de Apoyo / Optativas
                </Typography>
                <Chip
                  size="small"
                  label={`${enUsoTotal} integradas · ${independientesTotal} independientes`}
                  sx={{
                    fontWeight: 800,
                    bgcolor: alpha(independientesTotal > 0 ? '#f59e0b' : '#10b981', 0.14),
                    color: independientesTotal > 0 ? '#f59e0b' : '#10b981',
                    fontSize: '0.68rem',
                  }}
                />
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                Materias asignadas a este grado fuera de la malla oficial del SIE. Podés integrarlas dentro de un área oficial.
              </Typography>
            </Box>
          </Box>
        </Box>

        {materiasApoyo.length > 0 && (
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Buscar materia de apoyo por nombre o código..."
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
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '14px',
                    bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Estado de integración</InputLabel>
                <Select
                  value={estadoFilter}
                  label="Estado de integración"
                  onChange={(e) => setEstadoFilter(e.target.value)}
                  sx={{
                    borderRadius: '14px',
                    bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  }}
                >
                  <MenuItem value="">Todas las materias de apoyo</MenuItem>
                  <MenuItem value="en_uso">En uso (integradas en SIE)</MenuItem>
                  <MenuItem value="independiente">Independientes (sin fusionar)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        )}
      </Box>

      {/* Contenido */}
      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4 }}>
              <Skeleton height={220} sx={{ borderRadius: '18px' }} />
            </Grid>
          ))}
        </Grid>
      ) : filtradas.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: '18px',
            bgcolor: isDark ? 'rgba(30, 41, 59, 0.4)' : '#ffffff',
            border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
          }}
        >
          <ExtensionRoundedIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            {materiasApoyo.length === 0
              ? 'No hay materias de apoyo asignadas a este grado'
              : 'No se encontraron materias con ese filtro'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {materiasApoyo.length === 0
              ? 'Todas las materias activas pertenecen a la malla oficial del SIE.'
              : 'Intentá limpiar el buscador o cambiar el filtro de estado.'}
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filtradas.map((ap) => {
            const usos = usoPorApoyo.get(ap.grado_materia_id) ?? [];
            const enUso = ap.es_componente_externo || usos.length > 0;
            const statusColor = enUso ? '#10b981' : '#f59e0b';
            const primerUso = usos[0];

            return (
              <Grid key={ap.grado_materia_id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: '18px',
                      bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                      border: `1px solid ${alpha(statusColor, 0.35)}`,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      display: 'flex',
                      flexDirection: 'column',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: `0 10px 22px ${alpha(statusColor, 0.18)}`,
                        borderColor: statusColor,
                        '& .btn-gestionar': {
                          backgroundColor: alpha(statusColor, 0.15),
                          borderColor: statusColor,
                          transform: 'translateX(2px)',
                        },
                      },
                    }}
                  >
                    <CardContent sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                          <Avatar
                            sx={{
                              width: 48,
                              height: 48,
                              bgcolor: alpha(statusColor, 0.14),
                              color: statusColor,
                              fontWeight: 800,
                              fontSize: '0.88rem',
                              border: `2px solid ${alpha(statusColor, 0.3)}`,
                            }}
                          >
                            {getMateriaInitials(ap.materia_nombre, ap.materia_codigo)}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle1" fontWeight={800} noWrap>
                              {ap.materia_nombre}
                            </Typography>
                            <Chip
                              size="small"
                              label={ap.materia_codigo}
                              sx={{
                                height: 20,
                                fontSize: '0.68rem',
                                fontFamily: 'monospace',
                                fontWeight: 700,
                                bgcolor: isDark ? alpha('#fff', 0.06) : alpha('#000', 0.05),
                                mt: 0.3,
                              }}
                            />
                          </Box>
                        </Box>

                        <Chip
                          size="small"
                          icon={
                            enUso ? (
                              <CheckCircleIcon sx={{ fontSize: '13px !important', color: '#10b981 !important' }} />
                            ) : (
                              <LinkOffRoundedIcon sx={{ fontSize: '13px !important', color: '#f59e0b !important' }} />
                            )
                          }
                          label={enUso ? 'En uso' : 'Independiente'}
                          sx={{
                            height: 22,
                            fontSize: '0.66rem',
                            fontWeight: 700,
                            bgcolor: alpha(statusColor, 0.15),
                            color: statusColor,
                            border: `1px solid ${alpha(statusColor, 0.25)}`,
                            flexShrink: 0,
                          }}
                        />
                      </Box>

                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: '12px',
                          bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
                        }}
                      >
                        {usos.length > 0 ? (
                          <Stack spacing={0.5}>
                            <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ textTransform: 'uppercase', fontSize: '0.64rem' }}>
                              Integrada en área oficial SIE:
                            </Typography>
                            {usos.map((u) => (
                              <Typography
                                key={`${u.regla.destino_gm_id}-${ap.grado_materia_id}`}
                                variant="caption"
                                sx={{ color: '#10b981', fontWeight: 700 }}
                              >
                                {u.destino?.nombre_oficial || u.regla.destino_nombre} ({u.porcentaje}%)
                              </Typography>
                            ))}
                          </Stack>
                        ) : (
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            No incluida en fusión SIE. Sus notas se llevan de forma independiente.
                          </Typography>
                        )}
                      </Box>

                      <Box sx={{ mt: 'auto', pt: 0.5 }}>
                        <Button
                          className="btn-gestionar"
                          fullWidth
                          size="small"
                          variant="outlined"
                          startIcon={enUso ? <EditIcon sx={{ fontSize: 16 }} /> : <AddLinkRoundedIcon sx={{ fontSize: 16 }} />}
                          endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
                          onClick={() => {
                            if (enUso && primerUso?.destino) {
                              onEditarReglaDestino(primerUso.destino);
                            } else {
                              onFusionarApoyo(ap);
                            }
                          }}
                          sx={{
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            py: 0.75,
                            borderColor: alpha(statusColor, 0.4),
                            color: statusColor,
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {enUso ? 'Editar Regla Destino' : 'Integrar en Fusión'}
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
