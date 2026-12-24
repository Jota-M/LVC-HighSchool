// client/src/components/fusionMaterias/ReglasActivasTab.tsx
'use client';

import React, { useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Chip,
  Card,
  CardContent,
  Skeleton,
  Stack,
  Alert,
  Fade,
  Tooltip,
  IconButton,
  alpha,
} from '@mui/material';
import {
  MergeTypeRounded as MergeTypeRoundedIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutlineRounded as DeleteOutlineRoundedIcon,
  CalculateRounded as CalculateRoundedIcon,
  VerifiedUserRounded as VerifiedUserRoundedIcon,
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
  usePalette,
} from './common';

interface ReglasActivasTabProps {
  fusiones: FusionRegla[];
  materiasOficiales: MateriaGradoFusion[];
  isLoading: boolean;
  onRefresh: () => void;
  onNuevaFusion: () => void;
  onEdit: (mat: MateriaGradoFusion) => void;
  onDelete: (mat: MateriaGradoFusion) => void;
  onSimular: (destinoGmId: number) => void;
}

export const ReglasActivasTab: React.FC<ReglasActivasTabProps> = ({
  fusiones,
  materiasOficiales,
  isLoading,
  onRefresh,
  onNuevaFusion,
  onEdit,
  onDelete,
  onSimular,
}) => {
  const { isDark, gold: accentColor, gradBg } = usePalette();

  const oficialesMap = useMemo(() => {
    const map = new Map<number, MateriaGradoFusion>();
    for (const m of materiasOficiales) {
      map.set(m.grado_materia_id, m);
    }
    return map;
  }, [materiasOficiales]);

  return (
    <Box>
      {/* ══ HEADER DEL TAB (Estilo CuposAseguradosTab) ══ */}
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
          display: 'flex',
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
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
            <MergeTypeRoundedIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" fontWeight={800}>
                Reglas de Fusión Activas
              </Typography>
              <Chip
                size="small"
                icon={<VerifiedUserRoundedIcon sx={{ fontSize: '14px !important' }} />}
                label="Cálculo Estricto SIE"
                sx={{
                  fontWeight: 800,
                  bgcolor: alpha(accentColor, 0.15),
                  color: accentColor,
                  border: `1px solid ${alpha(accentColor, 0.3)}`,
                  fontSize: '0.68rem',
                  '& .MuiChip-icon': { color: accentColor },
                }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              Ponderaciones activas que consolidan las calificaciones de docentes al emitir Libreta Escolar y exportación al SIE.
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<RefreshIcon />}
            onClick={onRefresh}
            disabled={isLoading}
            sx={{
              borderRadius: '12px',
              fontWeight: 700,
              textTransform: 'none',
              px: 2.2,
              py: 0.85,
              borderColor: alpha(accentColor, 0.4),
              color: accentColor,
              '&:hover': {
                borderColor: accentColor,
                bgcolor: alpha(accentColor, 0.1),
              },
            }}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={onNuevaFusion}
            disabled={materiasOficiales.length === 0}
            sx={{
              borderRadius: '12px',
              fontWeight: 800,
              textTransform: 'none',
              px: 2.5,
              py: 0.85,
              background: gradBg,
              color: isDark ? '#000' : '#fff',
              boxShadow: `0 4px 14px ${alpha(accentColor, 0.35)}`,
              '&:hover': {
                filter: 'brightness(1.06)',
              },
            }}
          >
            Nueva Fusión
          </Button>
        </Box>
      </Box>

      {/* Banner regla estricta */}
      <Alert
        severity="info"
        icon={<VerifiedUserRoundedIcon />}
        sx={{
          mb: 3,
          borderRadius: '14px',
          border: `1px solid ${alpha('#3b82f6', 0.25)}`,
          bgcolor: isDark ? alpha('#3b82f6', 0.08) : alpha('#3b82f6', 0.05),
        }}
      >
        <strong>Regla estricta SIE:</strong> Si falta la nota de alguno de los componentes en un trimestre, la nota consolidada queda <strong>PENDIENTE</strong> en la Libreta y se omite con advertencia al exportar al SIE para evitar subir promedios incompletos.
      </Alert>

      {/* Contenido */}
      {isLoading ? (
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid key={i} size={{ xs: 12, md: 6 }}>
              <Skeleton height={210} sx={{ borderRadius: '18px' }} />
            </Grid>
          ))}
        </Grid>
      ) : fusiones.length === 0 ? (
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
          <MergeTypeRoundedIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            No hay reglas de fusión configuradas en este grado
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Actualmente todas las materias oficiales se exportan con el 100% de la calificación del docente.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onNuevaFusion}
            disabled={materiasOficiales.length === 0}
            sx={{
              borderRadius: '12px',
              fontWeight: 800,
              textTransform: 'none',
              px: 3,
              py: 1,
              background: gradBg,
              color: isDark ? '#000' : '#fff',
            }}
          >
            Crear primera fusión
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {fusiones.map((regla) => {
            const destinoMat = oficialesMap.get(regla.destino_gm_id);
            const campoColor = getCampoColor(destinoMat?.campo_titulo || '');
            const nombreMostrar = destinoMat?.nombre_oficial || regla.destino_nombre;

            return (
              <Grid key={regla.destino_gm_id} size={{ xs: 12, md: 6 }}>
                <Fade in timeout={300}>
                  <Card
                    elevation={0}
                    sx={{
                      height: '100%',
                      borderRadius: '18px',
                      bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                      border: `1px solid ${alpha('#10b981', 0.35)}`,
                      borderLeft: `5px solid ${campoColor}`,
                      transition: 'all 0.25s ease',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: `0 10px 22px ${alpha('#10b981', 0.16)}`,
                        borderColor: '#10b981',
                      },
                    }}
                  >
                    <CardContent sx={{ p: 2.8, height: '100%', display: 'flex', flexDirection: 'column', gap: 1.8 }}>
                      {/* Header de la card */}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5 }}>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.6 }}>
                            {destinoMat?.campo_titulo && (
                              <Chip
                                size="small"
                                label={getCampoCorto(destinoMat.campo_titulo)}
                                sx={{
                                  height: 22,
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  bgcolor: alpha(campoColor, 0.14),
                                  color: campoColor,
                                }}
                              />
                            )}
                            <Chip
                              size="small"
                              label={regla.destino_codigo}
                              sx={{
                                height: 22,
                                fontSize: '0.68rem',
                                fontFamily: 'monospace',
                                fontWeight: 700,
                                bgcolor: isDark ? alpha('#facc15', 0.12) : alpha('#0288d1', 0.1),
                                color: accentColor,
                              }}
                            />
                          </Box>
                          <Typography variant="subtitle1" fontWeight={800} sx={{ lineHeight: 1.25 }}>
                            {nombreMostrar}
                          </Typography>
                        </Box>

                        <Chip
                          size="small"
                          label={`Suma: ${regla.suma_porcentaje}%`}
                          sx={{
                            fontWeight: 800,
                            fontSize: '0.7rem',
                            bgcolor: alpha('#10b981', 0.15),
                            color: '#10b981',
                            border: `1px solid ${alpha('#10b981', 0.3)}`,
                            flexShrink: 0,
                          }}
                        />
                      </Box>

                      {/* Barra proporcional */}
                      <BarraPonderacion componentes={regla.componentes} height={10} />

                      {/* Chips de componentes */}
                      <Stack direction="row" flexWrap="wrap" gap={0.8}>
                        {regla.componentes.map((comp, idx) => {
                          const segColor = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
                          return (
                            <Chip
                              key={comp.origen_gm_id}
                              size="small"
                              label={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                                  <Box
                                    sx={{
                                      width: 8,
                                      height: 8,
                                      borderRadius: '50%',
                                      bgcolor: segColor,
                                      flexShrink: 0,
                                    }}
                                  />
                                  <span>
                                    {comp.origen_nombre || comp.origen_codigo}{' '}
                                    <strong>{comp.porcentaje}%</strong>
                                  </span>
                                </Box>
                              }
                              sx={{
                                height: 26,
                                fontSize: '0.73rem',
                                fontWeight: 600,
                                bgcolor: alpha(segColor, isDark ? 0.14 : 0.08),
                                color: isDark ? '#e2e8f0' : '#0f172a',
                                border: `1px solid ${alpha(segColor, 0.3)}`,
                              }}
                            />
                          );
                        })}
                      </Stack>

                      {/* Acciones */}
                      <Box
                        sx={{
                          mt: 'auto',
                          pt: 1.5,
                          borderTop: `1px dashed ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 1,
                        }}
                      >
                        <Button
                          size="small"
                          startIcon={<CalculateRoundedIcon sx={{ fontSize: 16 }} />}
                          onClick={() => onSimular(regla.destino_gm_id)}
                          sx={{
                            borderRadius: '10px',
                            textTransform: 'none',
                            fontWeight: 700,
                            color: '#10b981',
                            bgcolor: alpha('#10b981', 0.1),
                            px: 1.6,
                            '&:hover': { bgcolor: alpha('#10b981', 0.2) },
                          }}
                        >
                          Simular nota
                        </Button>

                        <Stack direction="row" spacing={0.8}>
                          <Tooltip title="Editar ponderación">
                            <span>
                              <IconButton
                                size="small"
                                disabled={!destinoMat}
                                onClick={() => destinoMat && onEdit(destinoMat)}
                                sx={{
                                  bgcolor: alpha('#2563eb', 0.1),
                                  color: '#2563eb',
                                  borderRadius: '8px',
                                  p: 0.75,
                                  '&:hover': { bgcolor: alpha('#2563eb', 0.2) },
                                }}
                              >
                                <EditIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="Quitar regla">
                            <span>
                              <IconButton
                                size="small"
                                disabled={!destinoMat}
                                onClick={() => destinoMat && onDelete(destinoMat)}
                                sx={{
                                  bgcolor: alpha('#ef4444', 0.1),
                                  color: '#ef4444',
                                  borderRadius: '8px',
                                  p: 0.75,
                                  '&:hover': { bgcolor: alpha('#ef4444', 0.25) },
                                }}
                              >
                                <DeleteOutlineRoundedIcon sx={{ fontSize: 17 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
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
