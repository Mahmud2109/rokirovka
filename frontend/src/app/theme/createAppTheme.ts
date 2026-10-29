import { createTheme } from "@mui/material/styles";
import { palettes, typography } from "./palette";

export function createAppTheme(dark: boolean) {
  const p = palettes[dark ? "dark" : "light"];
  return createTheme({
    palette: {
      mode: dark ? "dark" : "light",
      primary: { main: p.green, contrastText: dark ? "#17261b" : "#fff" },
      background: { default: p.page, paper: p.surface },
      text: { primary: p.ink, secondary: p.muted },
      divider: p.line,
      success: { main: dark ? "#add1a1" : "#386542" },
      info: { main: dark ? "#9fb9ad" : "#526e67" },
      warning: { main: dark ? "#d7bb7f" : "#8b6d30" },
      error: { main: dark ? "#e69b8e" : "#b65449" },
    },
    typography: {
      fontFamily: typography.body,
      h1: {
        fontFamily: typography.display,
        fontWeight: 650,
        letterSpacing: "-.045em",
        lineHeight: 1.12,
      },
      h2: {
        fontFamily: typography.display,
        fontWeight: 650,
        letterSpacing: "-.035em",
        lineHeight: 1.25,
      },
      h3: {
        fontFamily: typography.display,
        fontWeight: 650,
        letterSpacing: "-.025em",
        lineHeight: 1.35,
      },
      body1: { fontSize: 15, lineHeight: 1.7 },
      body2: { fontSize: 14, lineHeight: 1.6 },
      button: {
        fontSize: 14,
        fontWeight: 600,
        textTransform: "none",
        letterSpacing: "-.01em",
      },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          ":root": {
            colorScheme: dark ? "dark" : "light",
            ...Object.fromEntries(
              Object.entries(p).map(([key, value]) => ["--" + key, value]),
            ),
            "--shadow": dark ? "0 12px 40px #0002" : "0 8px 32px #263b3006",
          },
        },
      },
      MuiButtonBase: {
        defaultProps: { disableRipple: true },
        styleOverrides: {
          root: {
            "&.Mui-focusVisible": {
              outline: "2px solid " + p.green,
              outlineOffset: 3,
            },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            minHeight: 42,
            borderRadius: 10,
            padding: "10px 17px",
            gap: 8,
            transition:
              "background-color .18s, border-color .18s, transform .18s",
          },
          sizeSmall: { minHeight: 34, padding: "6px 12px", fontSize: 13 },
          sizeLarge: { minHeight: 48, padding: "12px 22px", fontSize: 14 },
          outlined: {
            borderColor: p.line,
            backgroundColor: p.surface,
            "&:hover": { borderColor: p.green, backgroundColor: p.subtle },
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            width: 40,
            height: 40,
            borderRadius: 11,
            color: p.muted,
            "&:hover": { backgroundColor: p.subtle, color: p.green },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            minHeight: 46,
            fontSize: 14,
            borderRadius: 10,
            backgroundColor: p.surface,
            "&.Mui-focused": {
              boxShadow: "0 0 0 3px " + (dark ? "#c1dca114" : "#28563c0c"),
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderWidth: 1,
            },
          },
          input: { padding: "12px 14px" },
          notchedOutline: { borderColor: p.line },
        },
      },
      MuiInputLabel: { styleOverrides: { root: { fontSize: 14 } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            border: "1px solid " + p.line,
            boxShadow: "0 24px 100px #0e20142a",
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontFamily: typography.display,
            fontSize: 21,
            fontWeight: 650,
            padding: "24px 24px 16px",
          },
        },
      },
      MuiDialogContent: { styleOverrides: { root: { padding: 24 } } },
      MuiMenu: {
        defaultProps: { disableScrollLock: true },
        styleOverrides: {
          paper: {
            border: "1px solid " + p.line,
            borderRadius: 14,
            padding: 5,
            boxShadow: "0 12px 40px #0b24141a",
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: { minHeight: 42, borderRadius: 8, fontSize: 14, gap: 10 },
        },
      },
      MuiTooltip: {
        defaultProps: { enterDelay: 500 },
        styleOverrides: {
          tooltip: {
            borderRadius: 8,
            padding: "7px 11px",
            fontSize: 12,
            backgroundColor: dark ? "#e5eddd" : "#243c30",
            color: dark ? "#243c30" : "#fff",
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            fontSize: 13,
            lineHeight: 1.6,
            alignItems: "center",
          },
        },
      },
    },
  });
}
