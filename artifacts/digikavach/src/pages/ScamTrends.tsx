import { motion } from "framer-motion";
import { TrendingUp, Globe, AlertTriangle, Shield, MapPin, Calendar, BarChart3, Zap } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, PieChart, Pie } from "recharts";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } }
};

const TRENDING_SCAMS = [
  { name: "UPI/Banking Fraud", count: 42300, change: "+18%", color: "#ef4444", icon: "🏦" },
  { name: "Fake KYC Updates", count: 31200, change: "+34%", color: "#f97316", icon: "📋" },
  { name: "Delivery Scams", count: 28900, change: "+12%", color: "#eab308", icon: "📦" },
  { name: "Job Offer Scams", count: 24100, change: "+27%", color: "#8b5cf6", icon: "💼" },
  { name: "Lottery/Prize Fraud", count: 19800, change: "+8%", color: "#ec4899", icon: "🎰" },
  { name: "Romance/Dating Scams", count: 15600, change: "+41%", color: "#f43f5e", icon: "💕" },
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

export default function ScamTrends() {
  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-6">
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Scam Trends</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time cyber threat landscape across India</p>
      </motion.div>

      <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <QuickStat icon={AlertTriangle} label="Active Threats" value="156K+" color="destructive" />
        <QuickStat icon={TrendingUp} label="This Month" value="+23%" color="warning" />
        <QuickStat icon={Globe} label="States Affected" value="28" color="primary" />
        <QuickStat icon={Shield} label="Blocked Today" value="4.2K" color="success" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-md bg-destructive/10 border border-destructive/20 flex items-center justify-center mr-2">
              <TrendingUp className="w-3.5 h-3.5 text-destructive" />
            </div>
            Trending Scam Types
          </h3>
          <div className="space-y-3">
            {TRENDING_SCAMS.map((scam, idx) => (
              <motion.div
                key={scam.name}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + idx * 0.06 }}
                className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/20 hover:border-border/40 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{scam.icon}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground/90">{scam.name}</p>
                    <p className="text-[11px] text-muted-foreground">{scam.count.toLocaleString()} reports</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-destructive bg-destructive/10 px-2 py-1 rounded-md">{scam.change}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center mr-2">
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
            </div>
            Monthly Reports (2025-26)
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_DATA}>
                <XAxis dataKey="month" tick={{ fill: "hsl(215 16% 57%)", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(215 16% 57%)", fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(222 47% 8%)", borderColor: "hsl(216 34% 17%)", borderRadius: "10px", fontSize: "12px", color: "hsl(213 31% 91%)" }}
                  cursor={{ fill: "rgba(6,182,212,0.05)" }}
                />
                <Bar dataKey="reports" radius={[4, 4, 0, 0]}>
                  {MONTHLY_DATA.map((_, i) => (
                    <Cell key={i} fill={i === MONTHLY_DATA.length - 1 ? "#ef4444" : i >= MONTHLY_DATA.length - 3 ? "#f97316" : "#06b6d4"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
          <h3 className="text-sm font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center mr-2">
              <Globe className="w-3.5 h-3.5 text-primary" />
            </div>
            Category Breakdown
          </h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CATEGORY_DATA} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={3} dataKey="value" stroke="none">
                  {CATEGORY_DATA.map((_, i) => (
                    <Cell key={i} fill={CAT_COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "hsl(222 47% 8%)", borderColor: "hsl(216 34% 17%)", borderRadius: "10px", fontSize: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {CATEGORY_DATA.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CAT_COLORS[i] }} />
                {d.name} ({d.value}%)
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5 lg:col-span-2">
          <h3 className="text-sm font-display font-bold mb-4 text-foreground flex items-center">
            <div className="w-7 h-7 rounded-md bg-warning/10 border border-warning/20 flex items-center justify-center mr-2">
              <MapPin className="w-3.5 h-3.5 text-warning" />
            </div>
            Region-wise Hotspots
          </h3>
          <div className="space-y-2.5">
            {REGIONAL.map((r, idx) => (
              <motion.div
                key={r.region}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + idx * 0.05 }}
                className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/20"
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    r.severity === "critical" ? "bg-destructive shadow-[0_0_6px_rgba(239,68,68,0.8)]" :
                    r.severity === "high" ? "bg-orange-500 shadow-[0_0_6px_rgba(249,115,22,0.8)]" :
                    "bg-warning shadow-[0_0_6px_rgba(234,179,8,0.8)]"
                  )} />
                  <div>
                    <p className="text-sm font-medium text-foreground/90">{r.region}</p>
                    <p className="text-[11px] text-muted-foreground">{r.type} · {r.scams.toLocaleString()} cases</p>
                  </div>
                </div>
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
                  r.severity === "critical" ? "text-destructive bg-destructive/10 border-destructive/20" :
                  r.severity === "high" ? "text-orange-400 bg-orange-500/10 border-orange-500/20" :
                  "text-warning bg-warning/10 border-warning/20"
                )}>{r.severity}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-display font-bold mb-4 text-foreground flex items-center">
          <div className="w-7 h-7 rounded-md bg-destructive/10 border border-destructive/20 flex items-center justify-center mr-2">
            <Zap className="w-3.5 h-3.5 text-destructive" />
          </div>
          Emerging Scam Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {NEW_PATTERNS.map((p, idx) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + idx * 0.08 }}
              className="p-4 rounded-lg bg-background/30 border border-border/20 hover:border-border/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border",
                  p.risk === "Critical" ? "text-destructive bg-destructive/10 border-destructive/20" : "text-orange-400 bg-orange-500/10 border-orange-500/20"
                )}>{p.risk}</span>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{p.date}</span>
              </div>
              <h4 className="text-sm font-bold text-foreground mb-1">{p.title}</h4>
              <p className="text-xs text-foreground/60 leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function QuickStat({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color: string }) {
  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    primary: { bg: "bg-primary/8", text: "text-primary", border: "border-primary/15" },
    destructive: { bg: "bg-destructive/8", text: "text-destructive", border: "border-destructive/15" },
    success: { bg: "bg-success/8", text: "text-success", border: "border-success/15" },
    warning: { bg: "bg-warning/8", text: "text-warning", border: "border-warning/15" },
  };
  const c = colorMap[color] || colorMap.primary;
  return (
    <motion.div variants={fadeUp} className="glass-card p-4 rounded-xl flex items-center space-x-3">
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center border shrink-0", c.bg, c.border)}>
        <Icon className={cn("w-5 h-5", c.text)} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider truncate">{label}</p>
        <p className="text-xl font-display font-bold text-foreground">{value}</p>
      </div>
    </motion.div>
  );
}
