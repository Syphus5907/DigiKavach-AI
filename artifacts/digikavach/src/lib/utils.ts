import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRiskScore(score: number) {
  if (score < 25) return { label: "Safe", color: "text-success", bg: "bg-success/10", border: "border-success/20" };
  if (score < 50) return { label: "Suspicious", color: "text-warning", bg: "bg-warning/10", border: "border-warning/20" };
  if (score < 75) return { label: "Scam", color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20" };
  return { label: "Critical", color: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/20" };
}
