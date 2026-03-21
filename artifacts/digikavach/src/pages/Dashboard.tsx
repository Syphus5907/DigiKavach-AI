import { useGetDashboardStats, useGetScanHistory, useGetLiveThreatFeed, useDeleteScanRecord } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Activity, ShieldAlert, ShieldCheck, Target, Search, Trash2, RefreshCw, Brain, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { cn, formatRiskScore } from "@/lib/utils";
import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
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

const tooltipStyles = {
  dark: {
    backgroundColor: "hsla(225, 15%, 10%, 0.95)",
    borderColor: "hsla(220, 14%, 22%, 0.3)",
    borderRadius: "12px",
    fontSize: "12px",
    color: "hsl(220 20% 92%)",
  },
  light: {
    backgroundColor: "hsla(0, 0%, 100%, 0.95)",
    borderColor: "hsla(220, 14%, 85%, 0.5)",
    borderRadius: "12px",
    fontSize: "12px",
    color: "hsl(224 14% 12%)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  },
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: history, refetch: refetchHistory } = useGetScanHistory();
  const { data: feed } = useGetLiveThreatFeed();
  const { mutateAsync: deleteScan, isPending: isDeleting } = useDeleteScanRecord();
  const [searchTerm, setSearchTerm] = useState("");
  const { theme } = useTheme();
  const tooltipStyle = tooltipStyles[theme];

  const handleDelete = async (id: number) => {
    if (confirm("Delete this scan record?")) {
      await deleteScan({ id });
      refetchHistory();
    }
  };

  const chartData = stats ? [
    { name: "Safe", value: stats.safeCount, color: "#34d399" },
    { name: "Suspicious", value: stats.scamCount, color: "#fbbf24" },
    { name: "Dangerous", value: stats.phishingCount, color: "#f87171" },
  ] : [];

  const filteredHistory = history?.records.filter(r =>
    r.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.scamCategory.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (statsLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-3">
        <div className="w-8 h-8 border-[1.5px] border-primary/20 border-t-primary rounded-full animate-spin" />
        <span className="text-[13px] text-muted-foreground/50">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-5">
      <motion.div variants={fadeUp}>
        <h1 className="text-[1.5rem] md:text-[1.75rem] font-display font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-[13px] text-muted-foreground mt-0.5">Threat overview and scan history</p>
      </motion.div>

      <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <StatCard title="Total Scans" value={stats?.totalScans || 0} icon={Target} color="primary" />
        <StatCard title="Threats" value={stats?.threatsDetected || 0} icon={ShieldAlert} color="destructive" />
        <StatCard title="Safe" value={stats?.safeCount || 0} icon={ShieldCheck} color="success" />
        <StatCard title="Avg Risk" value={Math.round(stats?.avgRiskScore || 0)} icon={TrendingUp} color="warning" suffix="/100" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div variants={fadeUp} className="glass-card p-5 rounded-2xl flex flex-col items-center justify-center min-h-[280px]">
          <h3 className="text-[14px] font-display font-bold self-start mb-4 w-full text-foreground flex items-center">
            <div className="w-7 h-7 rounded-[10px] bg-primary/8 border border-primary/10 flex items-center justify-center mr-2.5">
              <Brain className="w-3.5 h-3.5 text-primary" />
            </div>
            Distribution
          </h3>
          <div className="w-full h-48">
            {chartData.every(d => d.value === 0) ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground/30">
                <Activity className="w-7 h-7 mb-2" />
                <p className="text-[12px]">No data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData.filter(d => d.value > 0)} cx="50%" cy="50%" innerRadius={52} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none">
                    {chartData.filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex gap-4 mt-2">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-[11px] text-muted-foreground/50">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span>{d.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card p-5 rounded-2xl lg:col-span-2">
          <h3 className="text-[14px] font-display font-bold mb-4 flex items-center text-foreground">
            <div className="w-7 h-7 rounded-[10px] bg-destructive/8 border border-destructive/10 flex items-center justify-center mr-2.5">
              <Activity className="w-3.5 h-3.5 text-destructive" />
            </div>
            Live Threat Feed
          </h3>
          <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            {feed?.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-28 text-muted-foreground/30">
                <ShieldCheck className="w-7 h-7 mb-2" />
                <p className="text-[12px]">No threats detected yet</p>
              </div>
            ) : (
              feed?.items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.03, ease }}
                  className="flex items-center justify-between p-3 rounded-xl bg-accent/20 border border-border/40 hover:border-border/60 transition-all duration-200"
                >
                  <div className="flex flex-col min-w-0 flex-1 mr-3">
                    <span className="text-[13px] font-medium text-foreground/80 truncate">{item.content}</span>
                    <span className="text-[11px] text-muted-foreground/40 mt-0.5">
                      {format(new Date(item.timestamp), "MMM d, HH:mm")} · {item.scamCategory}
                    </span>
                  </div>
                  <div className={cn(
                    "px-2 py-0.5 rounded-md text-[9px] font-semibold uppercase tracking-wider border shrink-0",
                    formatRiskScore(item.riskScore).bg,
                    formatRiskScore(item.riskScore).color,
                    formatRiskScore(item.riskScore).border
                  )}>
                    {item.threatLevel}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>

      <motion.div variants={fadeUp} className="glass-card p-5 rounded-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
          <h3 className="text-[14px] font-display font-bold text-foreground">Scan History</h3>
          <div className="relative w-full sm:w-52">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/30" />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-accent/20 border border-border/50 rounded-xl py-2 pl-9 pr-4 text-[13px] focus:outline-none transition-all placeholder:text-muted-foreground/30 ios-input"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="text-[10px] text-muted-foreground/40 border-b border-border/40 uppercase tracking-wider">
              <tr>
                <th className="pb-3 font-medium px-3">Time</th>
                <th className="pb-3 font-medium px-3">Content</th>
                <th className="pb-3 font-medium px-3 hidden md:table-cell">Type</th>
                <th className="pb-3 font-medium px-3">Risk</th>
                <th className="pb-3 font-medium px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredHistory?.map((record) => (
                <tr key={record.id} className="hover:bg-accent/20 transition-colors">
                  <td className="py-3 px-3 text-[12px] text-muted-foreground/50 whitespace-nowrap">{format(new Date(record.timestamp), "MMM d, HH:mm")}</td>
                  <td className="py-3 px-3 max-w-[140px] md:max-w-[220px] truncate text-foreground/70" title={record.content}>{record.content}</td>
                  <td className="py-3 px-3 hidden md:table-cell">
                    <span className="capitalize text-[11px] text-muted-foreground/40">{record.inputType}</span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded-md text-[9px] font-semibold border uppercase tracking-wider",
                      formatRiskScore(record.riskScore).bg,
                      formatRiskScore(record.riskScore).color,
                      formatRiskScore(record.riskScore).border
                    )}>
                      {record.riskScore} · {record.threatLevel}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <Link href={`/?content=${encodeURIComponent(record.content)}&type=${record.inputType}`}>
                        <button className="p-1.5 text-primary/40 hover:text-primary hover:bg-primary/8 rounded-lg transition-all ios-button" title="Re-scan">
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </Link>
                      <button
                        onClick={() => handleDelete(record.id)}
                        disabled={isDeleting}
                        className="p-1.5 text-destructive/40 hover:text-destructive hover:bg-destructive/8 rounded-lg transition-all ios-button"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredHistory?.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground/30 text-[13px]">
                    No records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatCard({ title, value, icon: Icon, color, suffix = "" }: { title: string; value: string | number; icon: any; color: string; suffix?: string }) {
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
        <p className="text-[9px] sm:text-[10px] font-medium text-muted-foreground/50 uppercase tracking-wider">{title}</p>
        <p className="text-lg md:text-xl font-display font-bold text-foreground leading-tight">
          {value}<span className="text-[11px] sm:text-[12px] text-muted-foreground/30 font-medium ml-0.5">{suffix}</span>
        </p>
      </div>
    </motion.div>
  );
}
