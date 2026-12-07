'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Fade,
  FormControl,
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
  ArrowBackRounded as BackIcon,
  AutoAwesomeRounded as AutoAwesomeIcon,
  CheckCircleRounded as CheckCircleRoundedIcon,
  Download as DownloadIcon,
  EditNoteRounded as EditNoteRoundedIcon,
  LockOpenRounded as ReabrirIcon,
  LockRounded as FinalizarIcon,
  MenuBookRounded as MenuBookIcon,
  PictureAsPdf as PdfIcon,
  PrintRounded as PrintIcon,
  RefreshRounded as RefreshIcon,
  SaveRounded as SaveIcon,
  UndoRounded as UndoIcon,
} from '@mui/icons-material';
import { useParams, useRouter } from 'next/navigation';
import { useReactToPrint } from 'react-to-print';
import { toast } from 'react-hot-toast';
import { pdcService } from '@/services/pdcService';
import { PdcDocumento } from '@/components/docente/pdc/PdcDocumento';
import { CuotaIA } from '@/components/docente/pdc/CuotaIA';
import { PdcLoadingOverlay } from '@/components/docente/pdc/PdcLoadingOverlay';
import type {
  PdcAlcanceRegenerar,
  PdcContenido,
  PdcCuota,
  PdcDetalle,
} from '@/types/pdcTypes';

type SaveState = 'idle' | 'saving' | 'saved' | 'error' | 'conflict';

