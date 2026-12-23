'use client';
// components/docente/seguimiento/ModalNotificarWhatsAppObservacion.tsx

import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  TextField,
  Chip,
  Stack,
  Alert,
  Collapse,
  CircularProgress,
  Divider,
  useTheme,
  alpha,
} from '@mui/material';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import SchoolIcon from '@mui/icons-material/School';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import StarRoundedIcon from '@mui/icons-material/StarRounded';

import { useNotificarWhatsApp } from '@/hooks/useSeguimientoPedagogico';
import {
  LineaTiempoItem,
  PadreWhatsAppInfo,
  ResultadoNotificacionWhatsApp,
  getNivelRelevancia,
} from '@/types/seguimientoPedagogicoTypes';
import { formatDate } from '@/utils/dateUtils';

interface ModalNotificarWhatsAppObservacionProps {
  open: boolean;
  onClose: () => void;
  observacion: LineaTiempoItem | null;
  estudianteNombre: string;
  padres: PadreWhatsAppInfo[];
  loadingPadres?: boolean;
  onEnviado?: (resultado: ResultadoNotificacionWhatsApp) => void;
}

const ModalNotificarWhatsAppObservacion: React.FC<ModalNotificarWhatsAppObservacionProps> = ({
  open,
  onClose,
  observacion,
  estudianteNombre,
  padres,
  loadingPadres = false,
  onEnviado,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const brand = isDark ? '#facc15' : '#0288d1';
  const waGreen = '#25D366';
  const waDark = '#16a34a';
  const bgModal = isDark ? '#09101d' : '#ffffff';
  const borderField = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.10)';
  const bgField = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)';

  const { notificar, isSending } = useNotificarWhatsApp();

  const [seleccionados, setSeleccionados] = useState<Set<number>>(new Set());
  const [mensajeAdicional, setMensajeAdicional] = useState('');
  const [publicarParaPadre, setPublicarParaPadre] = useState(true);
  const [mostrarPreview, setMostrarPreview] = useState(false);
  const [resultadoEnvio, setResultadoEnvio] = useState<ResultadoNotificacionWhatsApp | null>(null);

  const padresNotificables = useMemo(
    () => padres.filter((p) => p.puede_notificar),
    [padres]
  );

  // Reiniciar estado al abrir o cambiar de observación
  useEffect(() => {
    if (!open || !observacion) return;

    const preseleccionados = padres
      .filter((p) => p.puede_notificar && p.recibe_notificaciones)
      .map((p) => p.padre_id);

    const iniciales =
      preseleccionados.length > 0
        ? preseleccionados
        : padres.filter((p) => p.puede_notificar).map((p) => p.padre_id);

    setSeleccionados(new Set(iniciales));
    setMensajeAdicional('');
    setPublicarParaPadre(!observacion.visible_para_padre);
    setMostrarPreview(false);
    setResultadoEnvio(null);
  }, [open, observacion, padres]);

  const togglePadre = (padreId: number) => {
    setSeleccionados((prev) => {
      const next = new Set(prev);
      if (next.has(padreId)) next.delete(padreId);
      else next.add(padreId);
      return next;
    });
  };

  const handleEnviar = async () => {
    if (!observacion || seleccionados.size === 0) return;

    const res = await notificar(observacion.observacion_id, {
      padre_ids: Array.from(seleccionados),
      mensaje_adicional: mensajeAdicional.trim() || undefined,
      publicar_para_padre: !observacion.visible_para_padre ? publicarParaPadre : false,
    });

    if (res) {
      setResultadoEnvio(res);
      if (res.success) {
        onEnviado?.(res);
      }
    }
  };

  if (!observacion) return null;

  const nivelMeta = getNivelRelevancia(observacion.nivel_relevancia);
  const fechaFormateada = formatDate(observacion.fecha_ocurrencia, {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const nivelEmoji =
    observacion.nivel_relevancia === 'urgente'
      ? '🚨'
      : observacion.nivel_relevancia === 'requiere_atencion'
        ? '⚠️'
        : '📋';

  const previewTexto = [
    `${nivelEmoji} *Observación Pedagógica${
      observacion.nivel_relevancia === 'urgente'
        ? ' — URGENTE'
        : observacion.nivel_relevancia === 'requiere_atencion'
          ? ' — Requiere Atención'
          : ''
    }*`,
    `🏫 *Unidad Educativa Particular La Voz de Cristo*`,
    ``,
    `Estimado/a *[Nombre del tutor]*,`,
    `Le compartimos una observación registrada en el seguimiento pedagógico de su hijo/a:`,
    ``,
    `👤 *Estudiante:* ${estudianteNombre}`,
    observacion.materia_nombre ? `📖 *Materia:* ${observacion.materia_nombre}` : null,
    `🏷️ *Categoría:* ${observacion.categoria_nombre}`,
    `⚡ *Nivel:* *${nivelMeta.label}*`,
    `📅 *Fecha:* ${fechaFormateada}`,
    observacion.codigo_observacion ? `🔖 *Código:* ${observacion.codigo_observacion}` : null,
    ``,
    `📝 *Observación:*`,
    observacion.descripcion,
    mensajeAdicional.trim() ? `\n💬 *Nota del docente:*\n${mensajeAdicional.trim()}` : null,
    ``,
    `👨‍🏫 *Docente:* ${observacion.docente_nombres}`,
    observacion.visible_para_padre || publicarParaPadre
      ? `\n🌐 _También puede revisar esta observación y confirmar lectura en el Portal de Padres._`
      : null,
  ]
    .filter((l) => l !== null)
    .join('\n');

  const envioExitosoTotal = Boolean(resultadoEnvio && resultadoEnvio.success && resultadoEnvio.fallidos === 0);

  return (
    <Dialog
      open={open}
      onClose={isSending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '20px !important',
          overflow: 'hidden',
          background: bgModal,
          border: `1.5px solid ${alpha(waGreen, 0.35)}`,
          boxShadow: isDark
            ? `0 0 0 1px ${alpha(waGreen, 0.08)}, 0 32px 64px rgba(0,0,0,0.8)`
            : `0 32px 64px rgba(0,0,0,0.18)`,
        },
      }}
    >
      {/* ── HEADER ── */}
      <Box
        sx={{
          px: 3,
          py: 2.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1.75,
          background: `linear-gradient(135deg, ${alpha(waGreen, isDark ? 0.18 : 0.14)} 0%, ${alpha(waDark, isDark ? 0.06 : 0.04)} 100%)`,
          borderBottom: `1px solid ${borderField}`,
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '13px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: alpha(waGreen, 0.2),
            border: `1px solid ${alpha(waGreen, 0.35)}`,
          }}
        >
          <WhatsAppIcon sx={{ color: waDark, fontSize: 24 }} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: '0.62rem',
              fontWeight: 800,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: waDark,
              mb: 0.2,
            }}
          >
            Notificar por WhatsApp
          </Typography>
          <Typography variant="subtitle1" fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
            {estudianteNombre}
          </Typography>
        </Box>

        {!isSending && (
          <Box
            onClick={onClose}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
              border: `1px solid ${borderField}`,
              color: 'text.secondary',
              transition: 'all 0.15s',
              '&:hover': {
                borderColor: alpha(waDark, 0.5),
                color: waDark,
              },
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </Box>
        )}
      </Box>

      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={2.25}>
          {/* ── RESUMEN DE LA OBSERVACIÓN ── */}
          <Box
            sx={{
              p: 1.75,
              borderRadius: '14px',
              bgcolor: bgField,
              border: `1px solid ${borderField}`,
            }}
          >
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap mb={1}>
              <Chip
                size="small"
                label={observacion.categoria_nombre}
                sx={{
                  bgcolor: observacion.categoria_color
                    ? alpha(observacion.categoria_color, 0.14)
                    : alpha('#000', 0.06),
                  color: observacion.categoria_color || 'text.primary',
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  height: 21,
                }}
              />
              <Chip
                size="small"
                label={nivelMeta.label}
                sx={{
                  bgcolor: nivelMeta.bgColor,
                  color: nivelMeta.color,
                  fontWeight: 700,
                  fontSize: '0.68rem',
                  height: 21,
                }}
              />
              <Chip
                size="small"
                icon={<CalendarTodayIcon sx={{ fontSize: '11px !important' }} />}
                label={fechaFormateada}
                sx={{
                  bgcolor: 'transparent',
                  border: `1px solid ${borderField}`,
                  fontSize: '0.66rem',
                  height: 21,
                }}
              />
              {observacion.materia_nombre && (
                <Chip
                  size="small"
                  icon={<SchoolIcon sx={{ fontSize: '11px !important' }} />}
                  label={observacion.materia_nombre}
                  sx={{
                    bgcolor: 'transparent',
                    border: `1px solid ${borderField}`,
                    fontSize: '0.66rem',
                    height: 21,
                  }}
                />
              )}
            </Stack>
            <Typography variant="body2" sx={{ lineHeight: 1.55, color: 'text.primary' }}>
              {observacion.descripcion}
            </Typography>
          </Box>

          {/* ── RESULTADO DE ENVÍO (si ya se ejecutó) ── */}
          {resultadoEnvio && (
            <Box>
              <Alert
                severity={
                  resultadoEnvio.success && resultadoEnvio.fallidos === 0
                    ? 'success'
                    : resultadoEnvio.success
                      ? 'warning'
                      : 'error'
                }
                sx={{ borderRadius: '12px', mb: resultadoEnvio.resultados.length > 0 ? 1.5 : 0 }}
              >
                <Typography variant="body2" fontWeight={700}>
                  {resultadoEnvio.message}
                </Typography>
              </Alert>

              <Stack spacing={1}>
                {resultadoEnvio.resultados.map((r) => (
                  <Box
                    key={r.padre_id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1.5,
                      p: 1.25,
                      borderRadius: '12px',
                      border: `1px solid ${alpha(r.success ? waDark : '#dc2626', 0.3)}`,
                      bgcolor: alpha(r.success ? waDark : '#dc2626', 0.06),
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {r.nombre_completo}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        +{r.celular}
                        {r.error ? ` — ${r.error}` : ''}
                      </Typography>
                    </Box>
                    {r.success ? (
                      <CheckCircleRoundedIcon sx={{ color: waDark, fontSize: 20, flexShrink: 0 }} />
                    ) : (
                      <ErrorRoundedIcon sx={{ color: '#dc2626', fontSize: 20, flexShrink: 0 }} />
                    )}
                  </Box>
                ))}
              </Stack>
            </Box>
          )}

          {/* ── SELECCIÓN DE TUTORES ── */}
          {!envioExitosoTotal && (
            <Box>
              <Typography
                variant="caption"
                fontWeight={800}
                sx={{
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'text.secondary',
                  display: 'block',
                  mb: 1,
                }}
              >
                Destinatarios ({padresNotificables.length} disponible{padresNotificables.length !== 1 ? 's' : ''})
              </Typography>

              {loadingPadres ? (
                <Box sx={{ py: 3, textAlign: 'center' }}>
                  <CircularProgress size={24} sx={{ color: waDark }} />
                </Box>
              ) : padres.length === 0 ? (
                <Alert severity="warning" sx={{ borderRadius: '12px' }}>
                  Este estudiante no tiene padres o tutores registrados en el sistema.
                </Alert>
              ) : padresNotificables.length === 0 ? (
                <Alert severity="warning" sx={{ borderRadius: '12px' }}>
                  Ningún tutor registrado cuenta con un número de celular o teléfono válido para WhatsApp.
                </Alert>
              ) : (
                <Stack spacing={1}>
                  {padres.map((p) => {
                    const checked = seleccionados.has(p.padre_id);
                    return (
                      <Box
                        key={p.padre_id}
                        onClick={() => {
                          if (!isSending && p.puede_notificar) togglePadre(p.padre_id);
                        }}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1.25,
                          p: 1.25,
                          borderRadius: '12px',
                          cursor: p.puede_notificar && !isSending ? 'pointer' : 'not-allowed',
                          opacity: p.puede_notificar ? 1 : 0.6,
                          border: `1.5px solid ${
                            checked && p.puede_notificar
                              ? alpha(waDark, 0.55)
                              : borderField
                          }`,
                          bgcolor:
                            checked && p.puede_notificar
                              ? alpha(waGreen, isDark ? 0.1 : 0.08)
                              : bgField,
                          transition: 'all 0.15s',
                        }}
                      >
                        <Checkbox
                          size="small"
                          checked={checked}
                          disabled={!p.puede_notificar || isSending}
                          onChange={() => togglePadre(p.padre_id)}
                          onClick={(e) => e.stopPropagation()}
                          sx={{
                            p: 0.5,
                            color: alpha(waDark, 0.5),
                            '&.Mui-checked': { color: waDark },
                          }}
                        />

                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography variant="body2" fontWeight={700} noWrap>
                              {p.nombre_completo || 'Tutor registrado'}
                            </Typography>
                            {p.parentesco && (
                              <Chip
                                size="small"
                                label={p.parentesco}
                                sx={{
                                  height: 18,
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  textTransform: 'capitalize',
                                  bgcolor: alpha(brand, 0.1),
                                  color: brand,
                                }}
                              />
                            )}
                            {p.es_tutor_principal && (
                              <Chip
                                size="small"
                                icon={<StarRoundedIcon sx={{ fontSize: '11px !important', color: '#d97706 !important' }} />}
                                label="Principal"
                                sx={{
                                  height: 18,
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  bgcolor: alpha('#f59e0b', 0.14),
                                  color: '#b45309',
                                }}
                              />
                            )}
                          </Stack>

                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
                            <PhoneAndroidIcon
                              sx={{
                                fontSize: 12,
                                color: p.puede_notificar ? waDark : '#dc2626',
                              }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                color: p.puede_notificar ? 'text.secondary' : '#dc2626',
                                fontWeight: p.puede_notificar ? 500 : 700,
                              }}
                            >
                              {p.puede_notificar
                                ? `+${p.numero_normalizado}${!p.recibe_notificaciones ? ' (no recibe alertas automáticas)' : ''}`
                                : 'Sin número válido para WhatsApp'}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </Box>
          )}

          {/* ── NOTA ADICIONAL ── */}
          {!envioExitosoTotal && padresNotificables.length > 0 && (
            <TextField
              label="Nota adicional para el padre (opcional)"
              multiline
              minRows={2}
              maxRows={4}
              size="small"
              fullWidth
              disabled={isSending}
              value={mensajeAdicional}
              onChange={(e) => setMensajeAdicional(e.target.value)}
              placeholder="Ej: Favor comunicarse con dirección o acercarse mañana a las 08:30..."
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  background: bgField,
                  '& fieldset': { borderColor: borderField },
                  '&:hover fieldset': { borderColor: alpha(waDark, 0.5) },
                  '&.Mui-focused fieldset': { borderColor: waDark },
                },
                '& .MuiInputLabel-root.Mui-focused': { color: waDark },
              }}
            />
          )}

          {/* ── PUBLICAR TAMBIÉN EN PORTAL DEL PADRE ── */}
          {!envioExitosoTotal && !observacion.visible_para_padre && padresNotificables.length > 0 && (
            <Box
              onClick={() => !isSending && setPublicarParaPadre((v) => !v)}
              sx={{
                px: 1.5,
                py: 1,
                borderRadius: '12px',
                cursor: isSending ? 'default' : 'pointer',
                border: `1px solid ${publicarParaPadre ? alpha(waDark, 0.45) : borderField}`,
                bgcolor: publicarParaPadre ? alpha(waDark, 0.06) : 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
              }}
            >
              <FormControlLabel
                sx={{ m: 0, pointerEvents: 'none' }}
                control={
                  <Checkbox
                    size="small"
                    checked={publicarParaPadre}
                    sx={{
                      p: 0.5,
                      mr: 0.5,
                      color: alpha(waDark, 0.5),
                      '&.Mui-checked': { color: waDark },
                    }}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.25 }}>
                      Publicar también en el portal del padre
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Esta observación es interna; al activarlo podrá verla y acusar recibo.
                    </Typography>
                  </Box>
                }
              />
              <VisibilityIcon sx={{ color: publicarParaPadre ? waDark : 'text.disabled', fontSize: 18, flexShrink: 0 }} />
            </Box>
          )}

          {/* ── VISTA PREVIA PLEGABLE ── */}
          {!envioExitosoTotal && padresNotificables.length > 0 && (
            <Box>
              <Button
                size="small"
                onClick={() => setMostrarPreview((v) => !v)}
                endIcon={mostrarPreview ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.76rem',
                  color: waDark,
                  px: 1,
                }}
              >
                {mostrarPreview ? 'Ocultar vista previa del mensaje' : 'Ver vista previa del mensaje'}
              </Button>
              <Collapse in={mostrarPreview}>
                <Box
                  sx={{
                    mt: 1,
                    p: 1.75,
                    borderRadius: '12px',
                    bgcolor: isDark ? alpha('#0b141a', 0.9) : '#e7f8ed',
                    border: `1px solid ${alpha(waGreen, 0.3)}`,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    fontSize: '0.78rem',
                    lineHeight: 1.5,
                    color: 'text.primary',
                    maxHeight: 220,
                    overflow: 'auto',
                  }}
                >
                  {previewTexto}
                </Box>
              </Collapse>
            </Box>
          )}

          <Divider />

          {/* ── ACCIONES ── */}
          <Stack direction="row" spacing={1.25} justifyContent="flex-end">
            <Button
              onClick={onClose}
              disabled={isSending}
              sx={{
                borderRadius: '10px',
                textTransform: 'none',
                fontWeight: 700,
                px: 2.25,
                color: 'text.secondary',
                border: `1px solid ${borderField}`,
              }}
            >
              {envioExitosoTotal ? 'Cerrar' : 'Cancelar'}
            </Button>

            {!envioExitosoTotal && (
              <Button
                variant="contained"
                disabled={isSending || seleccionados.size === 0 || padresNotificables.length === 0}
                onClick={handleEnviar}
                startIcon={
                  isSending ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <WhatsAppIcon />
                  )
                }
                sx={{
                  borderRadius: '10px',
                  textTransform: 'none',
                  fontWeight: 800,
                  px: 2.5,
                  bgcolor: waDark,
                  color: '#fff',
                  boxShadow: seleccionados.size > 0 ? `0 4px 16px ${alpha(waDark, 0.35)}` : 'none',
                  '&:hover': {
                    bgcolor: '#15803d',
                    boxShadow: `0 6px 20px ${alpha(waDark, 0.45)}`,
                  },
                  '&.Mui-disabled': {
                    opacity: 0.4,
                    bgcolor: waDark,
                    color: '#fff',
                  },
                }}
              >
                {isSending
                  ? 'Enviando...'
                  : seleccionados.size > 1
                    ? `Enviar a ${seleccionados.size} tutores`
                    : 'Enviar por WhatsApp'}
              </Button>
            )}
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default ModalNotificarWhatsAppObservacion;
