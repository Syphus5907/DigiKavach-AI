import { motion } from "framer-motion";
import { TrendingUp, Globe, AlertTriangle, Shield, MapPin, Calendar, BarChart3, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, PieChart, Pie } from "recharts";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

const ease = [0.25, 0.1, 0.25, 1] as const;

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.05 } }
};

const TRENDING_SCAMS = [
  { name: "UPI/Banking Fraud", count: 42300, change: "+18%", icon: "🏦" },
  { name: "Fake KYC Updates", count: 31200, change: "+34%", icon: "📋" },
  { name: "Delivery Scams", count: 28900, change: "+12%", icon: "📦" },
  { name: "Job Offer Scams", count: 24100, change: "+27%", icon: "💼" },
  { name: "Lottery/Prize Fraud", count: 19800, change: "+8%", icon: "🎰" },
  { name: "Romance Scams", count: 15600, change: "+41%", icon: "💕" },
];

const CATEGORY_DATA = [
  { name: "Phishing", value: 35 },
  { name: "Vishing", value: 20 },
  { name: "Smishing", value: 18 },
  { name: "Identity", value: 15 },
  { name: "Investment", value: 12 },
];
const CAT_COLORS = ["#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#f97316"];

const MONTHLY_DATA = [
  { month: "Jan", reports: 12400 },
  { month: "Feb", reports: 14200 },
  { month: "Mar", reports: 13800 },
  { month: "Apr", reports: 16500 },
  { month: "May", reports: 18200 },
  { month: "Jun", reports: 21300 },
  { month: "Jul", reports: 19800 },
  { month: "Aug", reports: 22400 },
  { month: "Sep", reports: 24100 },
  { month: "Oct", reports: 26800 },
  { month: "Nov", reports: 28300 },
  { month: "Dec", reports: 31200 },
];

const REGIONAL = [
  { region: "Maharashtra", scams: 8420, type: "UPI Fraud", severity: "critical" },
  { region: "Delhi NCR", scams: 7210, type: "Phishing Links", severity: "critical" },
  { region: "Karnataka", scams: 5840, type: "Job Scams", severity: "high" },
  { region: "Tamil Nadu", scams: 4920, type: "KYC Fraud", severity: "high" },
  { region: "West Bengal", scams: 4100, type: "Lottery Scams", severity: "medium" },
  { region: "Uttar Pradesh", scams: 3850, type: "Banking Fraud", severity: "high" },
];

const NEW_PATTERNS = [
  { title: "AI-Generated Voice Calls", desc: "Scammers using AI to clone voices of relatives asking for money transfers", risk: "Critical", date: "Mar 2026" },
  { title: "Fake Government App Links", desc: "Malicious APK links disguised as DigiLocker, UMANG, or Aadhaar apps", risk: "High", date: "Feb 2026" },
  { title: "QR Code Payment Scams", desc: "Fake QR codes at shops and online that redirect payments to scammer wallets", risk: "High", date: "Mar 2026" },
  { title: "WhatsApp Investment Groups", desc: "Fake crypto/stock trading groups promising guaranteed returns of 300%+", risk: "Critical", date: "Jan 2026" },
];

