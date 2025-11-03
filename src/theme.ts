import { createTheme, type Theme } from "@mui/material/styles";

declare module "@mui/material/styles" {
  interface Palette {
    modelBadge: Palette["primary"];
    scrollbar: Palette["primary"];
  }
  interface PaletteOptions {
    modelBadge?: PaletteOptions["primary"];
    scrollbar?: PaletteOptions["primary"];
  }
}

const baseTheme = {};

export const lightTheme: Theme = createTheme({
  ...baseTheme,
  palette: {
    mode: "light",
    primary: {
      main: "#EAB307",
      light: "#F4C84D",
      dark: "#D4A205",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#1E40AF",
      light: "#3B82F6",
      dark: "#1E3A8A",
      contrastText: "#FFFFFF",
    },
    success: {
      main: "#2E7D32",
      light: "#4CAF50",
      dark: "#1B5E20",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#F6F6F6",
      paper: "#FFFFFF",
    },
    text: {
      primary: "#000000",
      secondary: "#666666",
    },
    divider: "#E1E4E8",
    action: {
      hover: "#F6F8FA",
      selected: "#F6F8FA",
      disabled: "#D0D7DE",
    },
    modelBadge: {
      main: "#E9ECEF",
    },
    scrollbar: {
      main: "#9CA3AF",
      light: "#D1D5DB",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: "0.5rem",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            backgroundColor: "#FFFFFF",
            "& fieldset": {
              borderColor: "#D0D7DE",
            },
            "&:hover fieldset": {
              borderColor: "#D0D7DE",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#1E40AF",
            },
          },
          "& .MuiInputLabel-root": {
            color: "#666666",
          },
          "& .MuiInputBase-input": {
            color: "#000000",
          },
          "& .MuiInputBase-input::placeholder": {
            color: "#666666",
            opacity: 1,
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          color: "#000000",
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: "#000000",
          "&:hover": {
            backgroundColor: "#F6F8FA",
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#FFFFFF",
          color: "#000000",
          border: "1px solid #D0D7DE",
        },
      },
    },
  },
});

export const darkTheme: Theme = createTheme({
  ...baseTheme,
  palette: {
    mode: "dark",
    primary: {
      main: "#EAB307",
      light: "#F4C84D",
      dark: "#D4A205",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#1E40AF",
      light: "#3B82F6",
      dark: "#1E3A8A",
      contrastText: "#FFFFFF",
    },
    success: {
      main: "#4CAF50",
      light: "#66BB6A",
      dark: "#2E7D32",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#0D1117",
      paper: "#161B22",
    },
    text: {
      primary: "#F0F6FC",
      secondary: "#8B949E",
    },
    divider: "#30363D",
    action: {
      hover: "#21262D",
      selected: "#21262D",
      disabled: "#6E7681",
    },
    modelBadge: {
      main: "#0D1117",
    },
    scrollbar: {
      main: "#6B7280",
      light: "#9CA3AF",
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: "0.5rem",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: "#161B22",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#161B22",
          border: "1px solid #30363D",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            backgroundColor: "#0D1117",
            "& fieldset": {
              borderColor: "#30363D",
            },
            "&:hover fieldset": {
              borderColor: "#30363D",
            },
            "&.Mui-focused fieldset": {
              borderColor: "#1E40AF",
            },
          },
          "& .MuiInputLabel-root": {
            color: "#8B949E",
          },
          "& .MuiInputBase-input": {
            color: "#F0F6FC",
          },
          "& .MuiInputBase-input::placeholder": {
            color: "#8B949E",
            opacity: 1,
          },
        },
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          color: "#F0F6FC",
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: "#F0F6FC",
          "&:hover": {
            backgroundColor: "#21262D",
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#161B22",
          color: "#F0F6FC",
          border: "1px solid #30363D",
        },
      },
    },
  },
});

export default lightTheme;