// ─── Animaciones ──────────────────────────────────────────────────────────────
const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-5px); }
`;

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

export default function EditorPdcPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const router = useRouter();
  const params = useParams();
  const id = Number(params?.id);

  const accentColor = isDark ? '#facc15' : '#0288d1';
  const gradBg = isDark
    ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
    : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)';

  const [pdc, setPdc] = useState<PdcDetalle | null>(null);
  const [contenido, setContenido] = useState<PdcContenido | null>(null);
  const [cuota, setCuota] = useState<PdcCuota | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [dirty, setDirty] = useState(false);
  const [editedManually, setEditedManually] = useState(false);

  const [alcance, setAlcance] = useState<PdcAlcanceRegenerar>('TODO');
  const [indiceSemana, setIndiceSemana] = useState(0);
  const [restriccion, setRestriccion] = useState('');
  const [regenerando, setRegenerando] = useState(false);
  const [confirmTodoOpen, setConfirmTodoOpen] = useState(false);

  const versionRef = useRef<number>(1);
  const printRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: pdc ? `PDC-${pdc.numero}-${pdc.materia_nombre}` : 'PDC',
    pageStyle: '@page { size: letter portrait; margin: 10mm; } @media print { body { -webkit-print-color-adjust: exact; } }',
  } as any);

  const cargar = useCallback(async () => {
    if (!id || Number.isNaN(id)) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [doc, q] = await Promise.all([
        pdcService.obtenerPorId(id),
        pdcService.obtenerCuota(),
      ]);
      setPdc(doc);
      setContenido(doc.contenido);
      setCuota(q);
      versionRef.current = doc.version;
      setDirty(false);
      setSaveState('idle');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404) {
        setErrorMsg('No se encontró el PDC solicitado o no tienes permiso para verlo.');
      } else if (status === 403) {
        setErrorMsg('Acceso denegado.');
      } else {
        setErrorMsg(err?.response?.data?.message || 'Error al cargar el PDC.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Advertencia al cerrar pestaña con cambios sin guardar
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty || saveState === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty, saveState]);

  // Guardado manual con un solo PATCH
  const guardarCambios = useCallback(async (): Promise<boolean> => {
    if (!contenido || !id) return false;
    setSaveState('saving');
    try {
      const res = await pdcService.guardarContenido(id, contenido, versionRef.current);
      versionRef.current = res.version;
      setPdc((prev) => (prev ? { ...prev, version: res.version } : prev));
      setDirty(false);
      setSaveState('saved');
      toast.success('Cambios guardados');
      return true;
    } catch (err: any) {
      if (err?.response?.status === 409) {
        setSaveState('conflict');
        toast.error('El PDC cambió en otra pestaña o sesión');
      } else {
        setSaveState('error');
        toast.error(err?.response?.data?.message || 'Error al guardar los cambios');
      }
      return false;
    }
  }, [id, contenido]);

  // Atajo Ctrl+S / Cmd+S para guardar manualmente
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        if (pdc?.estado !== 'FINALIZADO' && dirty && saveState !== 'saving') {
          e.preventDefault();
          guardarCambios();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pdc?.estado, dirty, saveState, guardarCambios]);

  const handleContenidoChange = (next: PdcContenido) => {
    setContenido(next);
    setEditedManually(true);
    setDirty(true);
    setSaveState('idle');
  };

  const ejecutarRegenerar = async () => {
    if (!pdc) return;
    setConfirmTodoOpen(false);
    setRegenerando(true);
    try {
      const updated = await pdcService.regenerar(pdc.id, {
        alcance,
        indice_semana: alcance === 'SEMANA' ? indiceSemana : undefined,
        restriccion: restriccion.trim() || null,
      });
      setPdc(updated);
      setContenido(updated.contenido);
      versionRef.current = updated.version;
      setDirty(false);
      setEditedManually(false);
      setSaveState('saved');
      const q = await pdcService.obtenerCuota();
      setCuota(q);
      toast.success('Sección regenerada con IA');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al regenerar');
    } finally {
      setRegenerando(false);
    }
  };

  const handleRegenerarClick = () => {
    if (alcance === 'TODO' && editedManually) {
      setConfirmTodoOpen(true);
      return;
    }
    ejecutarRegenerar();
  };

  const handleDeshacer = async () => {
    if (!pdc) return;
    try {
      const updated = await pdcService.deshacer(pdc.id);
      setPdc(updated);
      setContenido(updated.contenido);
      versionRef.current = updated.version;
      setDirty(false);
      setSaveState('saved');
      toast.success('Cambios restaurados');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo deshacer');
    }
  };

  const handleToggleEstado = async () => {
    if (!pdc) return;
    if (dirty) {
      const ok = await guardarCambios();
      if (!ok) return;
    }
    const nuevoEstado = pdc.estado === 'FINALIZADO' ? 'BORRADOR' : 'FINALIZADO';
    try {
      const updated = await pdcService.cambiarEstado(pdc.id, nuevoEstado);
      setPdc(updated);
      versionRef.current = updated.version;
      toast.success(
        nuevoEstado === 'FINALIZADO' ? 'PDC marcado como finalizado' : 'PDC reabierto para edición'
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al cambiar estado');
    }
  };

  const handleDescargar = async (formato: 'pdf' | 'docx') => {
    if (!pdc) return;
    if (dirty) {
      const ok = await guardarCambios();
      if (!ok) return;
    }
    try {
      const nombre = `PDC-${pdc.numero}-${pdc.grado_nombre}-${pdc.materia_nombre}`.replace(/\s+/g, '_');
      await pdcService.descargarArchivo(pdc.id, formato, nombre);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Error al exportar ${formato.toUpperCase()}`);
    }
  };

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', py: 4 }}>
        <Container maxWidth="xl">
          <LinearProgress sx={{ borderRadius: 4, height: 6 }} />
        </Container>
      </Box>
    );
  }

  if (errorMsg || !pdc || !contenido) {
    return (
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Alert severity="error" sx={{ mb: 2, borderRadius: '16px' }}>
          {errorMsg || 'No se pudo cargar el PDC'}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<BackIcon />}
          onClick={() => router.push('/dashboard/docente/pdc')}
          sx={{
            borderRadius: '10px',
            textTransform: 'none',
            fontWeight: 700,
            borderColor: alpha(accentColor, 0.4),
            color: accentColor,
          }}
        >
          Volver a Mis PDC
        </Button>
      </Container>
    );
  }

  const readOnly = pdc.estado === 'FINALIZADO';
  const cuotaAgotada = cuota !== null && cuota.restantes <= 0;

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <PdcLoadingOverlay open={regenerando} title="Regenerando sección con IA" />
      <Container maxWidth="xl">
        {/* ══ HEADER PRINCIPAL ══ */}
        <Fade in timeout={450}>
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: { xs: 'flex-start', lg: 'center' },
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              {/* IZQUIERDA: Volver + Título + Estado */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1.2 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<BackIcon />}
                    onClick={() => router.push('/dashboard/docente/pdc')}
                    sx={{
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

                  <Chip
                    icon={
                      readOnly ? (
                        <CheckCircleRoundedIcon sx={{ fontSize: '14px !important', color: '#16a34a !important' }} />
                      ) : (
                        <EditNoteRoundedIcon sx={{ fontSize: '15px !important', color: '#f59e0b !important' }} />
                      )
                    }
                    label={readOnly ? 'Finalizado (solo lectura)' : 'Borrador editable'}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      fontSize: '0.72rem',
                      height: 26,
                      bgcolor: readOnly
                        ? isDark
                          ? 'rgba(22, 163, 74, 0.15)'
                          : 'rgba(22, 163, 74, 0.1)'
                        : isDark
                          ? 'rgba(245, 158, 11, 0.15)'
                          : 'rgba(245, 158, 11, 0.1)',
                      color: readOnly ? '#16a34a' : '#d97706',
                      border: `1px solid ${alpha(readOnly ? '#16a34a' : '#f59e0b', 0.3)}`,
                    }}
                  />

                  {dirty && saveState !== 'saving' && (
                    <Chip
                      size="small"
                      label="Cambios sin guardar"
                      sx={{
                        height: 24,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        bgcolor: alpha('#f59e0b', 0.14),
                        color: '#d97706',
                      }}
                    />
                  )}
                  {saveState === 'saving' && (
                    <Chip
                      size="small"
                      label="Guardando cambios…"
                      sx={{
                        height: 24,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        bgcolor: alpha(accentColor, 0.12),
                        color: accentColor,
                      }}
                    />
                  )}
                  {!dirty && saveState === 'saved' && (
                    <Chip
                      size="small"
                      icon={<CheckCircleRoundedIcon sx={{ fontSize: '14px !important', color: '#16a34a !important' }} />}
                      label="Guardado"
                      sx={{
                        height: 24,
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        bgcolor: alpha('#16a34a', 0.12),
                        color: '#16a34a',
                      }}
                    />
                  )}
                  {saveState === 'error' && (
                    <Chip
                      size="small"
                      label="Error al guardar"
                      color="error"
                      sx={{ height: 24, fontSize: '0.7rem', fontWeight: 700 }}
                    />
                  )}
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <MenuBookIcon
                    sx={{
                      color: accentColor,
                      fontSize: { xs: 30, md: 36 },
                      animation: `${bounce} 2s infinite ease-in-out`,
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.5rem', sm: '1.95rem', md: '2.2rem' },
                      fontWeight: 800,
                      background: gradBg,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    PDC N.º {pdc.numero} · {pdc.materia_nombre}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4, fontWeight: 500 }}>
                  {pdc.grado_nombre} {pdc.nivel_nombre ? `· ${pdc.nivel_nombre}` : ''} · Trimestre {pdc.trimestre} ·{' '}
                  {pdc.fecha_inicio} al {pdc.fecha_fin} ({pdc.semanas} semanas) · v{pdc.version}
                </Typography>
              </Box>

              {/* DERECHA: Cuota + Guardar + Exportar + Imprimir + Estado */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                <CuotaIA cuota={cuota} compact />

                {!readOnly && (
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={saveState === 'saving' ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
                    onClick={guardarCambios}
                    disabled={!dirty || saveState === 'saving'}
                    sx={{
                      textTransform: 'none',
                      borderRadius: '10px',
                      fontWeight: 800,
                      px: 1.8,
                      py: 0.75,
                      background: dirty
                        ? 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)'
                        : undefined,
                      color: dirty ? '#fff' : undefined,
                      boxShadow: dirty ? `0 4px 12px ${alpha('#16a34a', 0.3)}` : 'none',
                      '&:hover': {
                        transform: dirty ? 'translateY(-1px)' : 'none',
                        boxShadow: dirty ? `0 6px 16px ${alpha('#16a34a', 0.4)}` : 'none',
                      },
                    }}
                  >
                    {saveState === 'saving' ? 'Guardando…' : 'Guardar cambios'}
                  </Button>
                )}

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PdfIcon />}
                  onClick={() => handleDescargar('pdf')}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '10px',
                    fontWeight: 700,
                    px: 1.6,
                    py: 0.75,
                    color: '#ef4444',
                    borderColor: alpha('#ef4444', 0.4),
                    '&:hover': {
                      borderColor: '#ef4444',
                      bgcolor: alpha('#ef4444', 0.08),
                    },
                  }}
                >
                  PDF
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={() => handleDescargar('docx')}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '10px',
                    fontWeight: 700,
                    px: 1.6,
                    py: 0.75,
                    color: accentColor,
                    borderColor: alpha(accentColor, 0.4),
                    '&:hover': {
                      borderColor: accentColor,
                      bgcolor: alpha(accentColor, 0.08),
                    },
                  }}
                >
                  Word
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PrintIcon />}
                  onClick={() => handlePrint()}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '10px',
                    fontWeight: 700,
                    px: 1.6,
                    py: 0.75,
                    color: 'text.primary',
                    borderColor: alpha(isDark ? '#fff' : '#000', 0.2),
                    '&:hover': {
                      borderColor: accentColor,
                      bgcolor: alpha(accentColor, 0.06),
                    },
                  }}
                >
                  Imprimir
                </Button>

                <Button
                  size="small"
                  variant="contained"
                  startIcon={readOnly ? <ReabrirIcon /> : <FinalizarIcon />}
                  onClick={handleToggleEstado}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '10px',
                    fontWeight: 800,
                    px: 2,
                    py: 0.8,
                    background: readOnly
                      ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                      : gradBg,
                    color: readOnly ? '#fff' : isDark ? '#000' : '#fff',
                    boxShadow: `0 4px 12px ${alpha(readOnly ? '#f59e0b' : accentColor, 0.28)}`,
                    '&:hover': {
                      transform: 'translateY(-1px)',
                      boxShadow: `0 6px 16px ${alpha(readOnly ? '#f59e0b' : accentColor, 0.38)}`,
                    },
                  }}
                >
                  {readOnly ? 'Reabrir edición' : 'Marcar finalizado'}
                </Button>
              </Box>
            </Box>
          </Box>
        </Fade>

        {/* Banner de conflicto de versión */}
        {saveState === 'conflict' && (
          <Alert
            severity="warning"
            sx={{ mb: 2.5, borderRadius: '16px' }}
            action={
              <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={cargar}>
                Recargar
              </Button>
            }
          >
            Este PDC cambió en otra pestaña o sesión. Recarga para ver la versión más reciente.
          </Alert>
        )}

        {/* ══ BARRA DE REGENERACIÓN CON IA ══ */}
        {!readOnly && (
          <Box
            sx={{
              mb: 3,
              borderRadius: '18px',
              border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
              bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                px: 2.5,
                py: 1.4,
                borderBottom: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
                bgcolor: isDark ? alpha('#fff', 0.02) : alpha('#f8fafc', 0.85),
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '8px',
                  bgcolor: alpha(accentColor, isDark ? 0.2 : 0.12),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: accentColor,
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 18 }} />
              </Box>
              <Typography variant="subtitle2" fontWeight={800}>
                Asistente de Regeneración IA
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                — Ajusta una semana, los criterios o el documento completo sin perder tu estructura
              </Typography>
            </Box>

            {regenerando && (
              <LinearProgress
                sx={{
                  height: 3,
                  '& .MuiLinearProgress-bar': { background: gradBg },
                }}
              />
            )}

            <Box
              sx={{
                p: 2,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <FormControl size="small" sx={{ minWidth: 170, ...inputSx(accentColor) }}>
                <InputLabel>Alcance</InputLabel>
                <Select
                  value={alcance}
                  label="Alcance"
                  onChange={(e) => setAlcance(e.target.value as PdcAlcanceRegenerar)}
                  disabled={regenerando}
                >
                  <MenuItem value="TODO">Todo el PDC</MenuItem>
                  <MenuItem value="CRITERIOS">Solo criterios</MenuItem>
                  <MenuItem value="SEMANA">Solo una semana</MenuItem>
                </Select>
              </FormControl>

              {alcance === 'SEMANA' && (
                <FormControl size="small" sx={{ minWidth: 150, ...inputSx(accentColor) }}>
                  <InputLabel>Semana</InputLabel>
                  <Select
                    value={indiceSemana}
                    label="Semana"
                    onChange={(e) => setIndiceSemana(Number(e.target.value))}
                    disabled={regenerando}
                  >
                    {contenido.bloques.map((_, i) => (
                      <MenuItem key={i} value={i}>
                        Semana {i + 1}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              <TextField
                size="small"
                placeholder="Restricción opcional (ej. actividades al aire libre sin proyector)"
                value={restriccion}
                onChange={(e) => setRestriccion(e.target.value.slice(0, 300))}
                sx={{ flex: 1, minWidth: 220, ...inputSx(accentColor) }}
                disabled={regenerando}
              />

              <Button
                variant="contained"
                startIcon={regenerando ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />}
                onClick={handleRegenerarClick}
                disabled={regenerando || cuotaAgotada}
                sx={{
                  textTransform: 'none',
                  borderRadius: '12px',
                  fontWeight: 800,
                  px: 2.2,
                  py: 0.9,
                  background: gradBg,
                  color: isDark ? '#000' : '#fff',
                  boxShadow: `0 4px 12px ${alpha(accentColor, 0.25)}`,
                  '&:hover': {
                    boxShadow: `0 6px 16px ${alpha(accentColor, 0.35)}`,
                  },
                }}
              >
                {regenerando ? 'Regenerando…' : 'Regenerar'}
              </Button>

              <Button
                variant="outlined"
                startIcon={<UndoIcon />}
                onClick={handleDeshacer}
                disabled={!pdc.puede_deshacer || regenerando}
                sx={{
                  textTransform: 'none',
                  borderRadius: '12px',
                  fontWeight: 700,
                  px: 2,
                  py: 0.85,
                  borderColor: alpha(accentColor, 0.35),
                  color: accentColor,
                  '&:hover': {
                    borderColor: accentColor,
                    bgcolor: alpha(accentColor, 0.08),
                  },
                }}
              >
                Deshacer
              </Button>
            </Box>
          </Box>
        )}

        {/* ══ DOCUMENTO EDITABLE ══ */}
        <Box ref={printRef}>
          <PdcDocumento
            pdc={pdc}
            contenido={contenido}
            onChange={handleContenidoChange}
            readOnly={readOnly}
          />
        </Box>

        {/* ══ CONFIRMACIÓN DE REGENERAR TODO ══ */}
        <Dialog
          open={confirmTodoOpen}
          onClose={() => setConfirmTodoOpen(false)}
          PaperProps={{ sx: { borderRadius: '18px', p: 0.5 } }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>¿Regenerar todo el PDC?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Realizaste ediciones manuales. Al regenerar todo se reemplazará el contenido actual (podrás usar el botón <strong>Deshacer</strong> para volver atrás).
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setConfirmTodoOpen(false)}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
            >
              Cancelar
            </Button>
            <Button
              variant="contained"
              onClick={ejecutarRegenerar}
              sx={{
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 800,
                background: gradBg,
                color: isDark ? '#000' : '#fff',
              }}
            >
              Sí, regenerar todo
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
