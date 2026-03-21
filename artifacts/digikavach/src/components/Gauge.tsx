import { motion } from "framer-motion";
import { useTheme } from "./ThemeProvider";

interface GaugeProps {
  value: number;
  label: string;
  isTrust?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Gauge({ value, label, isTrust = false, size = "md" }: GaugeProps) {
  const { theme } = useTheme();
  const trackStroke = theme === "dark" ? "hsla(224, 10%, 18%, 0.6)" : "hsla(220, 14%, 88%, 0.8)";
  const dimensions = size === "sm" ? 96 : size === "lg" ? 152 : 124;
  const radius = size === "sm" ? 34 : size === "lg" ? 54 : 44;
  const strokeWidth = size === "sm" ? 5 : 6;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const getColor = () => {
    if (isTrust) {
      if (value > 75) return { stroke: "#34d399", bg: "rgba(52, 211, 153, 0.06)" };
      if (value > 50) return { stroke: "#fbbf24", bg: "rgba(251, 191, 36, 0.06)" };
      if (value > 25) return { stroke: "#fb923c", bg: "rgba(251, 146, 60, 0.06)" };
      return { stroke: "#f87171", bg: "rgba(248, 113, 113, 0.06)" };
    }
    if (value < 25) return { stroke: "#34d399", bg: "rgba(52, 211, 153, 0.06)" };
    if (value < 50) return { stroke: "#fbbf24", bg: "rgba(251, 191, 36, 0.06)" };
    if (value < 75) return { stroke: "#fb923c", bg: "rgba(251, 146, 60, 0.06)" };
    return { stroke: "#f87171", bg: "rgba(248, 113, 113, 0.06)" };
  };

  const colorData = getColor();
  const fontSize = size === "sm" ? "text-xl" : size === "lg" ? "text-3xl" : "text-2xl";

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{ width: dimensions, height: dimensions, background: colorData.bg }}
      >
        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <circle
            stroke={trackStroke}
            strokeWidth={strokeWidth}
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
          />
          <motion.circle
            stroke={colorData.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.6, ease: [0.25, 0.1, 0.25, 1], delay: 0.3 }}
            style={{
              strokeDasharray: circumference,
              filter: `drop-shadow(0 0 6px ${colorData.stroke}40)`,
            }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
            className={`${fontSize} font-display font-bold tracking-tight`}
            style={{ color: colorData.stroke }}
          >
            {value}
          </motion.span>
        </div>
      </div>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-[0.15em]"
      >
        {label}
      </motion.span>
    </div>
  );
}
