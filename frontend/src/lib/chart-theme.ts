import type { ThemeMode } from "./theme";

export type ChartPalette = {
  text: string;
  muted: string;
  axisLine: string;
  splitLine: string;
  tooltipBg: string;
  tooltipBorder: string;
  /** Classical, quantum, hybrid neural network, cascade */
  series: [string, string, string, string];
  risk: string;
  heatmap: [string, string, string];
};

export function getChartPalette(theme: ThemeMode): ChartPalette {
  if (theme === "light") {
    return {
      text: "#0a1016",
      muted: "#5b6772",
      axisLine: "#cfd5db",
      splitLine: "#e6e9ec",
      tooltipBg: "#ffffff",
      tooltipBorder: "#cfd5db",
      series: ["#257de0", "#00b894", "#6a4ce2", "#f47230"],
      risk: "#ec4647",
      heatmap: ["#eff6ff", "#60a5fa", "#172e7a"],
    };
  }
  return {
    text: "#f3f5f7",
    muted: "#b4bdc6",
    axisLine: "#36434e",
    splitLine: "#212c35",
    tooltipBg: "#18222a",
    tooltipBorder: "#36434e",
    series: ["#338ced", "#00a888", "#9887ef", "#e76624"],
    risk: "#eb6263",
    heatmap: ["#10203a", "#2f6fe0", "#e3efff"],
  };
}

export function buildChartThemeOption(theme: ThemeMode) {
  const p = getChartPalette(theme);
  return {
    animation: false,
    aria: { enabled: true },
    backgroundColor: "transparent",
    color: p.series,
    textStyle: {
      color: p.text,
      fontFamily: "GeistSans, ui-sans-serif, system-ui, -apple-system, sans-serif",
    },
    tooltip: {
      backgroundColor: p.tooltipBg,
      borderColor: p.tooltipBorder,
      borderWidth: 1,
      textStyle: { color: p.text, fontSize: 12 },
    },
    axisPointer: {
      lineStyle: { color: p.muted },
    },
  };
}

export const MODEL_MARKER_SHAPES = {
  classical: "circle",
  quantum: "diamond",
  hqnn: "triangle",
  cascade: "rect",
} as const;