const tooltipStyles = {
  dark: {
    backgroundColor: "hsla(225, 15%, 10%, 0.95)",
    borderColor: "hsla(220, 14%, 22%, 0.3)",
    borderRadius: "12px",
    fontSize: "12px",
    color: "hsl(220 20% 92%)",
    backdropFilter: "blur(20px)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
  },
  light: {
    backgroundColor: "hsla(0, 0%, 100%, 0.95)",
    borderColor: "hsla(220, 14%, 85%, 0.5)",
    borderRadius: "12px",
    fontSize: "12px",
    color: "hsl(224 14% 12%)",
    backdropFilter: "blur(20px)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
};

export default function ScamTrends() {
  const { theme } = useTheme();
  const tooltipStyle = tooltipStyles[theme];
  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">
      <motion.div variants={fadeUp}>
        <h1 className="text-[1.5rem] md:text-[1.75rem] font-display font-bold text-foreground tracking-tight">Scam Trends</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Real-time cyber threat landscape</p>
      </motion.div>

      <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <QuickStat icon={AlertTriangle} label="Threats" value="156K+" color="destructive" />
        <QuickStat icon={TrendingUp} label="Monthly" value="+23%" color="warning" />
        <QuickStat icon={Globe} label="States" value="28" color="primary" />
        <QuickStat icon={Shield} label="Blocked" value="4.2K" color="success" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-[14px] font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-[10px] bg-destructive/8 border border-destructive/12 flex items-center justify-center mr-2.5">
              <TrendingUp className="w-3.5 h-3.5 text-destructive" />
            </div>
            Trending Scam Types
          </h3>
          <div className="space-y-2">
            {TRENDING_SCAMS.map((scam, idx) => (
              <motion.div
                key={scam.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.04, ease }}
                className="flex items-center justify-between p-3 rounded-xl bg-accent/20 border border-border/40 hover:border-border/60 transition-all duration-200"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-[16px]">{scam.icon}</span>
                  <div>
                    <p className="text-[13px] font-medium text-foreground/85">{scam.name}</p>
                    <p className="text-[11px] text-muted-foreground/50">{scam.count.toLocaleString()} reports</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-destructive bg-destructive/8 px-2 py-0.5 rounded-md">{scam.change}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-[14px] font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/12 flex items-center justify-center mr-2.5">
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
            </div>
            Monthly Reports
          </h3>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_DATA}>
                <XAxis dataKey="month" tick={{ fill: "hsl(220 10% 45%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(220 10% 45%)", fontSize: 11 }} axisLine={false} tickLine={false} width={38} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(6,182,212,0.03)" }} />
                <Bar dataKey="reports" radius={[5, 5, 0, 0]}>
                  {MONTHLY_DATA.map((_, i) => (
                    <Cell key={i} fill={i === MONTHLY_DATA.length - 1 ? "#f87171" : i >= MONTHLY_DATA.length - 3 ? "#fb923c" : "#06b6d4"} fillOpacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-[14px] font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/12 flex items-center justify-center mr-2.5">
              <Globe className="w-3.5 h-3.5 text-primary" />
            </div>
            Categories
          </h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={48} outerRadius={66} paddingAngle={4} dataKey="value" stroke="none">
                  {CATEGORY_DATA.map((_, i) => (
                    <Cell key={i} fill={CAT_COLORS[i]} fillOpacity={0.8} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2.5 justify-center mt-3">
            {CATEGORY_DATA.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1.5 text-[11px] text-muted-foreground/60">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CAT_COLORS[i] }} />
                {d.name} ({d.value}%)
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 lg:col-span-2">
          <h3 className="text-[14px] font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-[10px] bg-warning/8 border border-warning/12 flex items-center justify-center mr-2.5">
              <MapPin className="w-3.5 h-3.5 text-warning" />
            </div>
            Regional Hotspots
          </h3>
          <div className="space-y-2">
            {REGIONAL.map((r, idx) => (
              <motion.div
                key={r.region}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + idx * 0.04, ease }}
                className="flex items-center justify-between p-3 rounded-xl bg-accent/20 border border-border/40"
              >
                <div className="flex items-center space-x-2.5">
                  <div className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    r.severity === "critical" ? "bg-destructive" : r.severity === "high" ? "bg-orange-400" : "bg-warning"
                  )} />
                  <div>
                    <p className="text-[13px] font-medium text-foreground/85">{r.region}</p>
                    <p className="text-[11px] text-muted-foreground/50">{r.type} · {r.scams.toLocaleString()} cases</p>
                  </div>
                </div>
                <span className={cn(
                  "text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                  r.severity === "critical" ? "text-destructive/80 bg-destructive/6 border-destructive/10" :
                  r.severity === "high" ? "text-orange-400/80 bg-orange-400/6 border-orange-400/10" :
                  "text-warning/80 bg-warning/6 border-warning/10"
                )}>{r.severity}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
        <h3 className="text-[14px] font-display font-bold mb-4 text-foreground flex items-center">
          <div className="w-7 h-7 rounded-[10px] bg-destructive/8 border border-destructive/12 flex items-center justify-center mr-2.5">
            <Zap className="w-3.5 h-3.5 text-destructive" />
          </div>
          Emerging Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {NEW_PATTERNS.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + idx * 0.05, ease }}
              className="p-4 rounded-xl bg-accent/20 border border-border/40 hover:border-border/60 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={cn(
                  "text-[9px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                  p.risk === "Critical" ? "text-destructive/80 bg-destructive/6 border-destructive/10" : "text-orange-400/80 bg-orange-400/6 border-orange-400/10"
                )}>{p.risk}</span>
                <span className="text-[10px] text-muted-foreground/40 flex items-center gap-1"><Calendar className="w-3 h-3" />{p.date}</span>
              </div>
              <h4 className="text-[13px] font-semibold text-foreground/90 mb-1">{p.title}</h4>
              <p className="text-[12px] text-foreground/50 leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function QuickStat({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    primary: { bg: "bg-primary/6", text: "text-primary", border: "border-primary/10" },
    destructive: { bg: "bg-destructive/6", text: "text-destructive", border: "border-destructive/10" },
    success: { bg: "bg-success/6", text: "text-success", border: "border-success/10" },
    warning: { bg: "bg-warning/6", text: "text-warning", border: "border-warning/10" },
  };
  const c = colorMap[color] || colorMap.primary;
  return (
    <motion.div variants={fadeUp} className="glass-card p-3.5 md:p-4 rounded-xl flex flex-col sm:flex-row sm:items-center gap-2.5 sm:space-x-3">
      <div className={cn("w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] flex items-center justify-center border shrink-0", c.bg, c.border)}>
        <Icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", c.text)} />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] sm:text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">{label}</p>
        <p className="text-lg md:text-xl font-display font-bold text-foreground leading-tight">{value}</p>
      </div>
    </motion.div>
  );
}
