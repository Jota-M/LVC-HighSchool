"use client";
import React, { useState, useEffect, useContext } from "react";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import { Box, IconButton, useTheme } from "@mui/material";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { ColorModeContext } from "../../dashboard/theme";

function Navbar() {
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("Inicio");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  const theme = useTheme();
  const colorMode = useContext(ColorModeContext);
  const isDark = theme.palette.mode === "dark";

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      const sections = ["Inicio", "Nosotros", "Niveles", "Contactos", "LogIn"];
      let current = "Inicio";
      for (const sec of sections) {
        const element = document.getElementById(sec.replace(/\s+/g, ""));
        if (element) {
          const rect = element.getBoundingClientRect();
          if (rect.top <= 120 && rect.bottom >= 120) {
            current = sec;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobile) return;

    const handleMouseMove = (e: { clientX: number; clientY: number }) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isMobile]);

  const handleLogoClick = () => {
    if (window.location.pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.location.href = "/";
    }
  };

  const menuItems = ["Inicio", "Nosotros", "Niveles", "Contactos"];

  const loginAccent = !scrolled || isDark ? "#facc15" : "#01579b";
  const loginHoverText = !scrolled || isDark ? "#0f172a" : "#ffffff";

  return (
    <>
      <div
        className={`fixed top-0 left-0 w-full z-[60] transition-all duration-700 ${
          scrolled
            ? isDark
              ? "bg-gray-900/95 backdrop-blur-xl shadow-2xl shadow-blue-500/10 border-b border-blue-500/20"
              : "bg-white/95 backdrop-blur-xl shadow-2xl shadow-blue-500/10 border-b border-blue-200/40"
            : ""
        }`}
        style={{
          animation: isMobile ? "none" : "slideDown 0.8s ease-out",
          background: !scrolled
            ? "linear-gradient(to bottom, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0.18) 65%, transparent 100%)"
            : undefined,
        }}
      >
        {/* Gradient overlay efecto glassmorphism - solo desktop */}
        {scrolled && !isMobile && (
          <div
            className="absolute inset-0 pointer-events-none opacity-50"
            style={{
              background: isDark
                ? `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.15), transparent 60%)`
                : `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(147, 197, 253, 0.2), transparent 60%)`,
            }}
          />
        )}

        <div className="container mx-auto flex justify-between items-center py-5 px-6 md:px-20 lg:px-32 relative z-10">
          {/* Logo solo */}
          <div className={`relative ${!isMobile ? "group" : ""}`}>
            {!isMobile && (
              <div className="absolute -inset-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500" />
            )}
            <img
              src="/logo.png"
              alt="Logo"
              className={`w-20 cursor-pointer relative z-10 ${
                !isMobile
                  ? "hover:scale-110 transition-all duration-500 drop-shadow-2xl hover:rotate-[5deg]"
                  : ""
              }`}
              onClick={handleLogoClick}
            />
          </div>

          {/* Desktop Nav */}
          <ul className="hidden md:flex gap-10 font-medium items-center">
            {menuItems.map((item, index) => {
              const link = `#${item.replace(/\s+/g, "")}`;
              const isActive = activeSection === item;
              const linkColor = !scrolled
                ? isActive
                  ? "#facc15"
                  : "#ffffff"
                : isDark
                ? isActive
                  ? "#facc15"
                  : "#e5e7eb"
                : isActive
                ? "#01579b"
                : "#334155";
              const hoverColor = !scrolled || isDark ? "#fde047" : "#01579b";
              const underlineGradient =
                !scrolled || isDark
                  ? "linear-gradient(90deg, #facc15, #38bdf8)"
                  : "linear-gradient(90deg, #01579b, #0288d1)";

              return (
                <Box
                  key={index}
                  component="a"
                  href={link}
                  sx={{
                    position: "relative",
                    textDecoration: "none",
                    fontSize: "1rem",
                    fontWeight: isActive ? 700 : 600,
                    color: linkColor,
                    textShadow: !scrolled ? "0 1px 8px rgba(0, 0, 0, 0.55)" : "none",
                    transition: "color 0.25s ease",
                    animation: `fadeInDown 0.6s ease-out ${index * 0.1}s both`,
                    "&:hover": {
                      color: hoverColor,
                    },
                    "& .nav-underline": {
                      position: "absolute",
                      bottom: -4,
                      left: 0,
                      height: "2px",
                      width: isActive ? "100%" : "0%",
                      background: underlineGradient,
                      transition: "width 0.35s ease",
                    },
                    "&:hover .nav-underline": {
                      width: "100%",
                    },
                  }}
                >
                  {item}
                  <span className="nav-underline" />
                </Box>
              );
            })}

            {/* Botón Login - solo desktop */}
            <Box
              component="a"
              href="/login"
              sx={{
                position: "relative",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                textDecoration: "none",
                px: 3,
                py: 1.25,
                borderRadius: "12px",
                fontWeight: 700,
                fontSize: "0.95rem",
                border: `2px solid ${loginAccent}`,
                color: loginAccent,
                backgroundColor: !scrolled ? "rgba(0, 0, 0, 0.28)" : "transparent",
                backdropFilter: !scrolled ? "blur(6px)" : "none",
                overflow: "hidden",
                transition: "color 0.35s ease, transform 0.3s ease, box-shadow 0.3s ease",
                animation: "fadeInDown 0.6s ease-out 0.5s both",
                boxShadow:
                  !scrolled || isDark
                    ? "0 4px 16px rgba(0, 0, 0, 0.22)"
                    : "0 4px 14px rgba(1, 87, 155, 0.15)",
                "& .btn-sweep": {
                  position: "absolute",
                  inset: 0,
                  backgroundColor: loginAccent,
                  transform: "scaleX(0)",
                  transformOrigin: "left",
                  transition: "transform 0.35s ease",
                  zIndex: 0,
                },
                "&:hover": {
                  color: loginHoverText,
                  transform: "scale(1.05)",
                },
                "&:hover .btn-sweep": {
                  transform: "scaleX(1)",
                },
              }}
            >
              <Box component="span" sx={{ position: "relative", zIndex: 1 }}>
                Iniciar Sesión
              </Box>
              <span className="btn-sweep" />
            </Box>
          </ul>

          {/* Controles derecha */}
          <div className="flex items-center gap-4">
            <div className={`relative ${!isMobile ? "group" : ""}`}>
              <IconButton
                onClick={colorMode.toggleColorMode}
                className={`relative z-10 ${
                  !isMobile ? "transition-all duration-500 hover:scale-110 hover:rotate-180" : ""
                }`}
                sx={{
                  color: !scrolled
                    ? "#ffffff"
                    : isDark
                    ? "#facc15"
                    : "#01579b",
                  background: !scrolled
                    ? "rgba(0, 0, 0, 0.30)"
                    : isDark
                    ? "rgba(59, 130, 246, 0.20)"
                    : "rgba(2, 136, 209, 0.10)",
                  backdropFilter: !scrolled ? "blur(6px)" : "none",
                  border: !scrolled
                    ? "1px solid rgba(255, 255, 255, 0.25)"
                    : isDark
                    ? "1px solid rgba(147, 197, 253, 0.25)"
                    : "1px solid rgba(2, 136, 209, 0.22)",
                }}
              >
                {isDark ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
              </IconButton>
            </div>

            {/* Ícono menú móvil */}
            <Box
              component="button"
              type="button"
              aria-label="Abrir menú"
              onClick={() => setShowMobileMenu(true)}
              sx={{
                display: { xs: "inline-flex", md: "none" },
                background: "transparent",
                border: "none",
                p: 0,
                cursor: "pointer",
                color: !scrolled || isDark ? "#ffffff" : "#1f2937",
              }}
            >
              <MenuIcon sx={{ width: 32, height: 32 }} />
            </Box>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`fixed top-0 left-0 h-screen w-full z-[70] flex flex-col items-center justify-center transition-all duration-500 ${
          isDark ? "bg-gray-900" : "bg-white"
        } ${
          showMobileMenu
            ? "translate-x-0 opacity-100"
            : "translate-x-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="absolute top-6 right-6">
          <CloseIcon
            onClick={() => setShowMobileMenu(false)}
            className={`${
              isDark ? "text-gray-200" : "text-gray-800"
            } transition-transform duration-300 hover:rotate-90`}
            sx={{
              width: 36,
              height: 36,
              cursor: "pointer",
            }}
          />
        </div>

        <ul className="flex flex-col items-center gap-6 text-2xl font-bold">
          {menuItems.map((item, index) => {
            const link = `#${item.replace(/\s+/g, "")}`;
            return (
              <li key={index}>
                <Box
                  component="a"
                  href={link}
                  onClick={() => setShowMobileMenu(false)}
                  sx={{
                    textDecoration: "none",
                    color: isDark ? "#f3f4f6" : "#111827",
                    transition: "color 0.25s ease",
                    "&:hover": {
                      color: isDark ? "#facc15" : "#01579b",
                    },
                  }}
                >
                  {item}
                </Box>
              </li>
            );
          })}

          <li className="mt-4">
            <a
              href="/PreInscripcion"
              onClick={() => setShowMobileMenu(false)}
              className="inline-block px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg"
            >
              Admisiones 2026
            </a>
          </li>

          <li>
            <Box
              component="a"
              href="/login"
              onClick={() => setShowMobileMenu(false)}
              sx={{
                display: "inline-block",
                textDecoration: "none",
                px: 4,
                py: 2,
                borderRadius: "12px",
                fontWeight: 700,
                border: `2px solid ${isDark ? "#facc15" : "#01579b"}`,
                color: isDark ? "#facc15" : "#01579b",
              }}
            >
              Iniciar Sesión
            </Box>
          </li>
        </ul>
      </div>

      {/* Animaciones CSS - solo para desktop */}
      <style jsx>{`
        @media (min-width: 768px) {
          @keyframes fadeInDown {
            from {
              opacity: 0;
              transform: translateY(-20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes slideDown {
            from {
              transform: translateY(-100%);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        }
      `}</style>
    </>
  );
}

export default Navbar;
