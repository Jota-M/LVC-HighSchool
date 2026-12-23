'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  Fade,
  FormControl,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  Add as AddIcon,
  ArrowBackRounded as BackIcon,
  AutoAwesomeRounded as AutoAwesomeIcon,
  CalendarTodayRounded as CalendarIcon,
  DeleteOutline as DeleteIcon,
  MenuBookRounded as MenuBookIcon,
  SchoolRounded as SchoolIcon,
  TuneRounded as TuneIcon,
  VisibilityRounded as VisibilityIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { pdcService } from '@/services/pdcService';
import { CuotaIA } from '@/components/docente/pdc/CuotaIA';
import { PdcLoadingOverlay } from '@/components/docente/pdc/PdcLoadingOverlay';
import { sortCursos } from '@/utils/cursoUtils';
import type { PdcCuota, PdcEstudianteAdaptacion, PdcOpcionDocente } from '@/types/pdcTypes';

// ─── Animaciones ──────────────────────────────────────────────────────────────
const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
`;

// ─── Estilos reutilizables (Mismo estándar que Notas / Calificaciones) ────────
const cardSx = (isDark: boolean) => ({
  borderRadius: '18px',
  border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
  bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
  overflow: 'hidden',
});

const inputSx = (accentColor: string) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: accentColor,
      borderWidth: '1.5px',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: alpha(accentColor, 0.45),
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: accentColor,
    fontWeight: 600,
  },
});

const SectionHeader: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  accent: string;
  isDark: boolean;
  rightSlot?: React.ReactNode;
}> = ({ icon, title, subtitle, accent, isDark, rightSlot }) => (
  <Box
    sx={{
      px: 2.5,
      py: 1.8,
      borderBottom: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
      bgcolor: isDark ? alpha('#fff', 0.02) : alpha('#f8fafc', 0.85),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 1.5,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '10px',
          flexShrink: 0,
          bgcolor: alpha(accent, isDark ? 0.2 : 0.12),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: accent,
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="subtitle1" fontWeight={800} lineHeight={1.2}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </Box>
    </Box>
    {rightSlot}
  </Box>
);

export default function NuevoPdcPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const router = useRouter();

  const accentColor = isDark ? '#facc15' : '#0288d1';
  const gradBg = isDark
    ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
    : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)';

  const [opciones, setOpciones] = useState<PdcOpcionDocente[]>([]);
  const [cuota, setCuota] = useState<PdcCuota | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [generando, setGenerando] = useState(false);

  const [selectedKey, setSelectedKey] = useState('');
  const [numero, setNumero] = useState(1);
  const [trimestre, setTrimestre] = useState(1);
  const [fechaInicio, setFechaInicio] = useState(() => new Date().toISOString().slice(0, 10));
  const [fechaFin, setFechaFin] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 28);
    return d.toISOString().slice(0, 10);
  });
  const [semanas, setSemanas] = useState(4);
  const [contenidos, setContenidos] = useState('');
  const [promptAdicional, setPromptAdicional] = useState('');
  const [adaptacionesGenerales, setAdaptacionesGenerales] = useState(true);
  const [adaptacionesSignificativas, setAdaptacionesSignificativas] = useState(false);
  const [estudiantesAdaptaciones, setEstudiantesAdaptaciones] = useState<PdcEstudianteAdaptacion[]>([
    { estudiante: 'Estudiante 1', dificultad: '', nivel: 'Nivel 1 Básico' },
  ]);

  useEffect(() => {
    Promise.all([pdcService.obtenerOpciones(), pdcService.obtenerCuota()])
      .then(([ops, q]) => {
        const sorted = sortCursos(ops);
        setOpciones(sorted);
        setCuota(q);
        if (sorted.length > 0) {
          setSelectedKey(`${sorted[0].grado_materia_id}:${sorted[0].periodo_academico_id}`);
        }
      })
      .catch(() => toast.error('No se pudieron cargar tus asignaciones'))
      .finally(() => setLoadingInit(false));
  }, []);

  const selectedOpcion = useMemo(
    () => opciones.find((o) => `${o.grado_materia_id}:${o.periodo_academico_id}` === selectedKey),
    [opciones, selectedKey]
  );

  useEffect(() => {
    if (!selectedOpcion) return;
    pdcService
      .siguienteNumero({
        periodo_academico_id: selectedOpcion.periodo_academico_id,
        grado_materia_id: selectedOpcion.grado_materia_id,
        trimestre,
      })
      .then((n) => setNumero(n))
      .catch(() => {});
  }, [selectedKey, trimestre, selectedOpcion]);

  const cuotaAgotada = cuota !== null && cuota.restantes <= 0;
  const fechasInvalidas = fechaFin < fechaInicio;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOpcion) {
      toast.error('Selecciona un curso y materia');
      return;
    }
    if (fechasInvalidas) {
      toast.error('La fecha de fin no puede ser menor a la de inicio');
      return;
    }
    if (contenidos.trim().length < 3) {
      toast.error('Ingresa los contenidos a desarrollar');
      return;
    }

    setGenerando(true);
    try {
      const estudiantesValidos = adaptacionesSignificativas
        ? estudiantesAdaptaciones
            .map((item) => ({
              estudiante: item.estudiante.trim() || 'Estudiante',
              dificultad: item.dificultad.trim(),
              nivel: item.nivel?.trim() || 'Nivel 1 Básico',
            }))
            .filter((item) => item.dificultad.length >= 2)
        : [];

      const pdc = await pdcService.crear({
        numero,
        trimestre,
        periodo_academico_id: selectedOpcion.periodo_academico_id,
        grado_materia_id: selectedOpcion.grado_materia_id,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        semanas,
        contenidos: contenidos.trim(),
        prompt_adicional: promptAdicional.trim() || null,
        adaptaciones_generales: adaptacionesGenerales,
        adaptaciones_significativas: adaptacionesSignificativas,
        ...(estudiantesValidos.length > 0 ? { estudiantes_adaptaciones: estudiantesValidos } : {}),
      });
      toast.success('PDC generado correctamente');
      router.push(`/dashboard/docente/pdc/${pdc.id}`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al generar el PDC');
    } finally {
      setGenerando(false);
    }
  };

  const momentosChips = ['Práctica', 'Teoría', 'Valoración', 'Producción'];

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <PdcLoadingOverlay open={generando} title="Generando PDC con IA" />
      <Container maxWidth="xl">
        {/* ══ HEADER ══ */}
        <Fade in timeout={450}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', md: 'center' },
              flexDirection: { xs: 'column', md: 'row' },
              gap: 2,
              mb: 3.5,
            }}
          >
            <Box>
              <Button
                variant="outlined"
                size="small"
                startIcon={<BackIcon />}
                onClick={() => router.push('/dashboard/docente/pdc')}
                sx={{
                  mb: 1.5,
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 700,
                  borderColor: alpha(accentColor, 0.35),
                  color: accentColor,
                  '&:hover': {
                    borderColor: accentColor,
                    bgcolor: alpha(accentColor, 0.08),
                  },
                }}
              >
                Volver a Mis PDC
              </Button>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <AutoAwesomeIcon
                  sx={{
                    color: accentColor,
                    fontSize: { xs: 30, md: 36 },
                    animation: `${bounce} 2s infinite ease-in-out`,
                  }}
                />
                <Typography
                  variant="h1"
                  sx={{
                    fontSize: { xs: '1.65rem', sm: '2.1rem', md: '2.35rem' },
                    fontWeight: 800,
                    background: gradBg,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  Generar Nuevo PDC
                </Typography>
              </Box>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 0.4, fontWeight: 500 }}>
                Configura los parámetros curriculares y la IA redactará las orientaciones metodológicas y criterios.
              </Typography>
            </Box>

            <CuotaIA cuota={cuota} />
          </Box>
        </Fade>

        {loadingInit && (
          <Box sx={{ width: '100%', mb: 3 }}>
            <LinearProgress sx={{ borderRadius: 4, height: 6 }} />
          </Box>
        )}

        {cuotaAgotada && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: '16px' }}>
            Has agotado tus {cuota?.limite} generaciones mensuales. Tu cuota se reinicia el {cuota?.reinicia_el}.
          </Alert>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '480px 1fr' },
            gap: 3,
            alignItems: 'start',
          }}
        >
          {/* ══ COLUMNA IZQUIERDA: FORMULARIO ESTRUCTURADO ══ */}
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
          >
            {/* Card 1: Datos Curriculares */}
            <Box sx={cardSx(isDark)}>
              <SectionHeader
                icon={<SchoolIcon fontSize="small" />}
                title="Datos Curriculares"
                subtitle="Curso, materia, trimestre y vigencia"
                accent={accentColor}
                isDark={isDark}
              />
              <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <FormControl fullWidth size="small" required sx={inputSx(accentColor)}>
                  <InputLabel>Curso y Materia</InputLabel>
                  <Select
                    value={selectedKey}
                    label="Curso y Materia"
                    onChange={(e) => setSelectedKey(e.target.value)}
                    disabled={loadingInit || generando}
                  >
                    {opciones.map((o) => (
                      <MenuItem
                        key={`${o.grado_materia_id}:${o.periodo_academico_id}`}
                        value={`${o.grado_materia_id}:${o.periodo_academico_id}`}
                      >
                        {o.grado_nombre} — {o.materia_nombre} ({o.periodo_nombre})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 1.5 }}>
                  <TextField
                    label="PDC N.º"
                    type="number"
                    size="small"
                    required
                    sx={inputSx(accentColor)}
                    slotProps={{ htmlInput: { min: 1, max: 999 } }}
                    value={numero}
                    onChange={(e) => setNumero(Number(e.target.value))}
                    disabled={generando}
                  />
                  <FormControl size="small" sx={inputSx(accentColor)}>
                    <InputLabel>Trimestre</InputLabel>
                    <Select
                      value={trimestre}
                      label="Trimestre"
                      onChange={(e) => setTrimestre(Number(e.target.value))}
                      disabled={generando}
                    >
                      <MenuItem value={1}>1.º Trim.</MenuItem>
                      <MenuItem value={2}>2.º Trim.</MenuItem>
                      <MenuItem value={3}>3.º Trim.</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    label="Semanas"
                    type="number"
                    size="small"
                    required
                    sx={inputSx(accentColor)}
                    slotProps={{ htmlInput: { min: 1, max: 8 } }}
                    value={semanas}
                    onChange={(e) => setSemanas(Math.min(8, Math.max(1, Number(e.target.value) || 4)))}
                    disabled={generando}
                  />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
                  <TextField
                    label="Fecha inicio"
                    type="date"
                    size="small"
                    required
                    sx={inputSx(accentColor)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    disabled={generando}
                  />
                  <TextField
                    label="Fecha fin"
                    type="date"
                    size="small"
                    required
                    sx={inputSx(accentColor)}
                    error={fechasInvalidas}
                    helperText={fechasInvalidas ? 'Debe ser mayor o igual a inicio' : ''}
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    disabled={generando}
                  />
                </Box>
              </Box>
            </Box>

            {/* Card 2: Contenidos e IA */}
            <Box sx={cardSx(isDark)}>
              <SectionHeader
                icon={<MenuBookIcon fontSize="small" />}
                title="Contenidos e Indicaciones"
                subtitle="Temas que la IA distribuirá por semanas"
                accent={accentColor}
                isDark={isDark}
              />
              <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Contenidos a desarrollar *"
                  multiline
                  minRows={4}
                  maxRows={8}
                  required
                  sx={inputSx(accentColor)}
                  placeholder="Escribe los temas (uno por línea o separados por coma). La IA los organizará por semanas."
                  value={contenidos}
                  onChange={(e) => setContenidos(e.target.value.slice(0, 2000))}
                  helperText={`${contenidos.length}/2000 caracteres`}
                  disabled={generando}
                />

                <TextField
                  label="Indicaciones adicionales (opcional)"
                  multiline
                  minRows={2}
                  maxRows={4}
                  sx={inputSx(accentColor)}
                  placeholder="Ej: Enfocarse en actividades experimentales sin proyector."
                  value={promptAdicional}
                  onChange={(e) => setPromptAdicional(e.target.value.slice(0, 500))}
                  helperText={`${promptAdicional.length}/500 caracteres`}
                  disabled={generando}
                />
              </Box>
            </Box>

            {/* Card 3: Adaptaciones Curriculares */}
            <Box sx={cardSx(isDark)}>
              <SectionHeader
                icon={<TuneIcon fontSize="small" />}
                title="Adaptaciones Curriculares"
                subtitle="Opciones de inclusión educativa"
                accent={accentColor}
                isDark={isDark}
              />
              <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                <Box
                  onClick={() => !generando && setAdaptacionesGenerales((v) => !v)}
                  sx={{
                    p: 1.4,
                    borderRadius: '12px',
                    cursor: generando ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.2,
                    border: `1px solid ${
                      adaptacionesGenerales ? alpha(accentColor, 0.45) : alpha(isDark ? '#fff' : '#000', 0.08)
                    }`,
                    bgcolor: adaptacionesGenerales ? alpha(accentColor, 0.08) : 'transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Checkbox
                    checked={adaptacionesGenerales}
                    disabled={generando}
                    sx={{
                      p: 0.4,
                      color: alpha(accentColor, 0.6),
                      '&.Mui-checked': { color: accentColor },
                    }}
                  />
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      Adaptaciones generales
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Estrategias metodológicas flexibles para todo el grupo
                    </Typography>
                  </Box>
                </Box>

                <Box
                  onClick={() => !generando && setAdaptacionesSignificativas((v) => !v)}
                  sx={{
                    p: 1.4,
                    borderRadius: '12px',
                    cursor: generando ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.2,
                    border: `1px solid ${
                      adaptacionesSignificativas ? alpha(accentColor, 0.45) : alpha(isDark ? '#fff' : '#000', 0.08)
                    }`,
                    bgcolor: adaptacionesSignificativas ? alpha(accentColor, 0.08) : 'transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Checkbox
                    checked={adaptacionesSignificativas}
                    disabled={generando}
                    sx={{
                      p: 0.4,
                      color: alpha(accentColor, 0.6),
                      '&.Mui-checked': { color: accentColor },
                    }}
                  />
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      Adaptaciones significativas
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Ajustes específicos por necesidades educativas individuales (TEA, TDAH, etc.)
                    </Typography>
                  </Box>
                </Box>

                <Collapse in={adaptacionesSignificativas}>
                  <Box
                    sx={{
                      mt: 0.5,
                      p: 1.6,
                      borderRadius: '12px',
                      bgcolor: isDark ? alpha('#fff', 0.02) : alpha('#f8fafc', 0.9),
                      border: `1px dashed ${alpha(accentColor, 0.35)}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                      <Typography variant="caption" fontWeight={800} sx={{ color: accentColor }}>
                        Especificar estudiantes y dificultades
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                        disabled={generando || estudiantesAdaptaciones.length >= 15}
                        onClick={() =>
                          setEstudiantesAdaptaciones((prev) => [
                            ...prev,
                            {
                              estudiante: `Estudiante ${prev.length + 1}`,
                              dificultad: '',
                              nivel: 'Nivel 1 Básico',
                            },
                          ])
                        }
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          borderRadius: '8px',
                          color: accentColor,
                        }}
                      >
                        Añadir estudiante
                      </Button>
                    </Box>

                    {estudiantesAdaptaciones.map((est, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          p: 1.2,
                          borderRadius: '10px',
                          bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                        }}
                      >
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <TextField
                            label="Estudiante"
                            size="small"
                            value={est.estudiante}
                            onChange={(e) =>
                              setEstudiantesAdaptaciones((prev) =>
                                prev.map((row, i) => (i === idx ? { ...row, estudiante: e.target.value } : row))
                              )
                            }
                            disabled={generando}
                            sx={{ flex: 1, ...inputSx(accentColor) }}
                          />
                          <FormControl size="small" sx={{ minWidth: 145, ...inputSx(accentColor) }}>
                            <InputLabel>Nivel</InputLabel>
                            <Select
                              value={est.nivel || 'Nivel 1 Básico'}
                              label="Nivel"
                              onChange={(e) =>
                                setEstudiantesAdaptaciones((prev) =>
                                  prev.map((row, i) => (i === idx ? { ...row, nivel: e.target.value } : row))
                                )
                              }
                              disabled={generando}
                            >
                              <MenuItem value="Nivel 1 Básico">Nivel 1 Básico</MenuItem>
                              <MenuItem value="Nivel 2 Intermedio">Nivel 2 Intermedio</MenuItem>
                              <MenuItem value="Nivel 3 Avanzado">Nivel 3 Avanzado</MenuItem>
                            </Select>
                          </FormControl>
                          {estudiantesAdaptaciones.length > 1 && (
                            <IconButton
                              size="small"
                              color="error"
                              disabled={generando}
                              onClick={() =>
                                setEstudiantesAdaptaciones((prev) => prev.filter((_, i) => i !== idx))
                              }
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>

                        <TextField
                          label="Dificultad o diagnóstico"
                          size="small"
                          placeholder="Ej: TEA (Trastorno del espectro autista) o Coeficiente intelectual inferior al término medio"
                          value={est.dificultad}
                          onChange={(e) =>
                            setEstudiantesAdaptaciones((prev) =>
                              prev.map((row, i) => (i === idx ? { ...row, dificultad: e.target.value.slice(0, 300) } : row))
                            )
                          }
                          disabled={generando}
                          sx={inputSx(accentColor)}
                        />
                      </Box>
                    ))}
                  </Box>
                </Collapse>
              </Box>
            </Box>

            {/* Botón de Generación */}
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={generando || cuotaAgotada || !selectedOpcion || fechasInvalidas}
              startIcon={generando ? <CircularProgress size={18} color="inherit" /> : <AutoAwesomeIcon />}
              sx={{
                borderRadius: '14px',
                textTransform: 'none',
                fontWeight: 800,
                fontSize: '0.98rem',
                py: 1.5,
                background: gradBg,
                color: isDark ? '#000' : '#fff',
                boxShadow: `0 8px 20px ${alpha(accentColor, 0.3)}`,
                transition: 'all 0.2s ease',
                '&:hover': {
                  boxShadow: `0 10px 24px ${alpha(accentColor, 0.42)}`,
                  transform: 'translateY(-1px)',
                },
                '&.Mui-disabled': {
                  background: isDark ? alpha('#fff', 0.08) : alpha('#000', 0.1),
                  color: isDark ? alpha('#fff', 0.35) : alpha('#000', 0.35),
                  boxShadow: 'none',
                },
              }}
            >
              {generando ? 'Generando PDC con IA… puede tardar hasta 1 min' : 'Generar PDC con IA'}
            </Button>
          </Box>

          {/* ══ COLUMNA DERECHA: VISTA PREVIA DE ESTRUCTURA ══ */}
          <Box sx={cardSx(isDark)}>
            <SectionHeader
              icon={<VisibilityIcon fontSize="small" />}
              title="Vista previa del documento"
              subtitle="Al generar, podrás editar cada celda y exportar a PDF o Word"
              accent={accentColor}
              isDark={isDark}
              rightSlot={
                <Chip
                  icon={<CalendarIcon sx={{ fontSize: '14px !important' }} />}
                  label={`Trimestre ${trimestre} · ${semanas} sem.`}
                  size="small"
                  sx={{
                    fontWeight: 800,
                    fontSize: '0.72rem',
                    bgcolor: alpha(accentColor, 0.14),
                    color: accentColor,
                    border: `1px solid ${alpha(accentColor, 0.25)}`,
                    '& .MuiChip-icon': { color: accentColor },
                  }}
                />
              }
            />

            {generando && (
              <LinearProgress
                sx={{
                  height: 4,
                  '& .MuiLinearProgress-bar': { background: gradBg },
                }}
              />
            )}

            <Box sx={{ p: 2.5 }}>
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: '14px',
                  border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.1)}`,
                  bgcolor: isDark ? alpha('#fff', 0.02) : '#fafafa',
                }}
              >
                <Box
                  component="img"
                  src="/images/pdc-header.png"
                  alt="Encabezado oficial PDC"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    mb: 2,
                    borderRadius: '8px',
                    bgcolor: '#fff',
                    border: `1px solid ${alpha('#000', 0.06)}`,
                  }}
                />

                {/* Datos Referenciales */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 1,
                    mb: 2.5,
                    p: 1.8,
                    borderRadius: '12px',
                    bgcolor: isDark ? alpha('#fff', 0.03) : '#fff',
                    border: `1px solid ${alpha(accentColor, 0.2)}`,
                  }}
                >
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Distrito:</strong> POTOSI
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Unidad Educativa:</strong> LA VOZ DE CRISTO
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Nivel / Gestión:</strong> {(selectedOpcion?.nivel_nombre || 'SECUNDARIA').toUpperCase()} -{' '}
                    {selectedOpcion?.periodo_nombre?.match(/\d{4}/)?.[0] || selectedOpcion?.periodo_nombre || '—'}
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Año de Escolaridad:</strong> {(selectedOpcion?.grado_nombre || '—').toUpperCase()}
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Área / Campo:</strong> {(selectedOpcion?.materia_nombre || '—').toUpperCase()}
                  </Typography>
                  <Typography variant="caption" sx={{ fontSize: '0.76rem' }}>
                    <strong>Vigencia:</strong> Del {fechaInicio} al {fechaFin} (PDC N.º {numero})
                  </Typography>
                </Box>

                {/* Bloques semanales */}
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                  {Array.from({ length: semanas }, (_, i) => (
                    <Box
                      key={i}
                      sx={{
                        p: 1.6,
                        borderRadius: '12px',
                        bgcolor: isDark ? alpha('#fff', 0.03) : '#fff',
                        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
                        display: 'flex',
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        justifyContent: 'space-between',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 1,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            background: gradBg,
                            color: isDark ? '#000' : '#fff',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </Box>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: '0.84rem' }}>
                            Semana {i + 1}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Subtemas · Recursos · Periodos
                          </Typography>
                        </Box>
                      </Box>

                      <Box sx={{ display: 'flex', gap: 0.6, flexWrap: 'wrap' }}>
                        {momentosChips.map((m) => (
                          <Chip
                            key={m}
                            label={m}
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.66rem',
                              fontWeight: 700,
                              bgcolor: alpha(accentColor, 0.1),
                              color: accentColor,
                            }}
                          />
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
