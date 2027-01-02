import React from "react";
import '@fontsource/roboto';
import {
  Typography,
  useTheme,
  Button,
  Box,
  keyframes,
} from "@mui/material";
import Navbar from "./Navbar";

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

function Landing() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      id="Inicio"
      sx={{
        position: "relative",
        width: "100%",
        minHeight: "100vh",
        overflow: "hidden",
        px: { xs: 2.5, md: 4 },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Capa Día (modo claro) */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: { xs: "scroll", md: "fixed" },
          backgroundImage: {
            xs: "linear-gradient(to bottom, rgba(6, 12, 24, 0.68) 0%, rgba(6, 12, 24, 0.56) 60%, rgba(6, 12, 24, 0.42) 100%), url('/Fondos/fondo-mobile-w.webp')",
            md: "linear-gradient(to bottom, rgba(0, 0, 0, 0.42) 0%, transparent 24%), linear-gradient(to right, rgba(6, 12, 24, 0.80) 0%, rgba(6, 12, 24, 0.46) 44%, rgba(6, 12, 24, 0.12) 70%, transparent 100%), url('/Fondos/fondo-w.webp')",
          },
          opacity: isDark ? 0 : 1,
          transition: "opacity 0.85s ease-in-out",
        }}
      />

      {/* Capa Noche (modo oscuro) */}
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 0,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: { xs: "scroll", md: "fixed" },
          backgroundImage: {
            xs: "linear-gradient(to bottom, rgba(2, 6, 16, 0.72) 0%, rgba(2, 6, 16, 0.58) 60%, rgba(2, 6, 16, 0.42) 100%), url('/Fondos/fondo-mobile.webp')",
            md: "linear-gradient(to bottom, rgba(2, 6, 16, 0.45) 0%, transparent 24%), linear-gradient(to right, rgba(2, 6, 16, 0.82) 0%, rgba(2, 6, 16, 0.46) 46%, rgba(2, 6, 16, 0.14) 72%, transparent 100%), url('/Fondos/fondo.webp')",
          },
          opacity: isDark ? 1 : 0,
          transition: "opacity 0.85s ease-in-out",
        }}
      />

      <link
        href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Bebas+Neue&display=swap"
        rel="stylesheet"
      />
      <Navbar />

      <Box
        sx={{
          maxWidth: "1200px",
          width: "100%",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          alignItems: "center",
          gap: 6,
          position: "relative",
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            width: { xs: "100%", md: "95%" },
            textAlign: { xs: "center", md: "left" },
          }}
        >
          <Box sx={{ mb: 1.5 }}>
            <Typography
              variant="h1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: { xs: "1.35rem", sm: "1.9rem", md: "2.35rem" },
                fontWeight: 800,
                color: "#ffffff",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                lineHeight: 1.15,
                mb: 0.75,
                textShadow: "0 2px 14px rgba(0, 0, 0, 0.45)",
                animation: `${fadeInUp} 0.6s ease-out both`,
              }}
            >
              Educación Con
            </Typography>

            <Typography
              variant="h1"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                fontSize: { xs: "2.1rem", sm: "2.9rem", md: "3.3rem" },
                fontWeight: 900,
                color: "#facc15",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                lineHeight: 1.1,
                textShadow: "0 3px 18px rgba(0, 0, 0, 0.48)",
                animation: `${fadeInUp} 0.7s ease-out 0.12s both`,
              }}
            >
              Valores Cristianos
            </Typography>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography
              variant="h2"
              sx={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: { xs: "1.85rem", sm: "2.5rem", md: "2.95rem" },
                fontWeight: 400,
                color: "#ffffff",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                lineHeight: 1.1,
                textShadow: "0 2px 12px rgba(0, 0, 0, 0.45)",
                animation: `${fadeInUp} 0.7s ease-out 0.25s both`,
              }}
            >
              y Excelencia Académica
            </Typography>

            <Box
              sx={{
                width: "100%",
                maxWidth: "280px",
                height: "3px",
                borderRadius: "2px",
                mt: 1,
                mx: { xs: "auto", md: 0 },
                background:
                  "linear-gradient(90deg, #facc15, #38bdf8, transparent)",
                animation: `${fadeIn} 0.6s ease-out 0.4s both`,
              }}
            />
          </Box>

          <Typography
            variant="h3"
            sx={{
              fontSize: { xs: "0.95rem", sm: "1.1rem", md: "1.05rem" },
              fontWeight: 500,
              color: "rgba(255, 255, 255, 0.90)",
              fontFamily: "'Montserrat', sans-serif",
              textShadow: "0 1px 8px rgba(0, 0, 0, 0.45)",
              animation: `${fadeIn} 0.6s ease-out 0.45s both`,
            }}
          >
            Unidad Educativa Particular La Voz de Cristo.
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: 2,
              justifyContent: { xs: "center", md: "flex-start" },
              mt: 4,
              animation: `${fadeIn} 0.6s ease-out 0.6s both`,
            }}
          >
            <Button
              href="#Nosotros"
              variant="contained"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                backgroundColor: "#facc15",
                color: "#0f172a",
                px: 4,
                py: 1.4,
                fontWeight: 800,
                borderRadius: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                boxShadow: "0 6px 20px rgba(0, 0, 0, 0.30)",
                "&:hover": {
                  backgroundColor: "#eab308",
                  transform: { xs: "none", md: "translateY(-2px)" },
                  boxShadow: "0 10px 26px rgba(250, 204, 21, 0.35)",
                },
                transition: "all 0.25s ease",
              }}
            >
              Conócenos
            </Button>

            <Button
              href="#Contactos"
              variant="outlined"
              sx={{
                fontFamily: "'Montserrat', sans-serif",
                backgroundColor: "rgba(6, 12, 24, 0.52)",
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                color: "#ffffff",
                borderColor: "rgba(255, 255, 255, 0.60)",
                borderWidth: "1.5px",
                px: 4,
                py: 1.4,
                fontWeight: 700,
                borderRadius: "10px",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
                "&:hover": {
                  backgroundColor: "#0277bd",
                  borderColor: "#0277bd",
                  color: "#ffffff",
                  transform: { xs: "none", md: "translateY(-2px)" },
                  boxShadow: "0 10px 24px rgba(2, 119, 189, 0.38)",
                },
                transition: "all 0.25s ease",
              }}
            >
              Solicitar información
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default Landing;
