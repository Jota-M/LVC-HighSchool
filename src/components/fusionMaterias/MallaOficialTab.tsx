// client/src/components/fusionMaterias/MallaOficialTab.tsx
'use client';

import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  Stack,
  Fade,
  Badge,
  alpha,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  School as SchoolIcon,
  SettingsRounded as SettingsRoundedIcon,
  EditOutlined as EditIcon,
  DeleteOutlineRounded as DeleteOutlineRoundedIcon,
  CalculateRounded as CalculateRoundedIcon,
  ChevronRight as ChevronRightIcon,
  LayersRounded as LayersRoundedIcon,
} from '@mui/icons-material';
import {
  FusionRegla,
  MateriaGradoFusion,
} from '@/services/materiaFusionService';
import {
  BarraPonderacion,
  SEGMENT_COLORS,
  getCampoColor,
  getCampoCorto,
  getMateriaInitials,
  getModalidadBadgeConfig,
  usePalette,
} from './common';

interface MallaOficialTabProps {
  materiasOficiales: MateriaGradoFusion[];
  fusionesMap: Map<number, FusionRegla>;
  isLoading: boolean;
  viewMode: 'cards' | 'table';
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  campoFilter: string;
  setCampoFilter: (campo: string) => void;
  modalidadFilter: string;
  setModalidadFilter: (mod: string) => void;
  periodoNombre?: string;
  onConfigure: (mat: MateriaGradoFusion) => void;
  onDelete: (mat: MateriaGradoFusion) => void;
  onSimular: (destinoGmId: number) => void;
}

