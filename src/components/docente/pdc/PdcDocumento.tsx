'use client';

import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
} from '@mui/icons-material';
import type {
  PdcAdaptacionSignificativa,
  PdcBloque,
  PdcContenido,
  PdcDetalle,
} from '@/types/pdcTypes';

interface PdcCeldaProps {
  value: string;
  onChange: (val: string) => void;
  readOnly?: boolean;
  placeholder?: string;
  minRows?: number;
  bold?: boolean;
  label?: string;
}

/** Campo de texto plano con altura automática y pegado siempre como texto plano */
export const PdcCelda: React.FC<PdcCeldaProps> = ({
  value,
  onChange,
  readOnly = false,
  placeholder,
  minRows = 1,
  bold = false,
  label,
}) => {
  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLTextAreaElement | HTMLInputElement;
    if (readOnly || !target) return;
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const start = target.selectionStart ?? value.length;
    const end = target.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
  };

  return (
    <TextField
      multiline
      fullWidth
      variant="standard"
      minRows={minRows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onPaste={handlePaste}
      placeholder={placeholder}
      aria-label={label || placeholder}
      slotProps={{
        input: {
          readOnly,
          disableUnderline: readOnly,
          sx: {
            fontSize: '0.8rem',
            lineHeight: 1.45,
            fontWeight: bold ? 700 : 400,
            '&:before': { borderBottomColor: 'rgba(128,128,128,0.2)' },
          },
        },
      }}
    />
  );
};

interface PdcDocumentoProps {
  pdc: PdcDetalle;
  contenido: PdcContenido;
  onChange: (next: PdcContenido) => void;
  readOnly?: boolean;
}

const DISTRITO_DEFAULT = 'POTOSI';
const UNIDAD_EDUCATIVA_DEFAULT = 'LA VOZ DE CRISTO';

