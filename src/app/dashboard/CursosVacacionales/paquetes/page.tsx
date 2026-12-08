// pages/CursosVacacionales/Paquetes.tsx
'use client';
import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  useTheme,
  Fade,
  keyframes,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
} from '@mui/material';
import {
  Add as AddIcon,
  LocalOffer as OfferIcon,
  ArrowBack,
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { usePaquetesVacacionalesAdmin } from '@/hooks/useCursosVacacionales';
import { PaquetesTable } from '@/components/cursosVacacionales/PaquetesTable';
import { PaqueteFormModal } from '@/components/cursosVacacionales/PaqueteFormModal';
import { PaqueteVacacional } from '@/types/cursoVacacionalTypes';

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
`;

export const Paquetes: React.FC = () => {
  const theme = useTheme();
  const router = useRouter();
  const isDark = theme.palette.mode === 'dark';

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [paqueteToEdit, setPaqueteToEdit] = useState<PaqueteVacacional | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [paqueteToDelete, setPaqueteToDelete] = useState<PaqueteVacacional | null>(null);

  const {
    paquetes,
    isLoading,
    actualizarFiltros,
    eliminar,
    isDeleting,
  } = usePaquetesVacacionalesAdmin();

  const handleBack = () => {
    router.push('/dashboard/CursosVacacionales');
  };

  const handleNuevoPaquete = () => {
    setPaqueteToEdit(null);
    setFormModalOpen(true);
  };

  const handleEdit = (paquete: PaqueteVacacional) => {
    setPaqueteToEdit(paquete);
    setFormModalOpen(true);
  };

  const handleDeleteClick = (paquete: PaqueteVacacional) => {
    setPaqueteToDelete(paquete);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (paqueteToDelete) {
      eliminar(paqueteToDelete.id);
      setDeleteDialogOpen(false);
      setPaqueteToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setPaqueteToDelete(null);
  };

  const handleCloseFormModal = () => {
    setFormModalOpen(false);
    setPaqueteToEdit(null);
  };

  const handleSearch = (search: string) => {
    actualizarFiltros({ search });
  };

  const handleFilterChange = (periodo_vacacional_id?: number, activo?: boolean) => {
    actualizarFiltros({ periodo_vacacional_id, activo });
  };

  return (
    <Box sx={{ minHeight: '100vh', py: 4 }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Fade in timeout={500}>
          <Box sx={{ mb: 4 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', md: 'center' },
                flexDirection: { xs: 'column', md: 'row' },
                gap: { xs: 2, md: 0 },
                mb: 3,
              }}
            >
              {/* IZQUIERDA: TÍTULO + PÁRRAFO */}
              <Box>
                <Button
                  startIcon={<ArrowBack />}
                  onClick={handleBack}
                  sx={{
                    mb: 2,
                    color: isDark ? '#facc15' : '#0288d1',
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: isDark ? 'rgba(250, 204, 21, 0.1)' : 'rgba(2, 136, 209, 0.1)',
                    },
                  }}
                >
                  Volver al Dashboard
                </Button>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <OfferIcon
                    sx={{
                      color: isDark ? '#facc15' : '#0288d1',
                      fontSize: 36,
                      animation: `${bounce} 1.5s infinite`,
                    }}
                  />
                  <Typography
                    variant="h1"
                    sx={{
                      fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
                      fontWeight: 800,
                      background: isDark
                        ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                        : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    Paquetes Vacacionales
                  </Typography>
                </Box>

                <Typography
                  variant="body1"
                  color="text.secondary"
                  sx={{ fontWeight: 500, letterSpacing: 0.3 }}
                >
                  Configura los paquetes promocionales y precios según la cantidad de cursos.
                </Typography>
              </Box>

              {/* DERECHA: BOTÓN NUEVO */}
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  alignItems: 'center',
                  width: { xs: '100%', md: 'auto' },
                  justifyContent: { xs: 'flex-start', md: 'flex-end' },
                }}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={handleNuevoPaquete}
                  sx={{
                    fontSize: { xs: '0.875rem', md: '1rem' },
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 4,
                    py: 1.5,
                    background: isDark
                      ? 'linear-gradient(135deg, #facc15 0%, #f59e0b 100%)'
                      : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                    color: isDark ? '#000' : '#fff',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: isDark
                        ? '0 8px 24px rgba(250, 204, 21, 0.3)'
                        : '0 8px 24px rgba(2, 136, 209, 0.3)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  Nuevo Paquete
                </Button>
              </Box>
            </Box>
          </Box>
        </Fade>

        {/* Tabla de Paquetes */}
        <Fade in timeout={700}>
          <Box>
            <PaquetesTable
              paquetes={paquetes}
              isLoading={isLoading}
              onSearch={handleSearch}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onFilterChange={handleFilterChange}
            />
          </Box>
        </Fade>
      </Container>

      {/* Modal de Formulario */}
      <PaqueteFormModal
        open={formModalOpen}
        onClose={handleCloseFormModal}
        paquete={paqueteToEdit}
      />

      {/* Dialog de confirmación de eliminación */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        PaperProps={{
          sx: {
            borderRadius: '20px',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(20px)',
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>¿Eliminar paquete?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            ¿Estás seguro de que deseas eliminar el paquete{' '}
            <strong>{paqueteToDelete?.nombre}</strong>?
            {(paqueteToDelete?.total_inscripciones ?? 0) > 0 && (
              <Box sx={{ mt: 2, color: 'warning.main' }}>
                ⚠️ Este paquete tiene {paqueteToDelete?.total_inscripciones} inscripción(es) histórica(s).
                Se desactivará para nuevas inscripciones sin afectar el historial.
              </Box>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={handleDeleteCancel}
            variant="outlined"
            sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            variant="contained"
            color="error"
            disabled={isDeleting}
            sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
          >
            {isDeleting ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Paquetes;
