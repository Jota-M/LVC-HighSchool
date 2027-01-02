'use client';

import { useRouter } from 'next/navigation';
import { getRoleBasedRoute } from '../../lib/roleRoutes';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { isAxiosError } from 'axios';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  useTheme,
  Container,
  Grid,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VerifiedIcon from '@mui/icons-material/Verified';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import GroupsIcon from '@mui/icons-material/Groups';
import Header from './Header';

export default function LoginPage() {
  const { user, login, loading: authLoading } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  
  const [credential, setCredential] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading || !user) return;

    const roles = user.roles?.map((role) => role.nombre) ?? [];
    router.replace(getRoleBasedRoute(roles));
  }, [authLoading, router, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const fullUser = await login(credential, password);
      const roles = fullUser?.roles?.map((role) => role.nombre) ?? [];
      router.replace(getRoleBasedRoute(roles));
    } catch (err: unknown) {
      const message = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message || err.message
        : err instanceof Error
          ? err.message
          : 'Error al iniciar sesión';

      setError(message || 'Error al iniciar sesión');
      setLoading(false);
    }
  };

  if (authLoading || user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress sx={{ color: isDark ? '#facc15' : '#0288d1' }} />
      </Box>
    );
  }

  const brand = isDark ? '#facc15' : '#0288d1';
  const colors = {
    cardBg: isDark ? 'rgba(9, 16, 29, 0.96)' : '#ffffff',
    borderColor: isDark ? 'rgba(250, 204, 21, 0.22)' : 'rgba(15, 23, 42, 0.10)',
    textPrimary: isDark ? '#ffffff' : '#0f172a',
    textSecondary: isDark ? 'rgba(255, 255, 255, 0.72)' : '#475569',
    inputBg: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(2, 136, 209, 0.03)',
    inputBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.16)',
    iconColor: brand,
    headingColor: isDark ? '#facc15' : '#01579b',
    leftBg: isDark
      ? 'linear-gradient(145deg, rgba(9, 16, 29, 0.94) 0%, rgba(15, 29, 56, 0.94) 100%)'
      : 'linear-gradient(145deg, #014f86 0%, #01579b 52%, #0277bd 100%)',
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      background: colors.inputBg,
      borderRadius: '14px',
      transition: 'border-color 0.2s, box-shadow 0.2s',
      '& fieldset': {
        borderColor: colors.inputBorder,
        borderRadius: '14px',
      },
      '&:hover fieldset': {
        borderColor: isDark ? 'rgba(250, 204, 21, 0.5)' : 'rgba(2, 136, 209, 0.5)',
      },
      '&.Mui-focused fieldset': {
        borderColor: brand,
        borderWidth: '1.5px',
        borderRadius: '14px',
      },
      '&.Mui-focused': {
        boxShadow: isDark
          ? '0 0 0 3px rgba(250, 204, 21, 0.12)'
          : '0 0 0 3px rgba(2, 136, 209, 0.12)',
      },
    },
    '& .MuiInputLabel-root': {
      color: colors.textSecondary,
      '&.Mui-focused': {
        color: brand,
      },
    },
    '& .MuiInputBase-input': {
      color: colors.textPrimary,
    },
  };

  return (
    <>
    <Header />
    <Box
      sx={{
        pt: { xs: 8 },
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Capa Día (modo claro) */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundImage: {
            xs: "linear-gradient(135deg, rgba(1, 55, 105, 0.44), rgba(15, 23, 42, 0.38)), url('/Fondos/fondo-mobile-w.webp')",
            md: "linear-gradient(135deg, rgba(1, 55, 105, 0.44), rgba(15, 23, 42, 0.38)), url('/Fondos/fondo-w.webp')",
          },
          opacity: isDark ? 0 : 1,
          transition: 'opacity 0.85s ease-in-out',
        }}
      />

      {/* Capa Noche (modo oscuro) */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundImage: {
            xs: "linear-gradient(135deg, rgba(6, 12, 24, 0.65), rgba(6, 12, 24, 0.58)), url('/Fondos/fondo-mobile.webp')",
            md: "linear-gradient(135deg, rgba(6, 12, 24, 0.65), rgba(6, 12, 24, 0.58)), url('/Fondos/fondo.webp')",
          },
          opacity: isDark ? 1 : 0,
          transition: 'opacity 0.85s ease-in-out',
        }}
      />
      <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1, py: 4 }}>
        <Grid
          container
          spacing={0}
          sx={{
            minHeight: '500px',
            borderRadius: '20px',
            overflow: 'hidden',
            boxShadow: isDark
              ? '0 24px 60px rgba(0, 0, 0, 0.65)'
              : '0 24px 60px rgba(15, 23, 42, 0.28)',
            border: `1px solid ${colors.borderColor}`,
          }}
        >
          {/* Columna Izquierda - Información */}
          <Grid size={{xs:12, md:6}} sx={{ display: { xs: 'none', md: 'flex' } }}>
            <Box
              sx={{
                width: '100%',
                background: colors.leftBg,
                backdropFilter: 'blur(20px)',
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: '-50%',
                  left: '-50%',
                  width: '200%',
                  height: '200%',
                  background: isDark
                    ? 'radial-gradient(circle, rgba(250, 204, 21, 0.14) 0%, transparent 65%)'
                    : 'radial-gradient(circle, rgba(250, 204, 21, 0.18) 0%, transparent 60%)',
                  animation: 'pulse 8s ease-in-out infinite',
                  '@keyframes pulse': {
                    '0%, 100%': { opacity: 0.35, transform: 'scale(1)' },
                    '50%': { opacity: 0.65, transform: 'scale(1.08)' },
                  },
                },
              }}
            >
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                {/* Logo */}
                <Box sx={{ textAlign: 'center', mb: 3.5 }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 2,
                      borderRadius: '18px',
                      background: 'rgba(255, 255, 255, 0.14)',
                      border: '1px solid rgba(250, 204, 21, 0.45)',
                      backdropFilter: 'blur(8px)',
                      mb: 2,
                    }}
                  >
                    <img src="/logo.png" style={{ width: 96 }} alt="La Voz de Cristo" />
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 700,
                      color: '#fde047',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      mb: 0.5,
                      fontSize: '0.75rem',
                    }}
                  >
                    Unidad Educativa Particular
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 800,
                      color: '#ffffff',
                      mb: 0.75,
                      fontSize: '1.5rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.02em',
                    }}
                  >
                    La Voz de Cristo
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: 'rgba(255, 255, 255, 0.82)',
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: '0.8rem',
                      fontStyle: 'italic',
                    }}
                  >
                    &quot;Educación con valores y excelencia&quot;
                  </Typography>
                </Box>

                {/* Características */}
                <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: '10px',
                        display: 'flex',
                        background: 'rgba(250, 204, 21, 0.18)',
                        border: '1px solid rgba(250, 204, 21, 0.35)',
                      }}
                    >
                      <VerifiedIcon sx={{ color: '#facc15', fontSize: 22 }} />
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          color: '#ffffff',
                          fontWeight: 700,
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: '0.85rem',
                        }}
                      >
                        Valores Cristianos
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.78)',
                          fontSize: '0.75rem',
                        }}
                      >
                        Formación integral basada en principios
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: '10px',
                        display: 'flex',
                        background: 'rgba(125, 211, 252, 0.18)',
                        border: '1px solid rgba(125, 211, 252, 0.35)',
                      }}
                    >
                      <AutoStoriesIcon sx={{ color: '#7dd3fc', fontSize: 22 }} />
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          color: '#ffffff',
                          fontWeight: 700,
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: '0.85rem',
                        }}
                      >
                        Excelencia Académica
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.78)',
                          fontSize: '0.75rem',
                        }}
                      >
                        Educación de calidad para el futuro
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: '10px',
                        display: 'flex',
                        background: 'rgba(250, 204, 21, 0.18)',
                        border: '1px solid rgba(250, 204, 21, 0.35)',
                      }}
                    >
                      <GroupsIcon sx={{ color: '#facc15', fontSize: 22 }} />
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          color: '#ffffff',
                          fontWeight: 700,
                          fontFamily: "'Montserrat', sans-serif",
                          fontSize: '0.85rem',
                        }}
                      >
                        Comunidad Educativa
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'rgba(255, 255, 255, 0.78)',
                          fontSize: '0.75rem',
                        }}
                      >
                        Juntos construimos conocimiento
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Box>
          </Grid>

          {/* Columna Derecha - Login Form */}
          <Grid size={{xs:12, md:6}}>
            <Card
              elevation={0}
              sx={{
                width: '100%',
                height: '100%',
                background: colors.cardBg,
                backdropFilter: 'blur(20px)',
                borderRadius: 0,
                boxShadow: 'none',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: isDark
                    ? 'linear-gradient(90deg, #facc15, #38bdf8, #facc15)'
                    : 'linear-gradient(90deg, #01579b, #0288d1, #facc15)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 3s linear infinite',
                  '@keyframes shimmer': {
                    '0%': { backgroundPosition: '200% 0' },
                    '100%': { backgroundPosition: '-200% 0' },
                  },
                },
              }}
            >
              <CardContent sx={{ p: { xs: 3, sm: 4, md: 4.5 } }}>
                {/* Logo móvil */}
                <Box sx={{ textAlign: 'center', mb: 3, display: { xs: 'block', md: 'none' } }}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      p: 1.5,
                      borderRadius: '16px',
                      background: isDark
                        ? 'rgba(250, 204, 21, 0.12)'
                        : 'rgba(2, 136, 209, 0.08)',
                      border: `1px solid ${isDark ? 'rgba(250, 204, 21, 0.3)' : 'rgba(2, 136, 209, 0.25)'}`,
                      mb: 1.5,
                    }}
                  >
                    <img src="/logo.png" style={{ width: 64 }} alt="La Voz de Cristo" />
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 800,
                      color: isDark ? '#ffffff' : '#01579b',
                      fontSize: '1.1rem',
                    }}
                  >
                    La Voz de Cristo
                  </Typography>
                </Box>

                <Box sx={{ textAlign: 'center', mb: 3.5 }}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 800,
                      fontFamily: "'Montserrat', sans-serif",
                      color: colors.headingColor,
                      mb: 0.5,
                      letterSpacing: '-0.02em',
                      fontSize: { xs: '1.55rem', sm: '1.7rem' },
                    }}
                  >
                    Bienvenido
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: colors.textSecondary,
                      fontSize: '0.86rem',
                      fontFamily: "'Montserrat', sans-serif",
                    }}
                  >
                    Ingresa tus credenciales para continuar
                  </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
                    {error && (
                      <Alert
                        severity="error"
                        sx={{
                          background: isDark ? 'rgba(239, 68, 68, 0.12)' : 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          borderRadius: '12px',
                          color: isDark ? '#fca5a5' : '#dc2626',
                          fontSize: '0.85rem',
                          py: 0.5,
                          '& .MuiAlert-icon': { color: isDark ? '#fca5a5' : '#dc2626' },
                        }}
                      >
                        {error}
                      </Alert>
                    )}

                    <TextField
                      fullWidth
                      label="Usuario o Email"
                      value={credential}
                      onChange={(e) => setCredential(e.target.value)}
                      disabled={loading}
                      sx={inputSx}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonOutlineIcon sx={{ color: colors.iconColor }} />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Contraseña"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      sx={inputSx}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockOutlinedIcon sx={{ color: colors.iconColor }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => setShowPassword(!showPassword)}
                              edge="end"
                              sx={{ color: colors.textSecondary }}
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />

                    <Button
                      type="submit"
                      fullWidth
                      variant="contained"
                      size="large"
                      disabled={loading || !credential || !password}
                      sx={{
                        mt: 0.5,
                        background: isDark
                          ? 'linear-gradient(135deg, #facc15 0%, #eab308 100%)'
                          : 'linear-gradient(135deg, #0288d1 0%, #01579b 100%)',
                        color: isDark ? '#0f172a' : '#ffffff',
                        py: 1.5,
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        fontFamily: "'Montserrat', sans-serif",
                        borderRadius: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        boxShadow: isDark
                          ? '0 6px 18px rgba(250, 204, 21, 0.30)'
                          : '0 6px 18px rgba(2, 136, 209, 0.35)',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          background: isDark
                            ? 'linear-gradient(135deg, #fde047 0%, #ca8a04 100%)'
                            : 'linear-gradient(135deg, #0277bd 0%, #014377 100%)',
                          boxShadow: isDark
                            ? '0 8px 22px rgba(250, 204, 21, 0.42)'
                            : '0 8px 22px rgba(2, 136, 209, 0.45)',
                          transform: 'translateY(-1px)',
                        },
                        '&.Mui-disabled': {
                          background: isDark ? 'rgba(250, 204, 21, 0.18)' : '#e2e8f0',
                          color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#64748b',
                          boxShadow: 'none',
                        },
                      }}
                    >
                      {loading ? (
                        <CircularProgress size={24} sx={{ color: isDark ? '#0f172a' : '#fff' }} />
                      ) : (
                        'Iniciar Sesión'
                      )}
                    </Button>
                  </Box>
                </form>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
    </>
  );
}
