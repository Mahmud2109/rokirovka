import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { createAppTheme } from "../theme/createAppTheme";

const AppearanceContext = createContext({ dark: false, toggleTheme: () => {} });
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(
    () => localStorage.getItem("rokirovka-theme") === "dark",
  );
  const toggleTheme = () =>
    setDark((value) => {
      localStorage.setItem("rokirovka-theme", value ? "light" : "dark");
      return !value;
    });
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const theme = useMemo(() => createAppTheme(dark), [dark]);
  return (
    <AppearanceContext.Provider value={{ dark, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppearanceContext.Provider>
  );
}
export const useAppearance = () => useContext(AppearanceContext);
