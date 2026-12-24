// client/src/components/fusionMaterias/ModalConfigurarFusion.tsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Grid,
  FormControl,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  useTheme,
  alpha,
  Chip,
  Button,
  IconButton,
  LinearProgress,
  FormControlLabel,
  Switch,
  Stack,
} from '@mui/material';
import {
  MergeTypeRounded as MergeTypeRoundedIcon,
  Close as CloseIcon,
  CheckCircleOutline as CheckIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  AddRounded as AddRoundedIcon,
  DeleteOutlineRounded as DeleteOutlineRoundedIcon,
  CalculateRounded as CalculateRoundedIcon,
  SaveRounded as SaveRoundedIcon,
  WarningAmberRounded as WarningAmberRoundedIcon,
} from '@mui/icons-material';
import {
  FusionRegla,
  MateriaGradoFusion,
  guardarReglaFusion,
} from '@/services/materiaFusionService';
import {
  BarraPonderacion,
  SEGMENT_COLORS,
  getCampoCorto,
} from './common';

interface ModalConfigurarFusionProps {
  open: boolean;
  onClose: () => void;
  periodoId: number | '';
  gradoId: number | '';
  gradoNombre?: string;
  nivelNombre?: string;
  materiasGrado: MateriaGradoFusion[];
  materiasOficiales: MateriaGradoFusion[];
  materiasApoyo: MateriaGradoFusion[];
  fusionesMap: Map<number, FusionRegla>;
  materiaDestinoInicial: MateriaGradoFusion | null;
  materiaApoyoInicial?: MateriaGradoFusion | null;
  onSaved: () => Promise<void>;
  onNotify: (message: string, severity: 'success' | 'error' | 'warning' | 'info') => void;
}

interface ComponenteDraft {
  origen_gm_id: number | '';
  porcentaje: string;
  notaSimulada: string;
}

const STEPS = ['Destino y Ponderación', 'Simulación y Alcance'];

const PRESETS_PAR: Array<{ label: string; pesos: [number, number] }> = [
  { label: '50 / 50', pesos: [50, 50] },
  { label: '60 / 40', pesos: [60, 40] },
  { label: '70 / 30', pesos: [70, 30] },
  { label: '80 / 20', pesos: [80, 20] },
];

