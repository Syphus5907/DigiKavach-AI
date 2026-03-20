import { motion } from "framer-motion";
import { formatRiskScore } from "@/lib/utils";

interface GaugeProps {
  value: number;
  label: string;
  isTrust?: boolean;
}

export function Gauge({ value, label, isTrust = false }: GaugeProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const actualScore = isTrust ? 100 - value : value;
  const colorData = formatRiskScore(actualScore);
  
  // SVG Stroke Colors
  const strokeColor = isTrust 
    ? value > 75 ? "#22c55e" : value > 50 ? "#eab308" : value > 25 ? "#f97316" : "#ef4444"
    : value < 25 ? "#22c55e" : value < 50 ? "#eab308" : value < 75 ? "#f97316" : "#ef4444";

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <circle
            className="text-secondary stroke-current"
            strokeWidth="8"
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
          />
          <motion.circle
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            cx="50"
            cy="50"
            r={radius}
            fill="transparent"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
            className="text-3xl font-display font-bold text-foreground"
          >
            {value}
          </motion.span>
        </div>
      </div>
      <span className="mt-3 text-sm font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
  );
}