export const PdcDocumento: React.FC<PdcDocumentoProps> = ({
  pdc,
  contenido,
  onChange,
  readOnly = false,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const accentColor = isDark ? '#facc15' : '#0288d1';
  const borderColor = isDark ? 'rgba(255,255,255,0.16)' : '#cbd5e1';
  const headerBg = isDark ? alpha(accentColor, 0.08) : alpha(accentColor, 0.06);

  const cellSx = {
    border: `1px solid ${borderColor}`,
    p: 1.3,
    verticalAlign: 'top' as const,
  };

  const updateBloque = (index: number, patch: Partial<PdcBloque>) => {
    const bloques = contenido.bloques.map((b, i) => (i === index ? { ...b, ...patch } : b));
    onChange({ ...contenido, bloques });
  };

  const updateMomento = (
    index: number,
    key: keyof PdcBloque['momentos'],
    value: string
  ) => {
    const bloques = contenido.bloques.map((b, i) =>
      i === index ? { ...b, momentos: { ...b.momentos, [key]: value } } : b
    );
    onChange({ ...contenido, bloques });
  };

  const addSemana = () => {
    if (contenido.bloques.length >= 12) return;
    const n = contenido.bloques.length + 1;
    const nuevo: PdcBloque = {
      titulo: `Semana ${n}: NUEVO CONTENIDO`,
      contenidos: ['Subtema 1'],
      momentos: {
        practica: 'Actividad inicial de práctica en aula.',
        teoria: 'Desarrollo teórico del contenido.',
        valoracion: 'Reflexión valorativa sobre la utilidad del tema.',
        produccion: 'Producto o actividad práctica final.',
      },
      recursos: 'Pizarra, marcadores, cuadernos.',
      periodos: '4 periodos',
    };
    onChange({ ...contenido, bloques: [...contenido.bloques, nuevo] });
  };

  const removeSemana = (index: number) => {
    if (contenido.bloques.length <= 1) return;
    const bloques = contenido.bloques.filter((_, i) => i !== index);
    onChange({ ...contenido, bloques });
  };

  const updateCriterio = (dim: 'SER' | 'SABER' | 'HACER', idx: number, val: string) => {
    const list = contenido.criterios[dim].map((c, i) => (i === idx ? val : c));
    onChange({ ...contenido, criterios: { ...contenido.criterios, [dim]: list } });
  };

  const addCriterio = (dim: 'SER' | 'SABER' | 'HACER') => {
    if (contenido.criterios[dim].length >= 8) return;
    const list = [...contenido.criterios[dim], 'Nuevo criterio en tercera persona del plural.'];
    onChange({ ...contenido, criterios: { ...contenido.criterios, [dim]: list } });
  };

  const removeCriterio = (dim: 'SER' | 'SABER' | 'HACER', idx: number) => {
    if (contenido.criterios[dim].length <= 1) return;
    const list = contenido.criterios[dim].filter((_, i) => i !== idx);
    onChange({ ...contenido, criterios: { ...contenido.criterios, [dim]: list } });
  };

  const updateAdaptacionSig = (
    idx: number,
    patch: Partial<PdcAdaptacionSignificativa>
  ) => {
    const lista = (contenido.adaptaciones_significativas || []).map((row, i) =>
      i === idx ? { ...row, ...patch } : row
    );
    onChange({ ...contenido, adaptaciones_significativas: lista });
  };

  const addAdaptacionSig = () => {
    const lista = [
      ...(contenido.adaptaciones_significativas || []),
      { contenido: '', necesidad: '', adaptacion: '', criterio: '' },
    ];
    onChange({ ...contenido, adaptaciones_significativas: lista });
  };

  const removeAdaptacionSig = (idx: number) => {
    const lista = (contenido.adaptaciones_significativas || []).filter((_, i) => i !== idx);
    onChange({ ...contenido, adaptaciones_significativas: lista });
  };

  const rowCount = contenido.bloques.length;
  const anio = String(pdc.periodo_nombre || '').match(/\d{4}/)?.[0] || pdc.periodo_nombre || '';
  const trimestresMap: Record<number, string> = { 1: 'Primero', 2: 'Segundo', 3: 'Tercero' };
  const trimestreTexto = trimestresMap[Number(pdc.trimestre)] || `Trimestre ${pdc.trimestre}`;
  const nivelUpper = (pdc.nivel_nombre || pdc.nivel || 'SECUNDARIA').toUpperCase();
  const subtituloNivel = nivelUpper.includes('INICIAL')
    ? 'PLAN DE DESARROLLO CURRICULAR DE NIVEL INICIAL'
    : 'PLAN DE DESARROLLO CURRICULAR DE NIVEL PRIMARIO – SECUNDARIA';

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 3.5 },
        borderRadius: '18px',
        border: `1px solid ${alpha(isDark ? '#fff' : '#000', 0.08)}`,
        bgcolor: isDark ? alpha('#fff', 0.02) : '#fff',
        boxShadow: isDark ? 'none' : '0 8px 30px rgba(0,0,0,0.04)',
        '@media print': {
          boxShadow: 'none',
          border: 'none',
          p: 0,
        },
      }}
    >
      {/* Membrete oficial con logos y títulos en encabezado */}
      <Box sx={{ textAlign: 'center', mb: 2 }}>
        <Box
          component="img"
          src="/images/pdc-header.png"
          alt="Encabezado oficial PDC"
          sx={{
            width: '100%',
            maxWidth: 760,
            height: 'auto',
            mx: 'auto',
            display: 'block',
            borderRadius: '8px',
            bgcolor: '#fff',
          }}
        />
        <Typography variant="caption" fontWeight={800} sx={{ display: 'block', mt: 0.8, letterSpacing: 0.3 }}>
          {subtituloNivel}
        </Typography>
        <Typography variant="subtitle2" fontWeight={800} sx={{ letterSpacing: 0.3 }}>
          PLAN DE DESARROLLO CURRICULAR Nº {pdc.numero}
        </Typography>
      </Box>

      {/* 1. Datos referenciales (estructura de 6 filas igual a modelo2) */}
      <Typography variant="caption" fontWeight={800} sx={{ display: 'block', mb: 0.6, color: accentColor }}>
        1. DATOS REFERENCIALES
      </Typography>
      <TableContainer sx={{ mb: 2.5, overflowX: 'auto', borderRadius: '10px', '@media print': { overflowX: 'visible' } }}>
        <Table
          size="small"
          sx={{
            minWidth: 720,
            borderCollapse: 'collapse',
            '@media print': {
              minWidth: '100%',
              width: '100%',
              '& .MuiTableCell-root': { p: 0.7, fontSize: '0.72rem' },
            },
          }}
        >
          <TableBody>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700, width: '21%' }}>
                Distrito
              </TableCell>
              <TableCell sx={{ ...cellSx, width: '27%' }}>{DISTRITO_DEFAULT}</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 700, width: '25%' }}>
                Unidad Educativa
              </TableCell>
              <TableCell sx={{ ...cellSx, width: '27%' }}>{UNIDAD_EDUCATIVA_DEFAULT}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Nivel
              </TableCell>
              <TableCell sx={cellSx}>
                {nivelUpper} - {anio}
              </TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Año de Escolaridad
              </TableCell>
              <TableCell sx={cellSx}>{(pdc.grado_nombre || '').toUpperCase()}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Maestro
              </TableCell>
              <TableCell sx={cellSx} colSpan={3}>
                {`${pdc.docente_nombres} ${pdc.docente_apellidos}`.trim().toUpperCase()}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Área
              </TableCell>
              <TableCell sx={cellSx} colSpan={3}>
                {(pdc.materia_nombre || '').toUpperCase()}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Fechas
              </TableCell>
              <TableCell sx={cellSx} colSpan={3}>
                Del: {pdc.fecha_inicio} al {pdc.fecha_fin}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ ...cellSx, fontWeight: 700 }}>
                Trimestre
              </TableCell>
              <TableCell sx={cellSx} colSpan={3}>
                {trimestreTexto}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      {/* 2. Desarrollo + Objetivo holístico de nivel */}
      <Typography variant="caption" fontWeight={800} sx={{ display: 'block', mb: 0.8, color: accentColor }}>
        2. DESARROLLO
      </Typography>

      {contenido.objetivo_holistico_nivel !== undefined && contenido.objetivo_holistico_nivel !== null && (
        <Box
          sx={{
            mb: 2,
            p: 1.6,
            borderRadius: '10px',
            border: `1px solid ${borderColor}`,
            bgcolor: isDark ? alpha('#fff', 0.015) : alpha('#f8fafc', 0.8),
          }}
        >
          <Typography variant="caption" fontWeight={800} sx={{ display: 'block', mb: 0.4 }}>
            Objetivo holístico de nivel
          </Typography>
          <PdcCelda
            label="Objetivo holístico de nivel"
            value={contenido.objetivo_holistico_nivel}
            onChange={(val) => onChange({ ...contenido, objetivo_holistico_nivel: val })}
            readOnly={readOnly}
            minRows={2}
          />
        </Box>
      )}

      {/* Tabla 2: Desarrollo Curricular */}
      <TableContainer sx={{ overflowX: 'auto', borderRadius: '10px', '@media print': { overflowX: 'visible' } }}>
        <Table
          size="small"
          sx={{
            minWidth: 960,
            borderCollapse: 'collapse',
            '@media print': {
              minWidth: '100%',
              width: '100%',
              tableLayout: 'fixed',
              '& .MuiTableCell-root': { p: 0.6, fontSize: '0.68rem', wordBreak: 'break-word' },
              '& .MuiInputBase-input': { fontSize: '0.68rem !important', lineHeight: '1.35 !important' },
            },
          }}
        >
          <TableHead>
            <TableRow sx={{ bgcolor: headerBg }}>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '12%' }}>Objetivo de aprendizaje</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '10%' }}>Contenidos</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '42%' }}>Momentos del proceso formativo</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '12%' }}>Recursos</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '8%' }}>Períodos</TableCell>
              <TableCell sx={{ ...cellSx, fontWeight: 800, width: '16%' }}>Criterios de evaluación</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {contenido.bloques.map((bloque, idx) => (
              <TableRow key={idx}>
                {/* Objetivo de aprendizaje (combinado verticalmente) */}
                {idx === 0 && (
                  <TableCell rowSpan={rowCount} sx={cellSx}>
                    <PdcCelda
                      label="Objetivo de aprendizaje"
                      value={contenido.objetivo_aprendizaje}
                      onChange={(val) => onChange({ ...contenido, objetivo_aprendizaje: val })}
                      readOnly={readOnly}
                      minRows={6}
                    />
                  </TableCell>
                )}

                {/* Contenidos */}
                <TableCell sx={cellSx}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 0.5, mb: 1 }}>
                    <PdcCelda
                      label={`Título semana ${idx + 1}`}
                      value={bloque.titulo}
                      onChange={(val) => updateBloque(idx, { titulo: val })}
                      readOnly={readOnly}
                      bold
                    />
                    {!readOnly && contenido.bloques.length > 1 && (
                      <Tooltip title="Quitar semana">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => removeSemana(idx)}
                          aria-label={`Quitar semana ${idx + 1}`}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 0.5 }}>
                    Subtemas (uno por línea):
                  </Typography>
                  <PdcCelda
                    label={`Subtemas semana ${idx + 1}`}
                    value={bloque.contenidos.join('\n')}
                    onChange={(val) =>
                      updateBloque(idx, {
                        contenidos: val.split('\n').map((s) => s.trimStart()),
                      })
                    }
                    readOnly={readOnly}
                    minRows={3}
                  />
                </TableCell>

                {/* Momentos del proceso formativo */}
                <TableCell sx={cellSx}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2 }}>
                    {(['practica', 'teoria', 'valoracion', 'produccion'] as const).map((mKey) => {
                      const etiquetas = {
                        practica: 'PRÁCTICA',
                        teoria: 'TEORÍA',
                        valoracion: 'VALORACIÓN',
                        produccion: 'PRODUCCIÓN',
                      };
                      return (
                        <Box key={mKey}>
                          <Chip
                            label={etiquetas[mKey]}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.64rem',
                              fontWeight: 800,
                              mb: 0.4,
                              bgcolor: alpha(accentColor, 0.12),
                              color: accentColor,
                            }}
                          />
                          <PdcCelda
                            label={`${etiquetas[mKey]} semana ${idx + 1}`}
                            value={bloque.momentos[mKey]}
                            onChange={(val) => updateMomento(idx, mKey, val)}
                            readOnly={readOnly}
                            minRows={2}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                </TableCell>

                {/* Recursos */}
                <TableCell sx={cellSx}>
                  <PdcCelda
                    label={`Recursos semana ${idx + 1}`}
                    value={bloque.recursos}
                    onChange={(val) => updateBloque(idx, { recursos: val })}
                    readOnly={readOnly}
                    minRows={3}
                  />
                </TableCell>

                {/* Periodos */}
                <TableCell sx={cellSx}>
                  <PdcCelda
                    label={`Periodos semana ${idx + 1}`}
                    value={bloque.periodos}
                    onChange={(val) => updateBloque(idx, { periodos: val })}
                    readOnly={readOnly}
                  />
                </TableCell>

                {/* Criterios de evaluación (combinado verticalmente como un bloque continuo) */}
                {idx === 0 && (
                  <TableCell rowSpan={rowCount} sx={cellSx}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {(['SER', 'SABER', 'HACER'] as const).map((dim) => (
                        <Box key={dim}>
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.2 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                fontWeight: 800,
                                fontSize: '0.78rem',
                                textDecoration: 'underline',
                                color: 'text.primary',
                              }}
                            >
                              {dim}:
                            </Typography>
                            {!readOnly && contenido.criterios[dim].length < 8 && (
                              <Tooltip title={`Añadir criterio ${dim}`}>
                                <IconButton
                                  size="small"
                                  onClick={() => addCriterio(dim)}
                                  aria-label={`Añadir criterio ${dim}`}
                                  sx={{ color: accentColor, p: 0.3, '@media print': { display: 'none' } }}
                                >
                                  <AddIcon sx={{ fontSize: 16 }} />
                                </IconButton>
                              </Tooltip>
                            )}
                          </Box>
                          {contenido.criterios[dim].map((c, cIdx) => (
                            <Box key={cIdx} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.4, mb: 0.25 }}>
                              <Typography variant="caption" sx={{ mt: 0.45, fontWeight: 700, lineHeight: 1.2 }}>
                                •
                              </Typography>
                              <PdcCelda
                                label={`Criterio ${dim} ${cIdx + 1}`}
                                value={c}
                                onChange={(val) => updateCriterio(dim, cIdx, val)}
                                readOnly={readOnly}
                              />
                              {!readOnly && contenido.criterios[dim].length > 1 && (
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => removeCriterio(dim, cIdx)}
                                  aria-label={`Quitar criterio ${dim} ${cIdx + 1}`}
                                  sx={{ p: 0.2, '@media print': { display: 'none' } }}
                                >
                                  <DeleteIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                              )}
                            </Box>
                          ))}
                        </Box>
                      ))}
                    </Box>
                  </TableCell>
                )}
              </TableRow>
            ))}

            {/* Adaptaciones curriculares generales dentro de la tabla (Col 0 vacía, Col 1..4 combinadas, Col 5 vacía) */}
            {contenido.adaptaciones_generales !== null && (
              <TableRow>
                <TableCell sx={cellSx} />
                <TableCell sx={cellSx} colSpan={4}>
                  <Typography variant="caption" fontWeight={800} sx={{ display: 'block', mb: 0.4 }}>
                    Adaptaciones curriculares: (Estudiantes con: dificultades en el aprendizaje, o ritmos de aprendizaje distinto y otros)
                  </Typography>
                  <PdcCelda
                    label="Adaptaciones generales"
                    value={contenido.adaptaciones_generales}
                    onChange={(val) => onChange({ ...contenido, adaptaciones_generales: val })}
                    readOnly={readOnly}
                    minRows={2}
                  />
                </TableCell>
                <TableCell sx={cellSx} />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {!readOnly && contenido.bloques.length < 12 && (
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-start' }}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<AddIcon />}
            onClick={addSemana}
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: '10px',
              color: accentColor,
              borderColor: alpha(accentColor, 0.4),
              '&:hover': {
                borderColor: accentColor,
                bgcolor: alpha(accentColor, 0.08),
              },
            }}
          >
            Añadir semana ({contenido.bloques.length}/12)
          </Button>
        </Box>
      )}

      {/* Adaptaciones Curriculares Significativas */}
      {contenido.adaptaciones_significativas !== null && (
        <Box sx={{ mt: 3.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 4, height: 18, borderRadius: 2, bgcolor: accentColor }} />
              <Typography variant="subtitle2" fontWeight={800}>
                ADAPTACIONES CURRICULARES SIGNIFICATIVAS
              </Typography>
            </Box>
            {!readOnly && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addAdaptacionSig}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '10px',
                  color: accentColor,
                  borderColor: alpha(accentColor, 0.35),
                }}
              >
                Añadir fila
              </Button>
            )}
          </Box>
          <TableContainer sx={{ overflowX: 'auto', borderRadius: '10px' }}>
                <Table size="small" sx={{ minWidth: 720, borderCollapse: 'collapse' }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: headerBg }}>
                      <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Contenidos</TableCell>
                      <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Discapacidad/TDH/TEA y otros</TableCell>
                      <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Adaptaciones</TableCell>
                      <TableCell sx={{ ...cellSx, fontWeight: 700 }}>Criterio de evaluación</TableCell>
                      {!readOnly && <TableCell sx={{ ...cellSx, width: 48 }} />}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {contenido.adaptaciones_significativas.map((row, rIdx) => (
                      <TableRow key={rIdx}>
                        <TableCell sx={cellSx}>
                          <PdcCelda
                            label={`Adaptación contenido ${rIdx + 1}`}
                            value={row.contenido}
                            onChange={(v) => updateAdaptacionSig(rIdx, { contenido: v })}
                            readOnly={readOnly}
                          />
                        </TableCell>
                        <TableCell sx={cellSx}>
                          <PdcCelda
                            label={`Adaptación necesidad ${rIdx + 1}`}
                            value={row.necesidad}
                            onChange={(v) => updateAdaptacionSig(rIdx, { necesidad: v })}
                            readOnly={readOnly}
                          />
                        </TableCell>
                        <TableCell sx={cellSx}>
                          <PdcCelda
                            label={`Adaptación detalle ${rIdx + 1}`}
                            value={row.adaptacion}
                            onChange={(v) => updateAdaptacionSig(rIdx, { adaptacion: v })}
                            readOnly={readOnly}
                          />
                        </TableCell>
                        <TableCell sx={cellSx}>
                          <PdcCelda
                            label={`Adaptación criterio ${rIdx + 1}`}
                            value={row.criterio}
                            onChange={(v) => updateAdaptacionSig(rIdx, { criterio: v })}
                            readOnly={readOnly}
                          />
                        </TableCell>
                        {!readOnly && (
                          <TableCell sx={cellSx}>
                            <IconButton size="small" color="error" onClick={() => removeAdaptacionSig(rIdx)}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
        </Box>
      )}

      {/* Firmas */}
      <Box
        sx={{
          mt: 5,
          pt: 3,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 4,
          textAlign: 'center',
        }}
      >
        <Box>
          <Box sx={{ width: '65%', mx: 'auto', borderTop: `1px solid ${borderColor}`, pt: 0.8 }}>
            <Typography variant="caption" fontWeight={700} display="block">
              Firma del Maestro(a)
            </Typography>
          </Box>
        </Box>
        <Box>
          <Box sx={{ width: '65%', mx: 'auto', borderTop: `1px solid ${borderColor}`, pt: 0.8 }}>
            <Typography variant="caption" fontWeight={700} display="block">
              Firma del Director(a)
            </Typography>
          </Box>
        </Box>
      </Box>
    </Paper>
  );
};