export const ModalConfigurarFusion: React.FC<ModalConfigurarFusionProps> = ({
  open,
  onClose,
  periodoId,
  gradoId,
  gradoNombre,
  nivelNombre,
  materiasGrado,
  materiasOficiales,
  materiasApoyo,
  fusionesMap,
  materiaDestinoInicial,
  materiaApoyoInicial = null,
  onSaved,
  onNotify,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [activeStep, setActiveStep] = useState(0);
  const [destinoGmId, setDestinoGmId] = useState<number | ''>('');
  const [componentesDraft, setComponentesDraft] = useState<ComponenteDraft[]>([]);
  const [aplicarANivel, setAplicarANivel] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // ── Tokens exactos de NuevoHorarioModal ──
  const brand = isDark ? '#facc15' : '#0288d1';
  const brandDim = isDark ? 'rgba(250,204,21,0.12)' : 'rgba(2,136,209,0.10)';
  const brandBorder = isDark ? 'rgba(250,204,21,0.25)' : 'rgba(2,136,209,0.25)';
  const bgModal = isDark ? '#09101dff' : '#ffffff';
  const bgField = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';
  const borderField = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
  const R = '14px';

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: R,
      background: bgField,
      '& fieldset': {
        borderColor: borderField,
        borderRadius: R,
      },
      '&:hover fieldset': { borderColor: alpha(brand, 0.5) },
      '&.Mui-focused fieldset': {
        borderColor: brand,
        borderWidth: '1.5px',
        borderRadius: R,
      },
      '&.Mui-focused': {
        boxShadow: `0 0 0 3px ${alpha(brand, 0.12)}`,
        borderRadius: R,
      },
    },
    '& .MuiInputLabel-root': { color: 'text.secondary' },
    '& .MuiInputLabel-root.Mui-focused': { color: brand },
    '& .MuiSelect-select': { borderRadius: `${R} !important` },
    '& .MuiOutlinedInput-notchedOutline': { borderRadius: `${R} !important` },
  };

  const inicializarComponentesParaDestino = (
    dest: MateriaGradoFusion | null,
    apoyoPre: MateriaGradoFusion | null
  ) => {
    if (!dest) {
      setComponentesDraft([]);
      return;
    }
    const existente = fusionesMap.get(dest.grado_materia_id);
    if (existente && existente.componentes.length > 0) {
      const base = existente.componentes.map((c) => ({
        origen_gm_id: c.origen_gm_id as number | '',
        porcentaje: String(c.porcentaje),
        notaSimulada: '80',
      }));
      if (apoyoPre && !base.some((b) => b.origen_gm_id === apoyoPre.grado_materia_id)) {
        base.push({
          origen_gm_id: apoyoPre.grado_materia_id,
          porcentaje: '0',
          notaSimulada: '90',
        });
      }
      setComponentesDraft(base);
    } else {
      const apoyo = apoyoPre ?? materiasApoyo[0] ?? null;
      const fallback = materiasGrado.find((m) => m.grado_materia_id !== dest.grado_materia_id);
      setComponentesDraft([
        { origen_gm_id: dest.grado_materia_id, porcentaje: '60', notaSimulada: '80' },
        {
          origen_gm_id: apoyo?.grado_materia_id ?? fallback?.grado_materia_id ?? '',
          porcentaje: '40',
          notaSimulada: '90',
        },
      ]);
    }
  };

  useEffect(() => {
    if (!open) return;
    setActiveStep(0);
    setAplicarANivel(false);
    if (materiaDestinoInicial) {
      setDestinoGmId(materiaDestinoInicial.grado_materia_id);
      inicializarComponentesParaDestino(materiaDestinoInicial, materiaApoyoInicial);
    } else {
      const primeraSinRegla =
        materiasOficiales.find((m) => !fusionesMap.has(m.grado_materia_id)) ??
        materiasOficiales[0] ??
        null;
      setDestinoGmId(primeraSinRegla?.grado_materia_id ?? '');
      inicializarComponentesParaDestino(primeraSinRegla, materiaApoyoInicial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, materiaDestinoInicial, materiaApoyoInicial]);

  const materiasMap = useMemo(
    () => new Map(materiasGrado.map((m) => [m.grado_materia_id, m])),
    [materiasGrado]
  );

  const materiaDestinoActual = useMemo(() => {
    if (materiaDestinoInicial) return materiaDestinoInicial;
    return materiasOficiales.find((m) => m.grado_materia_id === destinoGmId) ?? null;
  }, [materiaDestinoInicial, materiasOficiales, destinoGmId]);

  const handleChangeDestino = (nuevoId: number) => {
    setDestinoGmId(nuevoId);
    const mat = materiasOficiales.find((m) => m.grado_materia_id === nuevoId) ?? null;
    inicializarComponentesParaDestino(mat, materiaApoyoInicial);
  };

  const sumaPorcentajes = useMemo(
    () =>
      Math.round(
        componentesDraft.reduce((acc, c) => acc + (parseFloat(c.porcentaje) || 0), 0) * 100
      ) / 100,
    [componentesDraft]
  );

  const sumaOk = Math.abs(sumaPorcentajes - 100) < 0.01;

  const hayDuplicados = useMemo(() => {
    const ids = componentesDraft.map((c) => c.origen_gm_id).filter(Boolean);
    return new Set(ids).size !== ids.length;
  }, [componentesDraft]);

  const esDraftValido =
    Boolean(materiaDestinoActual) &&
    componentesDraft.length >= 2 &&
    componentesDraft.every((c) => c.origen_gm_id !== '' && (parseFloat(c.porcentaje) || 0) > 0) &&
    !hayDuplicados &&
    sumaOk;

  const notaSimuladaFinal = useMemo(() => {
    if (!sumaOk) return null;
    const sum = componentesDraft.reduce((acc, c) => {
      const pct = parseFloat(c.porcentaje) || 0;
      const nota = Math.max(0, Math.min(100, parseFloat(c.notaSimulada) || 0));
      return acc + (nota * pct) / 100;
    }, 0);
    return Math.round(sum);
  }, [componentesDraft, sumaOk]);

  const resumenCortoRegla = useMemo(
    () =>
      componentesDraft
        .map((c) => {
          const mat = c.origen_gm_id ? materiasMap.get(Number(c.origen_gm_id)) : undefined;
          const pct = parseFloat(c.porcentaje) || 0;
          return `${mat?.materia_codigo || '?'} ${pct}%`;
        })
        .join(' + '),
    [componentesDraft, materiasMap]
  );

  const formulaTexto = useMemo(
    () =>
      componentesDraft
        .map((c) => {
          const mat = c.origen_gm_id ? materiasMap.get(Number(c.origen_gm_id)) : undefined;
          const pct = parseFloat(c.porcentaje) || 0;
          const nota = Math.max(0, Math.min(100, parseFloat(c.notaSimulada) || 0));
          return `(${mat?.materia_codigo || '?'}: ${nota} × ${pct}%)`;
        })
        .join(' + '),
    [componentesDraft, materiasMap]
  );

  const handleAgregarComponente = () => {
    const usados = new Set(componentesDraft.map((c) => c.origen_gm_id));
    const disponible = materiasGrado.find((m) => !usados.has(m.grado_materia_id));
    setComponentesDraft((prev) => [
      ...prev,
      { origen_gm_id: disponible?.grado_materia_id ?? '', porcentaje: '0', notaSimulada: '80' },
    ]);
  };

  const handleQuitarComponente = (idx: number) => {
    setComponentesDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const aplicarPresetPar = (pesos: [number, number]) => {
    if (componentesDraft.length !== 2) return;
    setComponentesDraft((prev) =>
      prev.map((item, idx) => ({ ...item, porcentaje: String(pesos[idx]) }))
    );
  };

  const aplicarEquitativo = () => {
    const n = componentesDraft.length;
    if (n < 2) return;
    const base = Math.floor(100 / n);
    const resto = 100 - base * n;
    setComponentesDraft((prev) =>
      prev.map((item, idx) => ({
        ...item,
        porcentaje: String(idx === 0 ? base + resto : base),
      }))
    );
  };

  const handleGuardar = async () => {
    if (!materiaDestinoActual || !periodoId || !gradoId || !esDraftValido) return;
    setGuardando(true);
    try {
      const res = await guardarReglaFusion({
        periodo_academico_id: Number(periodoId),
        grado_id: Number(gradoId),
        grado_materia_destino_id: materiaDestinoActual.grado_materia_id,
        componentes: componentesDraft.map((c) => ({
          grado_materia_origen_id: Number(c.origen_gm_id),
          porcentaje: parseFloat(c.porcentaje),
        })),
        aplicar_a_nivel: aplicarANivel,
      });

      const omitidos = res?.data?.gradosOmitidos?.length ?? 0;
      const mensaje =
        omitidos > 0
          ? `${res.message} (${omitidos} grado(s) omitidos por no tener las materias)`
          : res.message || 'Regla de fusión guardada correctamente';
      onNotify(mensaje, 'success');
      onClose();
      await onSaved();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Error al guardar la regla de fusión';
      onNotify(msg, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const handleClose = () => {
    if (guardando) return;
    onClose();
  };

  const esEdicion = Boolean(
    materiaDestinoInicial && fusionesMap.has(materiaDestinoInicial.grado_materia_id)
  );

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px !important',
          overflow: 'hidden',
          background: bgModal,
          border: `1.5px solid ${brandBorder}`,
          boxShadow: isDark
            ? '0 0 0 1px rgba(250,204,21,0.06), 0 32px 64px rgba(0,0,0,0.8)'
            : '0 32px 64px rgba(0,0,0,0.18)',
        },
      }}
    >
      {/* ── HEADER (Estilo exacto NuevoHorarioModal) ── */}
      <Box sx={{ px: 3, pt: 2.5, pb: 2, borderBottom: `1px solid ${borderField}`, background: brandDim }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
          <Box>
            <Typography
              sx={{
                fontSize: '0.65rem',
                fontWeight: 700,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: alpha(brand, 0.7),
                mb: 0.4,
              }}
            >
              Paso {activeStep + 1} de {STEPS.length} · {STEPS[activeStep]}
              {gradoNombre ? ` · ${gradoNombre}` : ''}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '9px',
                  flexShrink: 0,
                  background: alpha(brand, 0.15),
                  border: `1px solid ${alpha(brand, 0.3)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MergeTypeRoundedIcon sx={{ color: brand, fontSize: 18 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1.35rem', lineHeight: 1.1, color: 'text.primary' }}>
                {esEdicion ? 'Editar regla de fusión' : 'Configurar fusión'}
              </Typography>
            </Box>
          </Box>

          <Box
            onClick={handleClose}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              cursor: guardando ? 'default' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              border: `1px solid ${borderField}`,
              color: 'text.secondary',
              transition: 'all 0.15s',
              '&:hover': {
                background: alpha(brand, 0.12),
                borderColor: alpha(brand, 0.4),
                color: brand,
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </Box>
        </Box>

        {/* Barra de progreso segmentada */}
        <Box sx={{ display: 'flex', gap: 0.75 }}>
          {STEPS.map((_, i) => (
            <Box
              key={i}
              onClick={() => {
                if (i < activeStep && !guardando) setActiveStep(i);
              }}
              sx={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: i <= activeStep ? brand : alpha(brand, 0.18),
                transition: 'background 0.3s',
                cursor: i < activeStep && !guardando ? 'pointer' : 'default',
              }}
            />
          ))}
        </Box>
      </Box>

      {/* ── BODY ── */}
      <DialogContent sx={{ px: 3, py: 3 }}>
        {activeStep === 0 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.25 }}>
                Elegí la materia oficial del SIE y distribuí los porcentajes entre sus componentes.
              </Typography>
            </Grid>

            {/* Materia destino */}
            <Grid size={{ xs: 12 }}>
              {materiaDestinoInicial ? (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: '12px',
                    background: alpha(brand, 0.08),
                    border: `1px solid ${alpha(brand, 0.2)}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                  }}
                >
                  <CheckIcon sx={{ color: brand, fontSize: 20, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color: brand }} noWrap>
                      {materiaDestinoInicial.nombre_oficial || materiaDestinoInicial.materia_nombre}
                    </Typography>
                    <Typography variant="caption" sx={{ color: alpha(brand, 0.78) }}>
                      {getCampoCorto(materiaDestinoInicial.campo_titulo)} · Cód: {materiaDestinoInicial.materia_codigo}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <FormControl fullWidth required sx={fieldSx}>
                  <Select
                    value={destinoGmId}
                    onChange={(e) => handleChangeDestino(Number(e.target.value))}
                    displayEmpty
                    renderValue={(val) => {
                      const mat = materiasOficiales.find((m) => m.grado_materia_id === val);
                      if (!mat) {
                        return (
                          <Typography color="text.secondary" variant="body2">
                            Materia oficial destino *
                          </Typography>
                        );
                      }
                      const yaTiene = fusionesMap.has(mat.grado_materia_id);
                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {mat.nombre_oficial || mat.materia_nombre}
                          </Typography>
                          <Chip
                            label={yaTiene ? 'Editar regla' : mat.materia_codigo}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: '0.6rem',
                              fontWeight: 700,
                              bgcolor: alpha(brand, 0.15),
                              color: brand,
                              border: `1px solid ${alpha(brand, 0.3)}`,
                              flexShrink: 0,
                            }}
                          />
                        </Box>
                      );
                    }}
                  >
                    {materiasOficiales.map((m) => {
                      const yaTiene = fusionesMap.has(m.grado_materia_id);
                      return (
                        <MenuItem key={m.grado_materia_id} value={m.grado_materia_id}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                            <Typography variant="body2" sx={{ flex: 1 }}>
                              {m.nombre_oficial || m.materia_nombre}
                            </Typography>
                            <Chip
                              label={yaTiene ? 'Ya fusionada' : m.materia_codigo}
                              size="small"
                              sx={{
                                height: 18,
                                fontSize: '0.6rem',
                                fontWeight: 700,
                                bgcolor: yaTiene ? alpha('#10b981', 0.15) : alpha(brand, 0.12),
                                color: yaTiene ? '#10b981' : brand,
                              }}
                            />
                          </Box>
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              )}
            </Grid>

            {/* Barra de suma 100% + Barra proporcional */}
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: '14px',
                  background: bgField,
                  border: `1px solid ${borderField}`,
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography
                    sx={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                    }}
                  >
                    Suma de ponderaciones
                  </Typography>
                  <Chip
                    size="small"
                    icon={
                      sumaOk ? (
                        <CheckIcon sx={{ fontSize: '14px !important', color: '#10b981 !important' }} />
                      ) : (
                        <WarningAmberRoundedIcon sx={{ fontSize: '14px !important', color: '#ef4444 !important' }} />
                      )
                    }
                    label={`${sumaPorcentajes}% / 100%`}
                    sx={{
                      height: 22,
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      bgcolor: alpha(sumaOk ? '#10b981' : '#ef4444', 0.14),
                      color: sumaOk ? '#10b981' : '#ef4444',
                      border: `1px solid ${alpha(sumaOk ? '#10b981' : '#ef4444', 0.3)}`,
                    }}
                  />
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, Math.max(0, sumaPorcentajes))}
                  color={sumaOk ? 'success' : 'error'}
                  sx={{ height: 6, borderRadius: 3, mb: 1 }}
                />
                <BarraPonderacion
                  componentes={componentesDraft.map((c) => ({
                    origen_gm_id: Number(c.origen_gm_id) || 0,
                    porcentaje: parseFloat(c.porcentaje) || 0,
                  }))}
                  height={6}
                />

                {/* Presets rápidos */}
                <Stack direction="row" flexWrap="wrap" alignItems="center" gap={0.75} sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    Presets:
                  </Typography>
                  {PRESETS_PAR.map((p) => (
                    <Chip
                      key={p.label}
                      label={p.label}
                      size="small"
                      clickable
                      disabled={componentesDraft.length !== 2}
                      onClick={() => aplicarPresetPar(p.pesos)}
                      sx={{
                        height: 22,
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        bgcolor: alpha(brand, 0.12),
                        color: brand,
                        border: `1px solid ${alpha(brand, 0.25)}`,
                      }}
                    />
                  ))}
                  <Chip
                    label="Equitativo"
                    size="small"
                    clickable
                    onClick={aplicarEquitativo}
                    sx={{
                      height: 22,
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      bgcolor: alpha('#10b981', 0.14),
                      color: '#10b981',
                      border: `1px solid ${alpha('#10b981', 0.28)}`,
                    }}
                  />
                </Stack>
              </Box>
            </Grid>

            {/* Alerta duplicados */}
            {hayDuplicados && (
              <Grid size={{ xs: 12 }}>
                <Alert
                  severity="error"
                  sx={{
                    borderRadius: '12px',
                    border: `1px solid ${alpha('#ef4444', 0.3)}`,
                  }}
                >
                  No se puede repetir la misma materia componente dentro de una regla.
                </Alert>
              </Grid>
            )}

            {/* Filas de componentes */}
            {componentesDraft.map((comp, idx) => {
              const segColor = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
              return (
                <Grid size={{ xs: 12 }} key={idx}>
                  <Grid container spacing={1.25} alignItems="center">
                    <Grid size={{ xs: 12, sm: 7.5 }}>
                      <FormControl fullWidth size="small" sx={fieldSx}>
                        <Select<number | ''>
                          value={comp.origen_gm_id}
                          displayEmpty
                          onChange={(e) => {
                            const raw = e.target.value;
                            const val: number | '' = raw === '' ? '' : Number(raw);
                            setComponentesDraft((prev) =>
                              prev.map((it, i) => (i === idx ? { ...it, origen_gm_id: val } : it))
                            );
                          }}
                          renderValue={(val) => {
                            const mat = val ? materiasMap.get(Number(val)) : undefined;
                            return mat ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: segColor,
                                    flexShrink: 0,
                                  }}
                                />
                                <Typography variant="body2" fontWeight={600} noWrap>
                                  {mat.materia_nombre}
                                </Typography>
                                {!mat.es_oficial_sie && (
                                  <Chip
                                    label="Apoyo"
                                    size="small"
                                    sx={{
                                      height: 18,
                                      fontSize: '0.6rem',
                                      fontWeight: 700,
                                      bgcolor: alpha('#10b981', 0.14),
                                      color: '#10b981',
                                      flexShrink: 0,
                                    }}
                                  />
                                )}
                              </Box>
                            ) : (
                              <Typography color="text.secondary" variant="body2">
                                Materia componente {idx + 1} *
                              </Typography>
                            );
                          }}
                        >
                          {materiasGrado.map((m) => (
                            <MenuItem key={m.grado_materia_id} value={m.grado_materia_id}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                                <Typography variant="body2" sx={{ flex: 1 }}>
                                  {m.materia_nombre} ({m.materia_codigo})
                                </Typography>
                                {!m.es_oficial_sie && (
                                  <Chip
                                    label="Apoyo"
                                    size="small"
                                    sx={{
                                      height: 18,
                                      fontSize: '0.6rem',
                                      fontWeight: 700,
                                      bgcolor: alpha('#10b981', 0.14),
                                      color: '#10b981',
                                    }}
                                  />
                                )}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid size={{ xs: 9.5, sm: 3 }}>
                      <TextField
                        fullWidth
                        size="small"
                        type="number"
                        label="Peso %"
                        inputProps={{ min: 1, max: 100, step: 1 }}
                        value={comp.porcentaje}
                        onChange={(e) => {
                          const val = e.target.value;
                          setComponentesDraft((prev) =>
                            prev.map((it, i) => (i === idx ? { ...it, porcentaje: val } : it))
                          );
                        }}
                        sx={fieldSx}
                      />
                    </Grid>
                    <Grid size={{ xs: 2.5, sm: 1.5 }} sx={{ textAlign: 'center' }}>
                      <IconButton
                        size="small"
                        disabled={componentesDraft.length <= 2}
                        onClick={() => handleQuitarComponente(idx)}
                        sx={{
                          borderRadius: '9px',
                          border: `1px solid ${borderField}`,
                          color: '#ef4444',
                          '&:hover': {
                            bgcolor: alpha('#ef4444', 0.12),
                            borderColor: alpha('#ef4444', 0.4),
                          },
                          '&.Mui-disabled': { opacity: 0.3 },
                        }}
                      >
                        <DeleteOutlineRoundedIcon fontSize="small" />
                      </IconButton>
                    </Grid>
                  </Grid>
                </Grid>
              );
            })}

            <Grid size={{ xs: 12 }}>
              <Button
                size="small"
                startIcon={<AddRoundedIcon />}
                onClick={handleAgregarComponente}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  color: brand,
                  borderRadius: '10px',
                  px: 1.5,
                  '&:hover': { background: alpha(brand, 0.08) },
                }}
              >
                Agregar otra materia componente
              </Button>
            </Grid>

            {!esDraftValido && (
              <Grid size={{ xs: 12 }}>
                <Alert
                  severity="info"
                  sx={{
                    borderRadius: '12px',
                    background: alpha(brand, 0.08),
                    color: brand,
                    border: `1px solid ${alpha(brand, 0.2)}`,
                    '& .MuiAlert-icon': { color: brand },
                  }}
                >
                  Asegurate de elegir materias distintas con pesos mayores a 0% que sumen exactamente 100%.
                </Alert>
              </Grid>
            )}
          </Grid>
        )}

        {activeStep === 1 && (
          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <Typography variant="body2" color="text.secondary">
                Verificá con notas de prueba cómo se consolidará la calificación y elegí el alcance de la regla.
              </Typography>
            </Grid>

            {/* Resumen de la regla (estilo paraleloSel de NuevoHorarioModal) */}
            {materiaDestinoActual && (
              <Grid size={{ xs: 12 }}>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: '12px',
                    background: alpha(brand, 0.08),
                    border: `1px solid ${alpha(brand, 0.2)}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                  }}
                >
                  <CheckIcon sx={{ color: brand, fontSize: 20, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color: brand }} noWrap>
                      {materiaDestinoActual.nombre_oficial || materiaDestinoActual.materia_nombre}
                    </Typography>
                    <Typography variant="caption" sx={{ color: alpha(brand, 0.78) }}>
                      {resumenCortoRegla}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            )}

            {/* Notas simuladas */}
            {componentesDraft.map((comp, idx) => {
              const mat = comp.origen_gm_id ? materiasMap.get(Number(comp.origen_gm_id)) : undefined;
              const segColor = SEGMENT_COLORS[idx % SEGMENT_COLORS.length];
              return (
                <Grid size={{ xs: 12, sm: 6 }} key={idx}>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label={`${mat?.materia_codigo || `Comp. ${idx + 1}`} (${comp.porcentaje}%)`}
                    helperText={mat?.materia_nombre || 'Nota de prueba (0–100)'}
                    inputProps={{ min: 0, max: 100, step: 1 }}
                    value={comp.notaSimulada}
                    onChange={(e) => {
                      const val = e.target.value;
                      setComponentesDraft((prev) =>
                        prev.map((it, i) => (i === idx ? { ...it, notaSimulada: val } : it))
                      );
                    }}
                    sx={{
                      ...fieldSx,
                      '& .MuiOutlinedInput-root': {
                        ...fieldSx['& .MuiOutlinedInput-root'],
                        borderLeft: `3px solid ${segColor}`,
                      },
                    }}
                  />
                </Grid>
              );
            })}

            {/* Resultado simulado */}
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 2,
                  borderRadius: '14px',
                  background: bgField,
                  border: `1px solid ${borderField}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1.5,
                }}
              >
                <Box sx={{ flex: 1, minWidth: 180 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.4 }}>
                    <CalculateRoundedIcon sx={{ color: brand, fontSize: 18 }} />
                    <Typography variant="body2" fontWeight={700}>
                      Resultado consolidado SIE
                    </Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {formulaTexto}
                  </Typography>
                </Box>
                <Typography variant="h4" fontWeight={900} sx={{ color: brand }}>
                  {notaSimuladaFinal !== null ? `${notaSimuladaFinal} pts` : '—'}
                </Typography>
              </Box>
            </Grid>

            {/* Alcance */}
            <Grid size={{ xs: 12 }}>
              <Box
                sx={{
                  p: 1.75,
                  borderRadius: '14px',
                  background: bgField,
                  border: `1px solid ${borderField}`,
                }}
              >
                <FormControlLabel
                  control={
                    <Switch
                      checked={aplicarANivel}
                      onChange={(e) => setAplicarANivel(e.target.checked)}
                      color="warning"
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" fontWeight={700}>
                        Aplicar también a todos los grados de {nivelNombre || 'este nivel'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Los grados que no tengan todas las materias se omitirán automáticamente.
                      </Typography>
                    </Box>
                  }
                  sx={{ m: 0 }}
                />
              </Box>
            </Grid>
          </Grid>
        )}
      </DialogContent>

      {/* ── FOOTER (Estilo exacto NuevoHorarioModal) ── */}
      <Box
        sx={{
          px: 3,
          pb: 3,
          pt: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderTop: `1px solid ${borderField}`,
        }}
      >
        {activeStep > 0 && (
          <Button
            onClick={() => setActiveStep((s) => s - 1)}
            disabled={guardando}
            startIcon={<ArrowBackIcon />}
            sx={{
              borderRadius: '10px',
              color: 'text.secondary',
              border: `1px solid ${borderField}`,
              px: 2,
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                borderColor: brand,
                color: brand,
                background: alpha(brand, 0.06),
              },
            }}
          >
            Atrás
          </Button>
        )}

        <Box sx={{ flex: 1 }} />

        <Button
          onClick={handleClose}
          disabled={guardando}
          sx={{
            borderRadius: '10px',
            color: 'text.secondary',
            px: 2,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { background: 'rgba(255,255,255,0.05)' },
          }}
        >
          Cancelar
        </Button>

        {activeStep < STEPS.length - 1 ? (
          <Button
            variant="contained"
            disabled={!esDraftValido}
            onClick={() => setActiveStep((s) => s + 1)}
            endIcon={<ArrowForwardIcon />}
            sx={{
              borderRadius: '10px',
              px: 3,
              fontWeight: 700,
              textTransform: 'none',
              background: brand,
              color: isDark ? '#000' : '#fff',
              boxShadow: esDraftValido ? `0 4px 16px ${alpha(brand, 0.4)}` : 'none',
              '&:hover': {
                background: isDark ? '#eab308' : '#01579b',
                boxShadow: `0 6px 20px ${alpha(brand, 0.5)}`,
              },
              '&.Mui-disabled': {
                opacity: 0.3,
                background: brand,
                color: isDark ? '#000' : '#fff',
              },
            }}
          >
            Siguiente
          </Button>
        ) : (
          <Button
            variant="contained"
            disabled={!esDraftValido || guardando}
            onClick={handleGuardar}
            startIcon={guardando ? <CircularProgress size={16} color="inherit" /> : <SaveRoundedIcon />}
            sx={{
              borderRadius: '10px',
              px: 3,
              fontWeight: 700,
              textTransform: 'none',
              background: brand,
              color: isDark ? '#000' : '#fff',
              boxShadow: `0 4px 16px ${alpha(brand, 0.4)}`,
              '&:hover': {
                background: isDark ? '#eab308' : '#01579b',
                boxShadow: `0 6px 20px ${alpha(brand, 0.5)}`,
              },
              '&.Mui-disabled': {
                opacity: 0.3,
                background: brand,
                color: isDark ? '#000' : '#fff',
              },
            }}
          >
            {guardando ? 'Guardando...' : 'Guardar regla'}
          </Button>
        )}
      </Box>
    </Dialog>
  );
};
