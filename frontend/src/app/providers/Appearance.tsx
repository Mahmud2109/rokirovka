import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { createAppTheme } from "../theme/createAppTheme";
import { applyScriptToTree } from "../../shared/script";

export type ScriptMode = "latn" | "cyrl";

const AppearanceContext = createContext({
  dark: false,
  toggleTheme: () => {},
  script: "latn" as ScriptMode,
  toggleScript: () => {},
});

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(
    () => localStorage.getItem("rokirovka-theme") === "dark",
  );
  const [script, setScript] = useState<ScriptMode>(() =>
    localStorage.getItem("rokirovka-script") === "cyrl" ? "cyrl" : "latn",
  );

  const toggleTheme = () =>
    setDark((value) => {
      localStorage.setItem("rokirovka-theme", value ? "light" : "dark");
      return !value;
    });

  const toggleScript = () =>
    setScript((value) => {
      const next: ScriptMode = value === "latn" ? "cyrl" : "latn";
      localStorage.setItem("rokirovka-script", next);
      return next;
    });

  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.dataset.script = script;

  useEffect(() => {
    const root = document.getElementById("root") || document.body;
    applyScriptToTree(root, script);
    if (script !== "cyrl") return;

    let raf = 0;
    const observer = new MutationObserver(() => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        applyScriptToTree(root, "cyrl");
      });
    });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [script]);

  const theme = useMemo(() => createAppTheme(dark), [dark]);
  return (
    <AppearanceContext.Provider value={{ dark, toggleTheme, script, toggleScript }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppearanceContext.Provider>
  );
}
export const useAppearance = () => useContext(AppearanceContext);
