// components/cursosVacacionales/PaquetesTable.tsx
'use client';
import React, { useState } from 'react';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Tooltip,
  TextField,
  InputAdornment,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  useTheme,
  alpha,
  Typography,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  LocalOffer,
  CheckCircle,
  Cancel,
  School,
  CalendarMonth,
} from '@mui/icons-material';
import { PaqueteVacacional } from '@/types/cursoVacacionalTypes';
import { usePeriodosVacacionales } from '@/hooks/useCursosVacacionales';

interface PaquetesTableProps {
  paquetes: PaqueteVacacional[];
  isLoading: boolean;
  onSearch: (search: string) => void;
  onEdit: (paquete: PaqueteVacacional) => void;
  onDelete: (paquete: PaqueteVacacional) => void;
  onFilterChange: (periodo_vacacional_id?: number, activo?: boolean) => void;
}

export const PaquetesTable: React.FC<PaquetesTableProps> = ({
  paquetes,
  isLoading,
  onSearch,
  onEdit,
  onDelete,
  onFilterChange,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [searchValue, setSearchValue] = useState('');
  const [periodoFilter, setPeriodoFilter] = useState<string>('todos');
  const [activoFilter, setActivoFilter] = useState<string>('todos');
  const { periodos } = usePeriodosVacacionales({ limit: 100 });

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    onSearch(value);
  };

  const handlePeriodoFilterChange = (event: any) => {
    const value = event.target.value;
    setPeriodoFilter(value);
    onFilterChange(
      value === 'todos' ? undefined : Number(value),
      activoFilter === 'todos' ? undefined : activoFilter === 'activo'
    );
  };

  const handleActivoFilterChange = (event: any) => {
    const value = event.target.value;
    setActivoFilter(value);
    onFilterChange(
      periodoFilter === 'todos' ? undefined : Number(periodoFilter),
      value === 'todos' ? undefined : value === 'activo'
    );
  };

  return (
    <Card
      sx={{
        borderRadius: '20px',
        background: isDark
          ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.9) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(248, 250, 252, 0.9) 100%)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}`,
        overflow: 'hidden',
      }}
    >
      {/* Filtros y búsqueda */}
      <Box sx={{ p: 3, borderBottom: `1px solid ${isDark ? alpha('#fff', 0.1) : alpha('#000', 0.05)}` }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            fullWidth
            size="small"
            placeholder="Buscar paquete por nombre o descripción..."
            value={searchValue}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              sx: { borderRadius: '12px' },
            }}
          />

          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Periodo</InputLabel>
            <Select
              value={periodoFilter}
              label="Periodo"
              onChange={handlePeriodoFilterChange}
              sx={{ borderRadius: '12px' }}
            >
              <MenuItem value="todos">Todos los periodos</MenuItem>
              {periodos.map((p) => (
                <MenuItem key={p.id} value={p.id.toString()}>
                  {p.nombre} ({p.anio})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Estado</InputLabel>
            <Select
              value={activoFilter}
              label="Estado"
              onChange={handleActivoFilterChange}
              sx={{ borderRadius: '12px' }}
            >
              <MenuItem value="todos">Todos</MenuItem>
              <MenuItem value="activo">Activos</MenuItem>
              <MenuItem value="inactivo">Inactivos</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>

      {/* Tabla */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow
              sx={{
                bgcolor: isDark ? alpha('#facc15', 0.08) : alpha('#0288d1', 0.08),
              }}
            >
              <TableCell sx={{ fontWeight: 700 }}>Paquete / Tarifa</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Periodo</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">Tipo / Cursos</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Precio</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Precio / Curso</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">Inscripciones</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="center">Estado</TableCell>
              <TableCell sx={{ fontWeight: 700 }} align="right">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              [...Array(4)].map((_, index) => (
                <TableRow key={index}>
                  {[...Array(8)].map((__, cellIdx) => (
                    <TableCell key={cellIdx}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : paquetes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                  <LocalOffer sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="h6" color="text.secondary">
                    No se encontraron paquetes
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Crea un nuevo paquete para configurar precios promocionales por cantidad de cursos.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              paquetes.map((paquete) => {
                const esVolumen = paquete.tipo_regla === 'precio_unitario_desde';
                const precioNum = Number(paquete.precio);
                const precioPorCurso = esVolumen
                  ? precioNum
                  : paquete.cantidad_cursos > 0
                  ? precioNum / paquete.cantidad_cursos
                  : precioNum;

                return (
                  <TableRow
                    key={paquete.id}
                    hover
                    sx={{
                      '&:hover': {
                        bgcolor: isDark ? alpha('#fff', 0.03) : alpha('#0288d1', 0.03),
                      },
                    }}
                  >
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          {paquete.nombre}
                        </Typography>
                        {paquete.descripcion && (
                          <Typography variant="caption" color="text.secondary">
                            {paquete.descripcion}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        icon={<CalendarMonth sx={{ fontSize: 16 }} />}
                        label={paquete.periodo_nombre || 'Sin periodo'}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Stack spacing={0.5} alignItems="center">
                        <Chip
                          icon={esVolumen ? <LocalOffer sx={{ fontSize: 14 }} /> : <School sx={{ fontSize: 14 }} />}
                          label={
                            esVolumen
                              ? `Desde ${paquete.cantidad_cursos}+ cursos`
                              : `Pack ×${paquete.cantidad_cursos}`
                          }
                          size="small"
                          sx={{
                            bgcolor: alpha(esVolumen ? '#8b5cf6' : '#3b82f6', 0.12),
                            color: esVolumen ? (isDark ? '#c4b5fd' : '#6d28d9') : '#3b82f6',
                            fontWeight: 700,
                            '& .MuiChip-icon': {
                              color: esVolumen ? (isDark ? '#c4b5fd' : '#6d28d9') : '#3b82f6',
                            },
                          }}
                        />
                        {esVolumen && (
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                            Acumulable por CI
                          </Typography>
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell align="right">
                      {esVolumen ? (
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: isDark ? '#c4b5fd' : '#6d28d9' }}>
                            Bs. {precioNum.toFixed(2)} / curso
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            desde Bs. {(precioNum * paquete.cantidad_cursos).toFixed(2)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#10b981' }}>
                          Bs. {precioNum.toFixed(2)}
                        </Typography>
                      )}
                    </TableCell>

                    <TableCell align="right">
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: esVolumen ? 700 : 400 }}>
                        Bs. {precioPorCurso.toFixed(2)}
                      </Typography>
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        label={paquete.total_inscripciones ?? 0}
                        size="small"
                        variant="outlined"
                        sx={{ fontWeight: 600 }}
                      />
                    </TableCell>

                    <TableCell align="center">
                      <Chip
                        icon={paquete.activo ? <CheckCircle sx={{ fontSize: 16 }} /> : <Cancel sx={{ fontSize: 16 }} />}
                        label={paquete.activo ? 'Activo' : 'Inactivo'}
                        size="small"
                        sx={{
                          bgcolor: alpha(paquete.activo ? '#10b981' : '#ef4444', 0.1),
                          color: paquete.activo ? '#10b981' : '#ef4444',
                          fontWeight: 600,
                          '& .MuiChip-icon': {
                            color: paquete.activo ? '#10b981' : '#ef4444',
                          },
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Tooltip title="Editar paquete">
                          <IconButton
                            size="small"
                            onClick={() => onEdit(paquete)}
                            sx={{
                              color: isDark ? '#facc15' : '#0288d1',
                              '&:hover': {
                                bgcolor: isDark ? alpha('#facc15', 0.1) : alpha('#0288d1', 0.1),
                              },
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Eliminar paquete">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete(paquete)}
                            sx={{
                              '&:hover': {
                                bgcolor: alpha('#ef4444', 0.1),
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
};
