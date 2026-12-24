import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type SkinId =
  | "xuanzhi"
  | "moye"
  | "qingci"
  | "daiqing"
  | "zhusha"
  | "songyan"
  | "yuebai"
  | "chamo";

export type ThemeMode = "light" | "dark";

export type Skin = {
  id: SkinId;
  labelKey: string;
  descKey: string;
  /** 亮色变体主色（用于色卡预览） */
  swatch: string;
  /** 亮色变体底色 */
  paper: string;
  /** 柔暗变体底色 */
  night: string;
  /** 柔暗变体点缀色 */
  nightAccent: string;
};

export const SKINS: Skin[] = [
  {
    id: "xuanzhi",
    labelKey: "skin.xuanzhi",
    descKey: "skin.xuanzhi.desc",
    swatch: "#B5473A",
    paper: "#F6F1E7",
    night: "#1C1D21",
    nightAccent: "#C8A96A",
  },
  {
    id: "moye",
    labelKey: "skin.moye",
    descKey: "skin.moye.desc",
    swatch: "#C8A96A",
    paper: "#EFEAE0",
    night: "#1C1D21",
    nightAccent: "#C8A96A",
  },
  {
    id: "qingci",
    labelKey: "skin.qingci",
    descKey: "skin.qingci.desc",
    swatch: "#6FA39A",
    paper: "#E8F0EC",
    night: "#18211E",
    nightAccent: "#6FA39A",
  },
  {
    id: "daiqing",
    labelKey: "skin.daiqing",
    descKey: "skin.daiqing.desc",
    swatch: "#6B84A8",
    paper: "#E9EDF2",
    night: "#181C24",
    nightAccent: "#6B84A8",
  },
  {
    id: "zhusha",
    labelKey: "skin.zhusha",
    descKey: "skin.zhusha.desc",
    swatch: "#D98A96",
    paper: "#FBEFEF",
    night: "#211A1C",
    nightAccent: "#D98A96",
  },
  {
    id: "songyan",
    labelKey: "skin.songyan",
    descKey: "skin.songyan.desc",
    swatch: "#7C9068",
    paper: "#E6EAE0",
    night: "#181B17",
    nightAccent: "#7C9068",
  },
  {
    id: "yuebai",
    labelKey: "skin.yuebai",
    descKey: "skin.yuebai.desc",
    swatch: "#9A88B8",
    paper: "#ECE8F1",
    night: "#1B1922",
    nightAccent: "#9A88B8",
  },
  {
    id: "chamo",
    labelKey: "skin.chamo",
    descKey: "skin.chamo.desc",
    swatch: "#B8803F",
    paper: "#F3E6D0",
    night: "#1F1A15",
    nightAccent: "#B8803F",
  },
];

type ThemeContextValue = {
  skin: SkinId;
  mode: ThemeMode;
  setSkin: (skin: SkinId) => void;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const SKIN_KEY = "paper.skin";
const MODE_KEY = "paper.mode";

function readSkin(): SkinId {
  if (typeof window === "undefined") return "xuanzhi";
  const stored = window.localStorage.getItem(SKIN_KEY);
  return SKINS.some((s) => s.id === stored) ? (stored as SkinId) : "xuanzhi";
}

function readMode(): ThemeMode {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(MODE_KEY) === "dark" ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [skin, setSkinState] = useState<SkinId>(readSkin);
  const [mode, setModeState] = useState<ThemeMode>(readMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.skin = skin;
    root.dataset.mode = mode;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    window.localStorage.setItem(SKIN_KEY, skin);
    window.localStorage.setItem(MODE_KEY, mode);
  }, [skin, mode]);

  const setSkin = useCallback((next: SkinId) => setSkinState(next), []);
  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);
  const toggleMode = useCallback(
    () => setModeState((prev) => (prev === "light" ? "dark" : "light")),
    [],
  );

  const value = useMemo(
    () => ({ skin, mode, setSkin, setMode, toggleMode }),
    [skin, mode, setSkin, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
