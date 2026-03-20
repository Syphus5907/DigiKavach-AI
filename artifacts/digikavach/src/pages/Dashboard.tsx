import { useGetDashboardStats, useGetScanHistory, useGetLiveThreatFeed, useDeleteScanRecord } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Activity, ShieldAlert, ShieldCheck, Target, Search, Trash2, RefreshCw, Brain, TrendingUp } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { cn, formatRiskScore } from "@/lib/utils";
import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
};

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } }
};

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: history, refetch: refetchHistory } = useGetScanHistory();
  const { data: feed } = useGetLiveThreatFeed();
  const { mutateAsync: deleteScan, isPending: isDeleting } = useDeleteScanRecord();

  const [searchTerm, setSearchTerm] = useState("");

  const handleDelete = async (id: number) => {
    if (confirm("Delete this scan record?")) {
      await deleteScan({ id });
      refetchHistory();
    }
  };

  const chartData = stats ? [
    { name: 'Safe', value: stats.safeCount, color: '#22c55e' },
    { name: 'Suspicious', value: stats.scamCount, color: '#eab308' },
    { name: 'Dangerous', value: stats.phishingCount, color: '#ef4444' },
  ] : [];

  const filteredHistory = history?.records.filter(r => 
    r.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.scamCategory.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (statsLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-3">
        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <span className="text-sm text-muted-foreground">Loading dashboard...</span>
      </div>
    );
  }

  return (
    <motion.div 
      variants={stagger}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      <motion.div variants={fadeUp}>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">Threat Intelligence</h1>
        <p className="text-sm text-muted-foreground mt-1">Platform-wide threat overview and scan history</p>
      </motion.div>

      <motion.div variants={fadeUp} className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total Scans" value={stats?.totalScans || 0} icon={Target} color="primary" />
        <StatCard title="Threats Found" value={stats?.threatsDetected || 0} icon={ShieldAlert} color="destructive" />
        <StatCard title="Safe Items" value={stats?.safeCount || 0} icon={ShieldCheck} color="success" />
        <StatCard title="Avg Risk" value={Math.round(stats?.avgRiskScore || 0)} icon={TrendingUp} color="warning" suffix="/100" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        <motion.div variants={fadeUp} className="glass-card p-5 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
          <h3 className="font-display font-bold text-sm self-start mb-4 w-full text-foreground flex items-center">
            <div className="w-7 h-7 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center mr-2">
              <Brain className="w-3.5 h-3.5 text-primary" />
            </div>
            Threat Distribution
          </h3>
          <div className="w-full h-52">
            {chartData.every(d => d.value === 0) ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50">
                <Activity className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-xs">No data yet</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.filter(d => d.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(222 47% 8%)', 
                      borderColor: 'hsl(216 34% 17%)', 
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: 'hsl(213 31% 91%)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="flex gap-4 mt-2">
            {chartData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground/70">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                <span>{d.name}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="glass-card p-5 rounded-2xl lg:col-span-2">
          <h3 className="font-display font-bold text-sm mb-4 flex items-center text-foreground">
            <div className="w-7 h-7 rounded-md bg-destructive/10 border border-destructive/20 flex items-center justify-center mr-2">
              <Activity className="w-3.5 h-3.5 text-destructive" />
            </div>
            Live Threat Feed
          </h3>
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {feed?.items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground/50">
                <ShieldCheck className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-xs">No threats detected yet</p>
              </div>
            ) : (
              feed?.items.map((item, idx) => (
                <motion.div 
                  key={item.id} 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-border/20 hover:border-border/40 transition-colors"
                >
                  <div className="flex flex-col min-w-0 flex-1 mr-3">
                    <span className="text-sm font-medium text-foreground/90 truncate">{item.content}</span>
                    <span className="text-[11px] text-muted-foreground/50 mt-0.5">
                      {format(new Date(item.timestamp), "MMM d, HH:mm")} · {item.scamCategory}
                    </span>
                  </div>
                  <div className={cn(
                    "px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border shrink-0",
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3">
          <h3 className="font-display font-bold text-sm text-foreground">Scan History</h3>
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/40" />
            <input 
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background/50 border border-border/30 rounded-lg py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/10 transition-all placeholder:text-muted-foreground/40"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] text-muted-foreground border-b border-border/20 uppercase tracking-wider">
              <tr>
                <th className="pb-3 font-medium px-3">Time</th>
                <th className="pb-3 font-medium px-3">Content</th>
                <th className="pb-3 font-medium px-3 hidden md:table-cell">Type</th>
                <th className="pb-3 font-medium px-3">Risk</th>
                <th className="pb-3 font-medium px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/10">
              {filteredHistory?.map((record) => (
                <tr key={record.id} className="hover:bg-secondary/20 transition-colors">
                  <td className="py-3.5 px-3 text-xs text-muted-foreground/60 whitespace-nowrap">{format(new Date(record.timestamp), "MMM d, HH:mm")}</td>
                  <td className="py-3.5 px-3 max-w-[160px] md:max-w-[250px] truncate text-foreground/80 text-sm" title={record.content}>
                    {record.content}
                  </td>
                  <td className="py-3.5 px-3 hidden md:table-cell">
                    <span className="capitalize text-xs text-muted-foreground/50">{record.inputType}</span>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider",
                      formatRiskScore(record.riskScore).bg,
                      formatRiskScore(record.riskScore).color,
                      formatRiskScore(record.riskScore).border
                    )}>
                      {record.riskScore} · {record.threatLevel}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <Link href={`/?content=${encodeURIComponent(record.content)}&type=${record.inputType}`}>
                        <button className="p-1.5 text-primary/60 hover:text-primary hover:bg-primary/10 rounded-md transition-colors" title="Re-scan">
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </Link>
                      <button 
                        onClick={() => handleDelete(record.id)}
                        disabled={isDeleting}
                        className="p-1.5 text-destructive/60 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors" 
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
                  <td colSpan={5} className="py-12 text-center text-muted-foreground/40 text-sm">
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

function StatCard({ title, value, icon: Icon, color, suffix = "" }: { title: string, value: string | number, icon: any, color: string, suffix?: string }) {
  const colorMap: Record<string, { bg: string; text: string; border: string }> = {
    primary: { bg: "bg-primary/8", text: "text-primary", border: "border-primary/15" },
    destructive: { bg: "bg-destructive/8", text: "text-destructive", border: "border-destructive/15" },
    success: { bg: "bg-success/8", text: "text-success", border: "border-success/15" },
    warning: { bg: "bg-warning/8", text: "text-warning", border: "border-warning/15" },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <motion.div 
      variants={fadeUp}
      className="glass-card p-4 md:p-5 rounded-xl flex items-center space-x-3"
    >
      <div className={cn("w-10 h-10 md:w-11 md:h-11 rounded-lg flex items-center justify-center border shrink-0", c.bg, c.border)}>
        <Icon className={cn("w-5 h-5", c.text)} />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider truncate">{title}</p>
        <p className="text-xl md:text-2xl font-display font-bold text-foreground">
          {value}<span className="text-sm text-muted-foreground/40 font-medium ml-0.5">{suffix}</span>
        </p>
      </div>
    </motion.div>
  );
}
