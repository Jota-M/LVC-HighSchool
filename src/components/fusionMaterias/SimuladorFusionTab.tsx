// client/src/components/fusionMaterias/SimuladorFusionTab.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  MenuItem,
  TextField,
  Slider,
  Switch,
  FormControlLabel,
  Chip,
  Button,
  Stack,
  Divider,
  alpha,
} from '@mui/material';
import {
  CalculateRounded as CalculateRoundedIcon,
  CheckCircle as CheckCircleIcon,
  WarningAmber as WarningAmberIcon,
  CancelOutlined as CancelIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import {
  FusionRegla,
  MateriaGradoFusion,
} from '@/services/materiaFusionService';
import { SEGMENT_COLORS, usePalette } from './common';

interface SimuladorFusionTabProps {
  fusiones: FusionRegla[];
  materiasOficiales: MateriaGradoFusion[];
  reglaInicialId?: number | '';
  onNuevaFusion: () => void;
}

interface SimState {
  nota: number;
  cargada: boolean;
}

export const SimuladorFusionTab: React.FC<SimuladorFusionTabProps> = ({
  fusiones,
  materiasOficiales,
  reglaInicialId = '',
  onNuevaFusion,
}) => {
  const { isDark, gold: accentColor, gradBg } = usePalette();

  const [selectedDestinoId, setSelectedDestinoId] = useState<number | ''>(reglaInicialId);
  const [valores, setValores] = useState<Record<number, SimState>>({});

  useEffect(() => {
    if (reglaInicialId && fusiones.some((f) => f.destino_gm_id === reglaInicialId)) {
      setSelectedDestinoId(reglaInicialId);
    }
  }, [reglaInicialId, fusiones]);

  useEffect(() => {
    if (fusiones.length === 0) {
      setSelectedDestinoId('');
      setValores({});
      return;
    }
    const existe = fusiones.some((f) => f.destino_gm_id === selectedDestinoId);
    if (!existe) {
      setSelectedDestinoId(fusiones[0].destino_gm_id);
    }
  }, [fusiones, selectedDestinoId]);

  const oficialesMap = useMemo(() => {
    const map = new Map<number, MateriaGradoFusion>();
    for (const m of materiasOficiales) {
      map.set(m.grado_materia_id, m);
    }
    return map;
  }, [materiasOficiales]);

  const reglaActiva = useMemo(
    () => fusiones.find((f) => f.destino_gm_id === selectedDestinoId) ?? null,
    [fusiones, selectedDestinoId]
  );

  useEffect(() => {
    if (!reglaActiva) return;
    const next: Record<number, SimState> = {};
    reglaActiva.componentes.forEach((comp, idx) => {
      next[comp.origen_gm_id] = {
        nota: idx === 0 ? 80 : 90,
        cargada: true,
      };
    });
    setValores(next);
  }, [reglaActiva]);

  const resultado = useMemo(() => {
    if (!reglaActiva) return null;
    const faltantes: string[] = [];
    let suma = 0;

    const desglose = reglaActiva.componentes.map((comp, idx) => {
      const state = valores[comp.origen_gm_id] ?? { nota: 80, cargada: true };
      const notaVal = Math.max(0, Math.min(100, Number(state.nota) || 0));
      const aporte = (notaVal * comp.porcentaje) / 100;
      if (!state.cargada) {
        faltantes.push(comp.origen_nombre || comp.origen_codigo || `Componente ${idx + 1}`);
      } else {
        suma += aporte;
      }
      return {
        comp,
        color: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
        cargada: state.cargada,
        nota: notaVal,
        aporte,
      };
    });

    const completa = faltantes.length === 0;
    return {
      completa,
      faltantes,
      desglose,
      notaFinal: completa ? Math.round(suma) : null,
      sumaExacta: completa ? Math.round(suma * 100) / 100 : null,
    };
  }, [reglaActiva, valores]);

  const updateNota = (origenGmId: number, raw: number) => {
    const clamped = Math.max(0, Math.min(100, Number.isFinite(raw) ? Math.round(raw) : 0));
    setValores((prev) => ({
      ...prev,
      [origenGmId]: {
        ...(prev[origenGmId] ?? { cargada: true, nota: 0 }),
        nota: clamped,
      },
    }));
  };

  const updateCargada = (origenGmId: number, cargada: boolean) => {
    setValores((prev) => ({
      ...prev,
      [origenGmId]: {
        ...(prev[origenGmId] ?? { cargada: true, nota: 80 }),
        cargada,
      },
    }));
  };

  const aprobado = (resultado?.notaFinal ?? 0) >= 51;
  const estadoColor = !resultado?.completa
    ? '#f59e0b'
    : aprobado
      ? '#10b981'
      : '#ef4444';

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
            <CalculateRoundedIcon sx={{ fontSize: 26 }} />
          </Box>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Typography variant="h6" fontWeight={800}>
                Simulador de Consolidación SIE
              </Typography>
              <Chip
                size="small"
                label="Cálculo Estricto"
                sx={{
                  fontWeight: 800,
                  bgcolor: alpha(accentColor, 0.15),
                  color: accentColor,
                  fontSize: '0.68rem',
                }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              Probá puntajes por componente o desactivá alguno para verificar el estado PENDIENTE cuando falta una nota.
            </Typography>
          </Box>
        </Box>
      </Box>

      {fusiones.length === 0 ? (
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
          <CalculateRoundedIcon sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.3, mb: 1 }} />
          <Typography variant="h6" fontWeight={700} color="text.secondary">
            No hay reglas de fusión para simular en este grado
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Configurá una regla de fusión para probar el cálculo ponderado real que se usa en Libreta Escolar y exportación SIE.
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
            Configurar una fusión
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {/* Columna Izquierda: Controles */}
          <Grid size={{ xs: 12, lg: 7 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: '100%',
                borderRadius: '18px',
                bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="Regla de fusión a simular"
                value={selectedDestinoId}
                onChange={(e) => setSelectedDestinoId(Number(e.target.value))}
                sx={{
                  mb: 3,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '14px',
                    bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  },
                }}
              >
                {fusiones.map((regla) => {
                  const mat = oficialesMap.get(regla.destino_gm_id);
                  return (
                    <MenuItem key={regla.destino_gm_id} value={regla.destino_gm_id}>
                      {mat?.nombre_oficial || regla.destino_nombre} ({regla.destino_codigo})
                    </MenuItem>
                  );
                })}
              </TextField>

              <Stack spacing={2}>
                {resultado?.desglose.map(({ comp, color, cargada, nota, aporte }) => (
                  <Box
                    key={comp.origen_gm_id}
                    sx={{
                      p: 2.2,
                      borderRadius: '16px',
                      bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.015),
                      border: `1px solid ${alpha(cargada ? color : '#f59e0b', cargada ? 0.28 : 0.45)}`,
                      borderLeft: `4px solid ${cargada ? color : '#f59e0b'}`,
                      opacity: cargada ? 1 : 0.85,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 1,
                        mb: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="subtitle2" fontWeight={800}>
                          {comp.origen_nombre || comp.origen_codigo}
                        </Typography>
                        <Chip
                          size="small"
                          label={`${comp.porcentaje}%`}
                          sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            fontWeight: 800,
                            bgcolor: alpha(color, 0.14),
                            color,
                          }}
                        />
                      </Box>

                      <FormControlLabel
                        control={
                          <Switch
                            size="small"
                            checked={cargada}
                            onChange={(e) => updateCargada(comp.origen_gm_id, e.target.checked)}
                            color="success"
                          />
                        }
                        label={
                          <Typography variant="caption" fontWeight={700}>
                            {cargada ? 'Con nota cargada' : 'Sin nota (pendiente)'}
                          </Typography>
                        }
                        sx={{ m: 0 }}
                      />
                    </Box>

                    <Grid container spacing={2} alignItems="center">
                      <Grid size={{ xs: 12, sm: 7 }}>
                        <Slider
                          value={nota}
                          min={0}
                          max={100}
                          step={1}
                          disabled={!cargada}
                          onChange={(_, val) => updateNota(comp.origen_gm_id, val as number)}
                          sx={{ color }}
                        />
                      </Grid>
                      <Grid size={{ xs: 5, sm: 2.5 }}>
                        <TextField
                          fullWidth
                          size="small"
                          type="number"
                          label="Nota"
                          disabled={!cargada}
                          inputProps={{ min: 0, max: 100, step: 1 }}
                          value={nota}
                          onChange={(e) => updateNota(comp.origen_gm_id, Number(e.target.value))}
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                        />
                      </Grid>
                      <Grid size={{ xs: 7, sm: 2.5 }} sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Aporte
                        </Typography>
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          sx={{ color: cargada ? color : '#f59e0b' }}
                        >
                          {cargada ? `${Math.round(aporte * 100) / 100} pts` : 'Pendiente'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* Columna Derecha: Resultado */}
          <Grid size={{ xs: 12, lg: 5 }}>
            <Paper
              elevation={0}
              sx={{
                p: 3,
                height: '100%',
                borderRadius: '18px',
                bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                border: `2px solid ${alpha(estadoColor, 0.35)}`,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 3,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
                >
                  Nota Consolidada Libreta / SIE
                </Typography>
                <Typography variant="subtitle1" fontWeight={800} sx={{ mt: 0.5 }}>
                  {reglaActiva
                    ? oficialesMap.get(reglaActiva.destino_gm_id)?.nombre_oficial ||
                      reglaActiva.destino_nombre
                    : ''}
                </Typography>
              </Box>

              <Box
                sx={{
                  textAlign: 'center',
                  py: 4,
                  px: 2,
                  borderRadius: '16px',
                  bgcolor: alpha(estadoColor, isDark ? 0.12 : 0.07),
                  border: `1px solid ${alpha(estadoColor, 0.28)}`,
                }}
              >
                {resultado?.completa ? (
                  <>
                    <Typography
                      variant="h1"
                      sx={{
                        fontWeight: 900,
                        fontSize: { xs: '3rem', sm: '4rem' },
                        color: estadoColor,
                        lineHeight: 1,
                        mb: 1,
                      }}
                    >
                      {resultado.notaFinal}
                      <Typography
                        component="span"
                        sx={{ fontSize: '1.25rem', fontWeight: 700, ml: 0.75 }}
                      >
                        pts
                      </Typography>
                    </Typography>
                    <Chip
                      icon={
                        aprobado ? (
                          <CheckCircleIcon sx={{ fontSize: '16px !important', color: `${estadoColor} !important` }} />
                        ) : (
                          <CancelIcon sx={{ fontSize: '16px !important', color: `${estadoColor} !important` }} />
                        )
                      }
                      label={aprobado ? 'Aprobado (≥ 51)' : 'Reprobado (< 51)'}
                      sx={{
                        bgcolor: alpha(estadoColor, 0.16),
                        color: estadoColor,
                        fontWeight: 800,
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1.5 }}>
                      Suma exacta antes de redondear: {resultado.sumaExacta} pts
                    </Typography>
                  </>
                ) : (
                  <>
                    <WarningAmberIcon sx={{ fontSize: 54, color: '#f59e0b', mb: 1 }} />
                    <Typography variant="h4" fontWeight={900} sx={{ color: '#f59e0b', mb: 1 }}>
                      PENDIENTE
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300, mx: 'auto' }}>
                      Cálculo estricto activado. No se exporta al SIE hasta cargar:
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" justifyContent="center" gap={0.75} sx={{ mt: 1.5 }}>
                      {resultado?.faltantes.map((nombre) => (
                        <Chip
                          key={nombre}
                          label={nombre}
                          size="small"
                          sx={{
                            bgcolor: alpha('#f59e0b', 0.18),
                            color: '#f59e0b',
                            fontWeight: 700,
                          }}
                        />
                      ))}
                    </Stack>
                  </>
                )}
              </Box>

              <Box>
                <Divider sx={{ mb: 2 }} />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  fontWeight={700}
                  sx={{ textTransform: 'uppercase', display: 'block', mb: 1 }}
                >
                  Desglose paso a paso
                </Typography>
                <Stack spacing={0.75}>
                  {resultado?.desglose.map(({ comp, color, cargada, nota, aporte }) => (
                    <Box
                      key={comp.origen_gm_id}
                      sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}
                    >
                      <Typography variant="caption" fontWeight={600} noWrap>
                        <Box
                          component="span"
                          sx={{
                            display: 'inline-block',
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: color,
                            mr: 0.75,
                          }}
                        />
                        {comp.origen_nombre || comp.origen_codigo} ({cargada ? nota : '—'} × {comp.porcentaje}%)
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={800}
                        sx={{ color: cargada ? 'text.primary' : '#f59e0b', flexShrink: 0 }}
                      >
                        {cargada ? `${Math.round(aporte * 100) / 100}` : 'Pendiente'}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};
