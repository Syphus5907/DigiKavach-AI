import { motion } from "framer-motion";

interface GaugeProps {
  value: number;
  label: string;
  isTrust?: boolean;
  size?: "sm" | "md" | "lg";
}

export function Gauge({ value, label, isTrust = false, size = "md" }: GaugeProps) {
  const dimensions = size === "sm" ? 100 : size === "lg" ? 160 : 130;
  const radius = size === "sm" ? 36 : size === "lg" ? 56 : 46;
  const strokeWidth = size === "sm" ? 6 : 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const getColor = () => {
    if (isTrust) {
      if (value > 75) return { stroke: "#22c55e", glow: "0 0 20px rgba(34,197,94,0.4)" };
      if (value > 50) return { stroke: "#eab308", glow: "0 0 20px rgba(234,179,8,0.4)" };
      if (value > 25) return { stroke: "#f97316", glow: "0 0 20px rgba(249,115,22,0.4)" };
      return { stroke: "#ef4444", glow: "0 0 20px rgba(239,68,68,0.4)" };
    }
    if (value < 25) return { stroke: "#22c55e", glow: "0 0 20px rgba(34,197,94,0.4)" };
    if (value < 50) return { stroke: "#eab308", glow: "0 0 20px rgba(234,179,8,0.4)" };
    if (value < 75) return { stroke: "#f97316", glow: "0 0 20px rgba(249,115,22,0.4)" };
    return { stroke: "#ef4444", glow: "0 0 20px rgba(239,68,68,0.4)" };
  };

  const colorData = getColor();
  const fontSize = size === "sm" ? "text-2xl" : size === "lg" ? "text-4xl" : "text-3xl";

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="relative flex items-center justify-center" style={{ width: dimensions, height: dimensions }}>
        <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
          <defs>
            <filter id={`glow-${label}`}>
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <circle
            stroke="hsl(222 47% 11%)"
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
            filter={`url(#glow-${label})`}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, type: "spring", stiffness: 200, damping: 15 }}
            className={`${fontSize} font-display font-bold`}
            style={{ color: colorData.stroke }}
          >
            {value}
          </motion.span>
        </div>
      </div>
      <motion.span 
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2 }}
        className="mt-2 text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em]"
      >
        {label}
      </motion.span>
    </div>
  );
}
