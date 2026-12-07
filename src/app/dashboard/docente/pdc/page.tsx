'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Fade,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { keyframes } from '@mui/system';
import {
  Add as AddIcon,
  AutoAwesomeRounded as AutoAwesomeIcon,
  CalendarToday as CalendarIcon,
  CheckCircleRounded as CheckCircleRoundedIcon,
  ChevronRight as ChevronRightIcon,
  ContentCopy as DuplicateIcon,
  DeleteOutline as DeleteIcon,
  DescriptionRounded as DescriptionRoundedIcon,
  Download as DownloadIcon,
  EditNoteRounded as EditNoteRoundedIcon,
  HistoryRounded as HistoryRoundedIcon,
  MenuBookRounded as MenuBookRoundedIcon,
  PictureAsPdf as PdfIcon,
  Refresh as RefreshIcon,
  School as SchoolIcon,
  Search as SearchIcon,
  TableRows as TableRowsIcon,
  ViewModule as ViewModuleIcon,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import { pdcService } from '@/services/pdcService';
import { CuotaIA } from '@/components/docente/pdc/CuotaIA';
import { sortCursos } from '@/utils/cursoUtils';
import type { PdcCuota, PdcOpcionDocente, PdcResumen } from '@/types/pdcTypes';

// ─── Animaciones ──────────────────────────────────────────────────────────────
const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-6px); }
`;

// ─── Card de PDC (Mismo estilo visual que CalificacionCard) ───────────────────
interface PdcCardProps {
  pdc: PdcResumen;
  accentColor: string;
  isDark: boolean;
  onOpen: (pdc: PdcResumen) => void;
  onDescargar: (pdc: PdcResumen, formato: 'pdf' | 'docx', e: React.MouseEvent) => void;
  onDuplicar: (pdc: PdcResumen, e: React.MouseEvent) => void;
  onEliminar: (pdc: PdcResumen, e: React.MouseEvent) => void;
}

const PdcCard: React.FC<PdcCardProps> = ({
  pdc,
  accentColor,
  isDark,
  onOpen,
  onDescargar,
  onDuplicar,
  onEliminar,
}) => {
  const finalizado = pdc.estado === 'FINALIZADO';

  return (
    <Fade in timeout={300}>
      <Card
        sx={{
          height: '100%',
          borderRadius: '18px',
          border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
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
            boxShadow: `0 10px 22px ${alpha(accentColor, 0.18)}`,
            borderColor: accentColor,
            '& .btn-gestionar': {
              backgroundColor: alpha(accentColor, 0.15),
              borderColor: accentColor,
              transform: 'translateX(2px)',
            },
          },
        }}
        onClick={() => onOpen(pdc)}
      >
        {/* Badge de Número de PDC arriba a la izquierda */}
        <Chip
          label={`PDC N.º ${pdc.numero}`}
          size="small"
          sx={{
            position: 'absolute',
            top: 10,
            left: 10,
            zIndex: 1,
            fontWeight: 700,
            fontSize: '0.68rem',
            height: 22,
            backgroundColor: isDark ? 'rgba(250, 204, 21, 0.15)' : 'rgba(2, 136, 209, 0.12)',
            color: accentColor,
            border: `1px solid ${alpha(accentColor, 0.25)}`,
          }}
        />

        {/* Chip de Estado arriba a la derecha */}
        <Box sx={{ position: 'absolute', top: 10, right: 10, zIndex: 1, display: 'flex', gap: 0.6 }}>
          <Tooltip title={finalizado ? 'PDC finalizado y listo para exportar' : 'Borrador en edición'}>
            <Chip
              icon={
                finalizado ? (
                  <CheckCircleRoundedIcon sx={{ fontSize: '13px !important', color: '#16a34a !important' }} />
                ) : (
                  <EditNoteRoundedIcon sx={{ fontSize: '14px !important', color: '#f59e0b !important' }} />
                )
              }
              label={finalizado ? 'Finalizado' : 'Borrador'}
              size="small"
              sx={{
                fontWeight: 700,
                fontSize: '0.65rem',
                height: 22,
                backgroundColor: finalizado
                  ? isDark
                    ? 'rgba(22, 163, 74, 0.15)'
                    : 'rgba(22, 163, 74, 0.1)'
                  : isDark
                    ? 'rgba(245, 158, 11, 0.15)'
                    : 'rgba(245, 158, 11, 0.1)',
                color: finalizado ? '#16a34a' : '#d97706',
                border: `1px solid ${alpha(finalizado ? '#16a34a' : '#f59e0b', 0.28)}`,
              }}
            />
          </Tooltip>
        </Box>

        <CardContent sx={{ p: 2.2, pt: 4.5, textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Avatar mediano centrado con badge de nivel */}
          <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'center' }}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                pdc.nivel_nombre ? (
                  <Tooltip title={`Nivel: ${pdc.nivel_nombre}`}>
                    <Chip
                      icon={<SchoolIcon sx={{ fontSize: 11 }} />}
                      label={pdc.nivel_nombre}
                      size="small"
                      sx={{
                        height: 20,
                        fontWeight: 700,
                        fontSize: '0.6rem',
                        bgcolor: accentColor,
                        color: isDark ? '#000' : '#fff',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                        '& .MuiChip-icon': { ml: 0.4, color: isDark ? '#000' : '#fff' },
                      }}
                    />
                  </Tooltip>
                ) : null
              }
            >
              <Avatar
                sx={{
                  width: 72,
                  height: 72,
                  margin: '0 auto',
                  bgcolor: accentColor,
                  color: isDark ? '#000' : '#fff',
                  border: `3px solid ${alpha(accentColor, 0.2)}`,
                  boxShadow: `0 6px 14px ${alpha(accentColor, 0.25)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MenuBookRoundedIcon sx={{ fontSize: 36 }} />
              </Avatar>
            </Badge>
          </Box>

          {/* Nombre de la Materia y Grado */}
          <Typography variant="subtitle1" fontWeight={800} gutterBottom sx={{ fontSize: '1.02rem', lineHeight: 1.25, mb: 0.3 }}>
            {pdc.materia_nombre}
          </Typography>
          <Typography variant="caption" color="text.secondary" gutterBottom fontWeight={600} sx={{ fontSize: '0.78rem' }}>
            {pdc.grado_nombre}
          </Typography>

          {/* Chip de Trimestre y Semanas */}
          <Box sx={{ my: 0.8 }}>
            <Chip
              label={`Trimestre ${pdc.trimestre} · ${pdc.semanas} ${pdc.semanas === 1 ? 'semana' : 'semanas'}`}
              size="small"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 700,
                fontSize: '0.68rem',
                height: 22,
                backgroundColor: isDark ? 'rgba(250, 204, 21, 0.1)' : 'rgba(2, 136, 209, 0.1)',
                color: accentColor,
              }}
            />
          </Box>

          {/* Vista previa de contenidos */}
          {pdc.contenidos_input && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                fontSize: '0.73rem',
                lineHeight: 1.4,
                px: 0.5,
                my: 0.4,
              }}
            >
              {pdc.contenidos_input}
            </Typography>
          )}

          {/* Botón de acción directo */}
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 1 }}>
            <Button
              className="btn-gestionar"
              size="small"
              variant="outlined"
              endIcon={<ChevronRightIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 700,
                fontSize: '0.74rem',
                px: 1.8,
                py: 0.4,
                borderColor: alpha(accentColor, 0.35),
                color: accentColor,
                transition: 'all 0.2s ease',
              }}
            >
              {finalizado ? 'Ver / Exportar PDC' : 'Editar Borrador'}
            </Button>
          </Box>

          {/* Información adicional y acciones rápidas */}
          <Box
            sx={{
              mt: 'auto',
              pt: 1.5,
              borderTop: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.8,
              textAlign: 'left',
            }}
          >
            {/* Fechas */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                Vigencia:
              </Typography>
              <Typography variant="caption" fontWeight={700} sx={{ ml: 'auto', fontSize: '0.72rem' }}>
                {pdc.fecha_inicio} al {pdc.fecha_fin}
              </Typography>
            </Box>

            {/* Versión */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
              <HistoryRoundedIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
              <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ fontSize: '0.72rem' }}>
                Versión:
              </Typography>
              <Typography variant="caption" fontWeight={700} sx={{ ml: 'auto', fontSize: '0.72rem' }}>
                v{pdc.version}
              </Typography>
            </Box>

            {/* Barra de acciones rápidas */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mt: 0.4,
                pt: 0.8,
                borderTop: `1px dashed ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
              }}
            >
              <Typography variant="caption" color="text.disabled" fontWeight={700} sx={{ fontSize: '0.66rem' }}>
                Acciones rápidas
              </Typography>
              <Box sx={{ display: 'flex', gap: 0.3 }}>
                <Tooltip title="Descargar PDF">
                  <IconButton
                    size="small"
                    onClick={(e) => onDescargar(pdc, 'pdf', e)}
                    sx={{ '&:hover': { color: '#ef4444', bgcolor: alpha('#ef4444', 0.1) } }}
                  >
                    <PdfIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Descargar Word (.docx)">
                  <IconButton
                    size="small"
                    onClick={(e) => onDescargar(pdc, 'docx', e)}
                    sx={{ '&:hover': { color: accentColor, bgcolor: alpha(accentColor, 0.1) } }}
                  >
                    <DownloadIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Duplicar PDC">
                  <IconButton
                    size="small"
                    onClick={(e) => onDuplicar(pdc, e)}
                    sx={{ '&:hover': { color: accentColor, bgcolor: alpha(accentColor, 0.1) } }}
                  >
                    <DuplicateIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar PDC">
                  <IconButton
                    size="small"
                    onClick={(e) => onEliminar(pdc, e)}
                    sx={{ color: 'text.secondary', '&:hover': { color: '#ef4444', bgcolor: alpha('#ef4444', 0.1) } }}
                  >
                    <DeleteIcon sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Fade>
  );
};

// ─── Fila de PDC (Vista Lista/Tabla, mismo estilo que CalificacionRow) ─────────
interface PdcRowProps {
  pdc: PdcResumen;
  accentColor: string;
  isDark: boolean;
  onOpen: (pdc: PdcResumen) => void;
  onDescargar: (pdc: PdcResumen, formato: 'pdf' | 'docx', e: React.MouseEvent) => void;
  onDuplicar: (pdc: PdcResumen, e: React.MouseEvent) => void;
  onEliminar: (pdc: PdcResumen, e: React.MouseEvent) => void;
}

const PdcRow: React.FC<PdcRowProps> = ({
  pdc,
  accentColor,
  isDark,
  onOpen,
  onDescargar,
  onDuplicar,
  onEliminar,
}) => {
  const finalizado = pdc.estado === 'FINALIZADO';

  return (
    <Card
      sx={{
        p: 2,
        borderRadius: '16px',
        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        flexWrap: { xs: 'wrap', md: 'nowrap' },
        gap: 2,
        transition: 'all 0.2s',
        '&:hover': {
          transform: 'translateX(4px)',
          borderColor: accentColor,
          boxShadow: `0 4px 16px ${alpha(accentColor, 0.15)}`,
        },
      }}
      onClick={() => onOpen(pdc)}
    >
      <Avatar
        sx={{
          width: 44,
          height: 44,
          bgcolor: alpha(accentColor, 0.15),
          color: accentColor,
          fontWeight: 800,
          fontSize: '0.95rem',
        }}
      >
        #{pdc.numero}
      </Avatar>

      <Box sx={{ flex: 1, minWidth: 200 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle2" fontWeight={800} noWrap>
            {pdc.materia_nombre}
          </Typography>
          <Chip
            size="small"
            label={`PDC N.º ${pdc.numero}`}
            sx={{
              height: 20,
              fontSize: '0.65rem',
              fontWeight: 700,
              bgcolor: isDark ? 'rgba(250, 204, 21, 0.1)' : 'rgba(2, 136, 209, 0.1)',
              color: accentColor,
            }}
          />
          <Chip
            size="small"
            label={finalizado ? 'Finalizado' : 'Borrador'}
            sx={{
              height: 20,
              fontSize: '0.62rem',
              fontWeight: 700,
              bgcolor: finalizado ? alpha('#16a34a', 0.12) : alpha('#f59e0b', 0.12),
              color: finalizado ? '#16a34a' : '#d97706',
            }}
          />
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.3, display: 'block' }}>
          {pdc.grado_nombre} {pdc.nivel_nombre ? `· ${pdc.nivel_nombre}` : ''}
          {` · Trimestre ${pdc.trimestre}`}
          {` · ${pdc.fecha_inicio} al ${pdc.fecha_fin} (${pdc.semanas} sem.)`}
          {` · v${pdc.version}`}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, ml: 'auto' }}>
        <Tooltip title="Descargar PDF">
          <IconButton size="small" onClick={(e) => onDescargar(pdc, 'pdf', e)}>
            <PdfIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Descargar Word (.docx)">
          <IconButton size="small" onClick={(e) => onDescargar(pdc, 'docx', e)}>
            <DownloadIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Duplicar PDC">
          <IconButton size="small" onClick={(e) => onDuplicar(pdc, e)}>
            <DuplicateIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar PDC">
          <IconButton size="small" color="error" onClick={(e) => onEliminar(pdc, e)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
        <Typography variant="caption" fontWeight={700} sx={{ color: accentColor }}>
          {finalizado ? 'Ver PDC' : 'Editar'}
        </Typography>
        <ChevronRightIcon sx={{ fontSize: 18, color: accentColor }} />
      </Box>
    </Card>
  );
};

// ─── PÁGINA PRINCIPAL DE PDC ──────────────────────────────────────────────────
export default function MisPdcPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const router = useRouter();
  const { user } = useAuth();

  const accentColor = isDark ? '#facc15' : '#0288d1';
  const gradBg = isDark
    ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
    : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)';

  const [items, setItems] = useState<PdcResumen[]>([]);
  const [cuota, setCuota] = useState<PdcCuota | null>(null);
  const [opciones, setOpciones] = useState<PdcOpcionDocente[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estados de vista y filtros
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchTerm, setSearchTerm] = useState('');
  const [trimestreFilter, setTrimestreFilter] = useState<string>('');
  const [estadoFilter, setEstadoFilter] = useState<string>('');
  const [materiaFilter, setMateriaFilter] = useState<string>('');

  const [deleteTarget, setDeleteTarget] = useState<PdcResumen | null>(null);
  const [deleting, setDeleting] = useState(false);

  const cargarDatos = async (showToast = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [listaRes, cuotaRes, opcionesRes] = await Promise.all([
        pdcService.listar({ limit: 50 }),
        pdcService.obtenerCuota(),
        pdcService.obtenerOpciones(),
      ]);
      setItems(listaRes.items);
      setCuota(cuotaRes);
      setOpciones(opcionesRes);
      if (showToast) toast.success('PDC actualizados');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 403) {
        setErrorMsg('No tienes perfil de docente habilitado para acceder a esta sección.');
      } else {
        setErrorMsg(err?.response?.data?.message || 'Error al cargar tus PDC.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const opcionesOrdenadas = useMemo(() => {
    return sortCursos(opciones);
  }, [opciones]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (trimestreFilter && String(item.trimestre) !== trimestreFilter) return false;
      if (estadoFilter && item.estado !== estadoFilter) return false;
      if (materiaFilter && String(item.grado_materia_id) !== materiaFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const hit =
          item.materia_nombre?.toLowerCase().includes(q) ||
          item.grado_nombre?.toLowerCase().includes(q) ||
          item.nivel_nombre?.toLowerCase().includes(q) ||
          item.contenidos_input?.toLowerCase().includes(q) ||
          `pdc ${item.numero}`.includes(q) ||
          String(item.numero).includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, trimestreFilter, estadoFilter, materiaFilter, searchTerm]);

  const handleOpen = (pdc: PdcResumen) => {
    router.push(`/dashboard/docente/pdc/${pdc.id}`);
  };

  const handleDuplicar = async (pdc: PdcResumen, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const copia = await pdcService.duplicar(pdc.id);
      toast.success(`PDC duplicado como N.º ${copia.numero}`);
      setItems((prev) => [copia, ...prev]);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'No se pudo duplicar');
    }
  };

  const handleDescargar = async (
    pdc: PdcResumen,
    formato: 'pdf' | 'docx',
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    try {
      const nombre = `PDC-${pdc.numero}-${pdc.grado_nombre}-${pdc.materia_nombre}`.replace(/\s+/g, '_');
      await pdcService.descargarArchivo(pdc.id, formato, nombre);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || `Error al exportar ${formato.toUpperCase()}`);
    }
  };

  const handleRequestEliminar = (pdc: PdcResumen, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTarget(pdc);
  };

  const confirmEliminar = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await pdcService.eliminar(deleteTarget.id);
      setItems((prev) => prev.filter((x) => x.id !== deleteTarget.id));
      toast.success('PDC eliminado');
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Error al eliminar');
    } finally {
      setDeleting(false);
    }
  };

  const limpiarFiltros = () => {
    setSearchTerm('');
    setTrimestreFilter('');
    setEstadoFilter('');
    setMateriaFilter('');
  };

  const hayFiltrosActivos = Boolean(searchTerm || trimestreFilter || estadoFilter || materiaFilter);

  const trimestresChips = [
    { value: '', label: 'Todos' },
    { value: '1', label: '1.º Trimestre' },
    { value: '2', label: '2.º Trimestre' },
    { value: '3', label: '3.º Trimestre' },
  ];

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* ══ HEADER (Mismo estilo que Calificaciones / Tareas / Temario) ══ */}
        <Fade in timeout={500}>
          <Box sx={{ mb: 4 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 2, md: 2 },
                mb: 3,
              }}
            >
              {/* IZQUIERDA: TÍTULO + PÁRRAFO */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                  <DescriptionRoundedIcon
                    sx={{
                      color: accentColor,
                      fontSize: { xs: 34, md: 40 },
                      animation: `${bounce} 2s infinite ease-in-out`,
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.75rem', sm: '2.25rem', md: '2.5rem' },
                      fontWeight: 800,
                      background: gradBg,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Planes de Desarrollo Curricular
                  </Typography>
                  <Chip
                    icon={<AutoAwesomeIcon sx={{ fontSize: '14px !important' }} />}
                    label="IA"
                    size="small"
                    sx={{
                      height: 24,
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      bgcolor: alpha(accentColor, 0.14),
                      color: accentColor,
                      border: `1px solid ${alpha(accentColor, 0.3)}`,
                      '& .MuiChip-icon': { color: accentColor },
                    }}
                  />
                </Box>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5, fontWeight: 500 }}>
                  {user?.username ? (
                    <>
                      Hola, <strong>{user.username}</strong> — genera, edita y exporta tus PDC mensuales alineados al modelo de la Unidad Educativa.
                    </>
                  ) : (
                    'Genera, edita y exporta tus PDC mensuales alineados al modelo de la Unidad Educativa.'
                  )}
                </Typography>
              </Box>

              {/* DERECHA: Cuota IA + Actualizar + Nuevo PDC */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <CuotaIA cuota={cuota} />

                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={() => cargarDatos(true)}
                  sx={{
                    borderRadius: '12px',
                    borderColor: alpha(accentColor, 0.4),
                    color: accentColor,
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 2,
                    py: 1,
                    '&:hover': {
                      borderColor: accentColor,
                      backgroundColor: alpha(accentColor, 0.1),
                    },
                  }}
                >
                  Actualizar
                </Button>

                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => router.push('/dashboard/docente/pdc/nuevo')}
                  disabled={opciones.length === 0 && !loading}
                  sx={{
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontWeight: 800,
                    px: 2.5,
                    py: 1.05,
                    background: gradBg,
                    color: isDark ? '#000' : '#fff',
                    boxShadow: `0 6px 16px ${alpha(accentColor, 0.28)}`,
                    '&:hover': {
                      boxShadow: `0 8px 20px ${alpha(accentColor, 0.38)}`,
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  Nuevo PDC
                </Button>
              </Box>
            </Box>

            {/* ══ SELECTOR DE TRIMESTRE (Chips idénticos a Calificaciones) ══ */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.5,
                borderRadius: '16px',
                bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.06)}`,
                mb: 3,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mr: 1 }}>
                <CalendarIcon sx={{ fontSize: 18, color: accentColor }} />
                <Typography variant="subtitle2" fontWeight={800} sx={{ color: 'text.primary', fontSize: '0.85rem' }}>
                  Trimestre:
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {trimestresChips.map((trim) => {
                  const isSelected = trimestreFilter === trim.value;
                  return (
                    <Chip
                      key={trim.value || 'all'}
                      clickable
                      onClick={() => setTrimestreFilter(trim.value)}
                      label={trim.label}
                      sx={{
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        height: 36,
                        px: 1,
                        borderRadius: '10px',
                        transition: 'all 0.2s',
                        background: isSelected ? gradBg : isDark ? alpha('#fff', 0.05) : '#fff',
                        color: isSelected ? (isDark ? '#000' : '#fff') : 'text.primary',
                        border: isSelected
                          ? 'none'
                          : `1px solid ${alpha(isDark ? '#fff' : '#000', 0.1)}`,
                        boxShadow: isSelected ? `0 4px 12px ${alpha(accentColor, 0.35)}` : 'none',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          borderColor: accentColor,
                        },
                      }}
                    />
                  );
                })}
              </Box>
            </Box>

            {/* ══ BARRA DE FILTROS & VISTA (Idéntica a Calificaciones) ══ */}
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2,
                borderRadius: '16px',
                bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
                border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
              }}
            >
              {/* BUSCADOR */}
              <TextField
                placeholder="Buscar por materia, grado, contenido o N.º de PDC..."
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  flex: { xs: '1 1 100%', sm: '1 1 300px' },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              {/* FILTRO POR CURSO / MATERIA */}
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 220 } }}>
                <InputLabel>Curso / Materia</InputLabel>
                <Select
                  value={materiaFilter}
                  label="Curso / Materia"
                  onChange={(e) => setMateriaFilter(e.target.value)}
                  sx={{ borderRadius: '12px' }}
                >
                  <MenuItem value="">Todos los cursos y materias</MenuItem>
                  {opcionesOrdenadas.map((o) => (
                    <MenuItem
                      key={`${o.grado_materia_id}-${o.periodo_academico_id}`}
                      value={String(o.grado_materia_id)}
                    >
                      {o.grado_nombre} — {o.materia_nombre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* FILTRO POR ESTADO */}
              <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
                <InputLabel>Estado</InputLabel>
                <Select
                  value={estadoFilter}
                  label="Estado"
                  onChange={(e) => setEstadoFilter(e.target.value)}
                  sx={{ borderRadius: '12px' }}
                >
                  <MenuItem value="">Todos los estados</MenuItem>
                  <MenuItem value="BORRADOR">Borrador</MenuItem>
                  <MenuItem value="FINALIZADO">Finalizado</MenuItem>
                </Select>
              </FormControl>

              {/* TOGGLE VISTA: CARDS O TABLA */}
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(_, val) => {
                  if (val) setViewMode(val);
                }}
                size="small"
                sx={{
                  borderRadius: '12px',
                  bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#000', 0.02),
                  '& .MuiToggleButton-root': {
                    borderRadius: '10px !important',
                    border: 'none',
                    px: 1.5,
                    py: 0.8,
                    '&.Mui-selected': {
                      background: gradBg,
                      color: isDark ? '#000' : '#fff',
                    },
                  },
                }}
              >
                <ToggleButton value="cards" aria-label="vista de tarjetas">
                  <Tooltip title="Vista de tarjetas">
                    <ViewModuleIcon fontSize="small" />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="table" aria-label="vista de lista">
                  <Tooltip title="Vista de lista">
                    <TableRowsIcon fontSize="small" />
                  </Tooltip>
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
          </Box>
        </Fade>

        {/* ══ ALERTAS ══ */}
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: '16px' }}>
            {errorMsg}
          </Alert>
        )}

        {!loading && opciones.length === 0 && !errorMsg && (
          <Alert severity="info" sx={{ mb: 3, borderRadius: '16px', py: 1.5 }}>
            No tienes asignaciones activas de cursos y materias en este periodo. Cuando se te asignen, podrás generar tus PDC aquí.
          </Alert>
        )}

        {/* ══ LOADING ══ */}
        {loading && (
          <Box sx={{ width: '100%', py: 4 }}>
            <LinearProgress sx={{ borderRadius: 4, height: 6 }} />
          </Box>
        )}

        {/* ══ ESTADO VACÍO / SIN RESULTADOS ══ */}
        {!loading && filtered.length === 0 && !errorMsg && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <MenuBookRoundedIcon sx={{ fontSize: 52, color: 'text.disabled', mb: 1.5 }} />
            <Typography variant="h6" fontWeight={700} color="text.secondary">
              {items.length === 0
                ? 'Aún no tienes PDC creados.'
                : 'No se encontraron PDC para los filtros aplicados.'}
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mt: 1, mb: 2.5 }}>
              {items.length === 0
                ? 'Crea tu primer Plan de Desarrollo Curricular con ayuda de la IA en menos de un minuto.'
                : 'Prueba cambiando el trimestre seleccionado o limpiando los filtros de búsqueda.'}
            </Typography>
            {items.length === 0 && opciones.length > 0 && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => router.push('/dashboard/docente/pdc/nuevo')}
                sx={{
                  borderRadius: '12px',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 2.5,
                  py: 1,
                  background: gradBg,
                  color: isDark ? '#000' : '#fff',
                  boxShadow: `0 6px 16px ${alpha(accentColor, 0.25)}`,
                }}
              >
                Crear mi primer PDC
              </Button>
            )}
            {items.length > 0 && hayFiltrosActivos && (
              <Button
                variant="outlined"
                onClick={limpiarFiltros}
                sx={{
                  borderRadius: '12px',
                  textTransform: 'none',
                  fontWeight: 700,
                  borderColor: alpha(accentColor, 0.4),
                  color: accentColor,
                }}
              >
                Limpiar filtros
              </Button>
            )}
          </Box>
        )}

        {/* ══ CONTENIDO: VISTA DE TARJETAS ══ */}
        {!loading && filtered.length > 0 && viewMode === 'cards' && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(auto-fill, minmax(260px, 1fr))',
                md: 'repeat(auto-fill, minmax(270px, 1fr))',
                lg: 'repeat(auto-fill, minmax(280px, 1fr))',
                xl: 'repeat(4, 1fr)',
              },
              gap: 2.5,
            }}
          >
            {filtered.map((pdc) => (
              <PdcCard
                key={pdc.id}
                pdc={pdc}
                accentColor={accentColor}
                isDark={isDark}
                onOpen={handleOpen}
                onDescargar={handleDescargar}
                onDuplicar={handleDuplicar}
                onEliminar={handleRequestEliminar}
              />
            ))}
          </Box>
        )}

        {/* ══ CONTENIDO: VISTA DE TABLA / LISTA ══ */}
        {!loading && filtered.length > 0 && viewMode === 'table' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {filtered.map((pdc) => (
              <PdcRow
                key={pdc.id}
                pdc={pdc}
                accentColor={accentColor}
                isDark={isDark}
                onOpen={handleOpen}
                onDescargar={handleDescargar}
                onDuplicar={handleDuplicar}
                onEliminar={handleRequestEliminar}
              />
            ))}
          </Box>
        )}

        {/* ══ CONFIRMACIÓN DE ELIMINACIÓN ══ */}
        <Dialog
          open={Boolean(deleteTarget)}
          onClose={() => !deleting && setDeleteTarget(null)}
          PaperProps={{ sx: { borderRadius: '18px', p: 0.5 } }}
        >
          <DialogTitle sx={{ fontWeight: 800 }}>Eliminar PDC</DialogTitle>
          <DialogContent>
            <DialogContentText>
              ¿Seguro que deseas eliminar el <strong>PDC N.º {deleteTarget?.numero}</strong> de{' '}
              <strong>{deleteTarget?.materia_nombre}</strong> ({deleteTarget?.grado_nombre})? Esta acción no se puede deshacer.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
            >
              Cancelar
            </Button>
            <Button
              color="error"
              variant="contained"
              onClick={confirmEliminar}
              disabled={deleting}
              sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700 }}
            >
              {deleting ? 'Eliminando…' : 'Eliminar'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}