export const MallaOficialTab: React.FC<MallaOficialTabProps> = ({
  materiasOficiales,
  fusionesMap,
  isLoading,
  viewMode,
  searchTerm,
  setSearchTerm,
  campoFilter,
  setCampoFilter,
  modalidadFilter,
  setModalidadFilter,
  periodoNombre,
  onConfigure,
  onDelete,
  onSimular,
}) => {
  const { isDark, gold: accentColor } = usePalette();

  const camposDisponibles = useMemo(() => {
    const set = new Set<string>();
    for (const m of materiasOficiales) {
      if (m.campo_titulo) set.add(m.campo_titulo);
    }
    return Array.from(set);
  }, [materiasOficiales]);

  const filtradas = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return materiasOficiales.filter((mat) => {
      const regla = fusionesMap.get(mat.grado_materia_id);
      const esFusionada = Boolean(regla && regla.componentes.length > 0);

      if (modalidadFilter === 'fusionada' && !esFusionada) return false;
      if (modalidadFilter === 'directa' && esFusionada) return false;
      if (campoFilter && mat.campo_titulo !== campoFilter) return false;

      if (q) {
        const nombreOficial = (mat.nombre_oficial || '').toLowerCase();
        const nombreBd = (mat.materia_nombre || '').toLowerCase();
        const codigo = (mat.materia_codigo || '').toLowerCase();
        const matchComp =
          regla?.componentes.some(
            (c) =>
              (c.origen_nombre || '').toLowerCase().includes(q) ||
              (c.origen_codigo || '').toLowerCase().includes(q)
          ) ?? false;

        if (
          !nombreOficial.includes(q) &&
          !nombreBd.includes(q) &&
          !codigo.includes(q) &&
          !matchComp
        ) {
          return false;
        }
      }

      return true;
    });
  }, [materiasOficiales, fusionesMap, searchTerm, campoFilter, modalidadFilter]);

  const fieldSx = {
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
  };

  return (
    <Box>
      {/* BARRA DE FILTROS Y BÚSQUEDA (Estilo ListaReservasTab) */}
      <Box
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
          <Grid size={{ xs: 12, md: 5 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Buscar por materia oficial, código o componente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: accentColor, fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm('')}>
                      <ClearIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '14px',
                  bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  '& fieldset': {
                    borderColor: alpha(isDark ? '#fff' : '#000', 0.1),
                  },
                  '&:hover fieldset': {
                    borderColor: alpha(accentColor, 0.4),
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: accentColor,
                  },
                },
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Campo de Saberes</InputLabel>
              <Select
                value={campoFilter}
                label="Campo de Saberes"
                onChange={(e) => setCampoFilter(e.target.value)}
                sx={fieldSx}
              >
                <MenuItem value="">Todos los campos</MenuItem>
                {camposDisponibles.map((campo) => (
                  <MenuItem key={campo} value={campo}>
                    {getCampoCorto(campo)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Modalidad SIE</InputLabel>
              <Select
                value={modalidadFilter}
                label="Modalidad SIE"
                onChange={(e) => setModalidadFilter(e.target.value)}
                sx={fieldSx}
              >
                <MenuItem value="">Todas las modalidades</MenuItem>
                <MenuItem value="fusionada">Fusionadas</MenuItem>
                <MenuItem value="directa">Directas (100%)</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 1.5 }}>
            <Button
              fullWidth
              variant="outlined"
              size="small"
              startIcon={<ClearIcon sx={{ fontSize: 16 }} />}
              onClick={() => {
                setSearchTerm('');
                setCampoFilter('');
                setModalidadFilter('');
              }}
              sx={{
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 700,
                py: 0.85,
                borderColor: alpha(accentColor, 0.35),
                color: accentColor,
                bgcolor: isDark ? alpha(accentColor, 0.08) : alpha(accentColor, 0.05),
                '&:hover': {
                  bgcolor: isDark ? alpha(accentColor, 0.16) : alpha(accentColor, 0.12),
                  borderColor: accentColor,
                },
              }}
            >
              Limpiar
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* CONTENIDO: CARDS O TABLA */}
      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Skeleton height={290} sx={{ borderRadius: '20px' }} />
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
          <SchoolIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            No se encontraron materias oficiales SIE
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {searchTerm || campoFilter || modalidadFilter
              ? 'Intentá ajustar los criterios de búsqueda o limpiar los filtros.'
              : 'Seleccioná un grado de Primaria o Secundaria con malla oficial asignada.'}
          </Typography>
        </Paper>
      ) : viewMode === 'cards' ? (
        /* ─── VISTA CARDS (Estilo exacto ListaReservasTab) ─── */
        <Grid container spacing={3}>
          {filtradas.map((mat) => {
            const regla = fusionesMap.get(mat.grado_materia_id);
            const esFusionada = Boolean(regla && regla.componentes.length > 0);
            const campoColor = getCampoColor(mat.campo_titulo);
            const campoCorto = getCampoCorto(mat.campo_titulo);
            const modalidadCfg = getModalidadBadgeConfig(esFusionada, accentColor);
            const cardAccent = esFusionada ? '#10b981' : accentColor;

            return (
              <Grid key={mat.grado_materia_id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    onClick={() => onConfigure(mat)}
                    sx={{
                      height: '100%',
                      borderRadius: '18px',
                      border: `1px solid ${
                        esFusionada
                          ? alpha('#10b981', 0.45)
                          : alpha(isDark ? '#fff' : '#000', 0.08)
                      }`,
                      bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      cursor: 'pointer',
                      position: 'relative',
                      overflow: 'visible',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      '&:hover': {
                        transform: 'translateY(-6px)',
                        boxShadow: `0 10px 22px ${alpha(cardAccent, 0.18)}`,
                        borderColor: cardAccent,
                        '& .btn-gestionar': {
                          backgroundColor: alpha(cardAccent, 0.15),
                          borderColor: cardAccent,
                          transform: 'translateX(2px)',
                        },
                      },
                    }}
                  >
                    {/* Badge superior izquierdo: Campo */}
                    <Chip
                      label={campoCorto.split(' ')[0]}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 10,
                        left: 10,
                        zIndex: 1,
                        fontWeight: 700,
                        fontSize: '0.68rem',
                        height: 22,
                        backgroundColor: alpha(campoColor, 0.14),
                        color: campoColor,
                        border: `1px solid ${alpha(campoColor, 0.28)}`,
                      }}
                    />

                    {/* Badges superiores derechos: Modalidad + SIE */}
                    <Box sx={{ position: 'absolute', top: 10, right: 10, zIndex: 1, display: 'flex', gap: 0.6 }}>
                      <Chip
                        icon={modalidadCfg.icon}
                        label={modalidadCfg.label}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          height: 22,
                          backgroundColor: modalidadCfg.bg,
                          color: modalidadCfg.color,
                          border: `1px solid ${alpha(modalidadCfg.color, 0.25)}`,
                          '& .MuiChip-icon': { ml: 0.4 },
                        }}
                      />
                      <Chip
                        label={periodoNombre ? periodoNombre.slice(-4) : 'SIE'}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          height: 22,
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
                          color: 'text.secondary',
                          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                        }}
                      />
                    </Box>

                    <CardContent
                      sx={{
                        p: 2.2,
                        pt: 4.8,
                        textAlign: 'center',
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      {/* Avatar centrado con badge de componentes */}
                      <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'center' }}>
                        <Badge
                          overlap="circular"
                          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                          badgeContent={
                            <Tooltip
                              title={
                                esFusionada
                                  ? `${regla?.componentes.length ?? 0} materias componentes`
                                  : '100% nota directa'
                              }
                            >
                              <Chip
                                icon={
                                  esFusionada ? (
                                    <LayersRoundedIcon sx={{ fontSize: 11, color: '#fff' }} />
                                  ) : (
                                    <SchoolIcon sx={{ fontSize: 11, color: '#fff' }} />
                                  )
                                }
                                label={
                                  esFusionada
                                    ? `${regla?.componentes.length ?? 0} comp.`
                                    : '100%'
                                }
                                size="small"
                                sx={{
                                  height: 20,
                                  fontWeight: 700,
                                  fontSize: '0.6rem',
                                  bgcolor: campoColor,
                                  color: '#ffffff',
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                                  '& .MuiChip-icon': { ml: 0.4, color: '#ffffff' },
                                }}
                              />
                            </Tooltip>
                          }
                        >
                          <Avatar
                            sx={{
                              width: 68,
                              height: 68,
                              margin: '0 auto',
                              bgcolor: cardAccent,
                              color: esFusionada ? '#ffffff' : isDark ? '#000' : '#fff',
                              border: `3px solid ${alpha(cardAccent, 0.22)}`,
                              boxShadow: `0 6px 14px ${alpha(cardAccent, 0.25)}`,
                              fontWeight: 800,
                              fontSize: '1.1rem',
                            }}
                          >
                            {getMateriaInitials(mat.nombre_oficial || mat.materia_nombre, mat.materia_codigo)}
                          </Avatar>
                        </Badge>
                      </Box>

                      {/* Nombre oficial SIE */}
                      <Typography
                        variant="subtitle1"
                        fontWeight={800}
                        sx={{
                          fontSize: '0.95rem',
                          lineHeight: 1.25,
                          mb: 0.4,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          minHeight: '2.4em',
                        }}
                      >
                        {mat.nombre_oficial || mat.materia_nombre}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={600}
                        noWrap
                        sx={{ fontSize: '0.75rem', mb: 0.8 }}
                      >
                        {mat.materia_nombre}
                      </Typography>

                      {/* Chip código monospace */}
                      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                        <Chip
                          label={mat.materia_codigo}
                          size="small"
                          sx={{
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            fontSize: '0.68rem',
                            height: 22,
                            backgroundColor: isDark ? alpha('#facc15', 0.1) : alpha('#0288d1', 0.1),
                            color: accentColor,
                          }}
                        />
                      </Box>

                      {/* Botón gestionar */}
                      <Box sx={{ display: 'flex', justifyContent: 'center', my: 0.8 }}>
                        <Button
                          className="btn-gestionar"
                          size="small"
                          variant="outlined"
                          endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            onConfigure(mat);
                          }}
                          sx={{
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.74rem',
                            px: 1.8,
                            py: 0.4,
                            borderColor: alpha(cardAccent, 0.38),
                            color: cardAccent,
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {esFusionada ? 'Editar Fusión' : 'Configurar Fusión'}
                        </Button>
                      </Box>

                      {/* Pie de card */}
                      <Box
                        sx={{
                          mt: 'auto',
                          pt: 1.4,
                          borderTop: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 0.9,
                          textAlign: 'left',
                        }}
                      >
                        {esFusionada && regla ? (
                          <>
                            <BarraPonderacion componentes={regla.componentes} height={7} />
                            <Stack spacing={0.45}>
                              {regla.componentes.map((comp, idx) => {
                                const segColor = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
                                return (
                                  <Box
                                    key={comp.origen_gm_id}
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: 1,
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7, minWidth: 0 }}>
                                      <Box
                                        sx={{
                                          width: 7,
                                          height: 7,
                                          borderRadius: '50%',
                                          bgcolor: segColor,
                                          flexShrink: 0,
                                        }}
                                      />
                                      <Typography variant="caption" fontWeight={600} color="text.secondary" noWrap>
                                        {comp.origen_nombre || comp.origen_codigo}
                                      </Typography>
                                    </Box>
                                    <Typography variant="caption" fontWeight={800} sx={{ color: segColor, flexShrink: 0 }}>
                                      {comp.porcentaje}%
                                    </Typography>
                                  </Box>
                                );
                              })}
                            </Stack>
                          </>
                        ) : (
                          <Box sx={{ textAlign: 'center', py: 0.8 }}>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              Evaluación directa (100% nota docente)
                            </Typography>
                          </Box>
                        )}

                        {/* Barra de IconButtons */}
                        <Stack
                          direction="row"
                          spacing={0.8}
                          justifyContent="center"
                          sx={{ pt: 0.8, borderTop: `1px dashed ${alpha(isDark ? '#fff' : '#000', 0.06)}` }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Tooltip title={esFusionada ? 'Editar regla' : 'Configurar fusión'}>
                            <IconButton
                              size="small"
                              onClick={() => onConfigure(mat)}
                              sx={{
                                bgcolor: alpha('#2563eb', 0.1),
                                color: '#2563eb',
                                borderRadius: '8px',
                                p: 0.7,
                                '&:hover': { bgcolor: alpha('#2563eb', 0.2) },
                              }}
                            >
                              {esFusionada ? (
                                <EditIcon sx={{ fontSize: 16 }} />
                              ) : (
                                <SettingsRoundedIcon sx={{ fontSize: 16 }} />
                              )}
                            </IconButton>
                          </Tooltip>

                          {esFusionada && (
                            <>
                              <Tooltip title="Simular nota">
                                <IconButton
                                  size="small"
                                  onClick={() => onSimular(mat.grado_materia_id)}
                                  sx={{
                                    bgcolor: alpha('#10b981', 0.12),
                                    color: '#10b981',
                                    borderRadius: '8px',
                                    p: 0.7,
                                    '&:hover': { bgcolor: alpha('#10b981', 0.25) },
                                  }}
                                >
                                  <CalculateRoundedIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Quitar regla">
                                <IconButton
                                  size="small"
                                  onClick={() => onDelete(mat)}
                                  sx={{
                                    bgcolor: alpha('#ef4444', 0.1),
                                    color: '#ef4444',
                                    borderRadius: '8px',
                                    p: 0.7,
                                    '&:hover': { bgcolor: alpha('#ef4444', 0.25) },
                                  }}
                                >
                                  <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Stack>
                      </Box>
                    </CardContent>
                  </Card>
                </Fade>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        /* ─── VISTA TABLA (Estilo exacto ListaReservasTab) ─── */
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: '18px',
            border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            bgcolor: isDark ? 'rgba(30, 41, 59, 0.6)' : '#ffffff',
          }}
        >
          <Table>
            <TableHead sx={{ bgcolor: isDark ? 'rgba(15, 23, 42, 0.7)' : '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Materia Oficial (SIE)</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Campo</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Modalidad</TableCell>
                <TableCell sx={{ fontWeight: 800, minWidth: 260 }}>
                  Ponderación / Componentes
                </TableCell>
                <TableCell sx={{ fontWeight: 800 }} align="center">
                  Acciones
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtradas.map((mat) => {
                const regla = fusionesMap.get(mat.grado_materia_id);
                const esFusionada = Boolean(regla && regla.componentes.length > 0);
                const campoColor = getCampoColor(mat.campo_titulo);
                const modalidadCfg = getModalidadBadgeConfig(esFusionada, accentColor);

                return (
                  <TableRow
                    key={mat.grado_materia_id}
                    hover
                    sx={{
                      bgcolor: esFusionada
                        ? isDark
                          ? 'rgba(16, 185, 129, 0.08)'
                          : 'rgba(16, 185, 129, 0.04)'
                        : 'transparent',
                      borderLeft: esFusionada
                        ? '4px solid #10b981'
                        : '4px solid transparent',
                      '&:hover': {
                        bgcolor: esFusionada
                          ? isDark
                            ? 'rgba(16, 185, 129, 0.14)'
                            : 'rgba(16, 185, 129, 0.08)'
                          : isDark
                            ? 'rgba(250, 204, 21, 0.05)'
                            : 'rgba(2, 136, 209, 0.04)',
                      },
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: esFusionada ? '#10b981' : accentColor,
                            color: esFusionada ? '#fff' : isDark ? '#000' : '#fff',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                          }}
                        >
                          {getMateriaInitials(mat.nombre_oficial || mat.materia_nombre, mat.materia_codigo)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={800}>
                            {mat.nombre_oficial || mat.materia_nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Cód: <strong>{mat.materia_codigo}</strong> · {mat.materia_nombre}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        label={getCampoCorto(mat.campo_titulo)}
                        sx={{
                          bgcolor: alpha(campoColor, 0.15),
                          color: campoColor,
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          borderRadius: '8px',
                          border: `1px solid ${alpha(campoColor, 0.28)}`,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        size="small"
                        icon={modalidadCfg.icon}
                        label={modalidadCfg.label}
                        sx={{
                          bgcolor: modalidadCfg.bg,
                          color: modalidadCfg.color,
                          fontWeight: 800,
                          fontSize: '0.72rem',
                          borderRadius: '6px',
                          border: `1px solid ${alpha(modalidadCfg.color, 0.25)}`,
                          '& .MuiChip-icon': { ml: 0.5 },
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      {esFusionada && regla ? (
                        <Box>
                          <Box sx={{ mb: 0.8 }}>
                            <BarraPonderacion componentes={regla.componentes} height={8} />
                          </Box>
                          <Stack direction="row" flexWrap="wrap" gap={0.5}>
                            {regla.componentes.map((comp, idx) => {
                              const segColor = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
                              return (
                                <Chip
                                  key={comp.origen_gm_id}
                                  size="small"
                                  label={`${comp.origen_nombre || comp.origen_codigo} · ${comp.porcentaje}%`}
                                  sx={{
                                    height: 20,
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    bgcolor: alpha(segColor, 0.12),
                                    color: isDark ? '#e2e8f0' : '#0f172a',
                                    border: `1px solid ${alpha(segColor, 0.3)}`,
                                  }}
                                />
                              );
                            })}
                          </Stack>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary" fontWeight={600}>
                          100% evaluación directa del docente
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell align="center">
                      <Stack direction="row" spacing={0.8} justifyContent="center">
                        <Tooltip title={esFusionada ? 'Editar fusión' : 'Configurar fusión'}>
                          <IconButton
                            size="small"
                            onClick={() => onConfigure(mat)}
                            sx={{
                              bgcolor: alpha('#2563eb', 0.1),
                              color: '#2563eb',
                              borderRadius: '8px',
                              p: 0.7,
                              '&:hover': { bgcolor: alpha('#2563eb', 0.2) },
                            }}
                          >
                            {esFusionada ? (
                              <EditIcon sx={{ fontSize: 16 }} />
                            ) : (
                              <SettingsRoundedIcon sx={{ fontSize: 16 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                        {esFusionada && (
                          <>
                            <Tooltip title="Simular nota">
                              <IconButton
                                size="small"
                                onClick={() => onSimular(mat.grado_materia_id)}
                                sx={{
                                  bgcolor: alpha('#10b981', 0.12),
                                  color: '#10b981',
                                  borderRadius: '8px',
                                  p: 0.7,
                                  '&:hover': { bgcolor: alpha('#10b981', 0.25) },
                                }}
                              >
                                <CalculateRoundedIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Quitar regla">
                              <IconButton
                                size="small"
                                onClick={() => onDelete(mat)}
                                sx={{
                                  bgcolor: alpha('#ef4444', 0.1),
                                  color: '#ef4444',
                                  borderRadius: '8px',
                                  p: 0.7,
                                  '&:hover': { bgcolor: alpha('#ef4444', 0.25) },
                                }}
                              >
                                <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};
