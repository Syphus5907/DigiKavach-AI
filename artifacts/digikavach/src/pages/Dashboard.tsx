import { useGetDashboardStats, useGetScanHistory, useGetLiveThreatFeed, useDeleteScanRecord } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Activity, ShieldAlert, ShieldCheck, Target, Search, Trash2, RefreshCw } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from "recharts";
import { cn, formatRiskScore } from "@/lib/utils";
import { useState } from "react";
import { Link } from "wouter";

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
    { name: 'Suspicious/Scam', value: stats.scamCount, color: '#eab308' },
    { name: 'Phishing/Critical', value: stats.phishingCount, color: '#ef4444' },
  ] : [];

  const filteredHistory = history?.records.filter(r => 
    r.content.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.scamCategory.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (statsLoading) {
    return <div className="flex justify-center items-center h-64"><Activity className="w-8 h-8 text-primary animate-pulse" /></div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Threat Intelligence Dashboard</h1>
        <p className="text-muted-foreground mt-2">Platform-wide overview of detected threats and historical scans.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Scans" value={stats?.totalScans || 0} icon={Target} color="text-primary" />
        <StatCard title="Threats Prevented" value={stats?.threatsDetected || 0} icon={ShieldAlert} color="text-destructive" />
        <StatCard title="Safe Items" value={stats?.safeCount || 0} icon={ShieldCheck} color="text-success" />
        <StatCard title="Avg Risk Score" value={Math.round(stats?.avgRiskScore || 0)} icon={Activity} color="text-warning" suffix="/100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Charts */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col items-center justify-center min-h-[350px]">
          <h3 className="font-display font-bold text-lg self-start mb-4 w-full">Threat Distribution</h3>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Feed */}
        <div className="glass-panel p-6 rounded-3xl lg:col-span-2">
          <h3 className="font-display font-bold text-lg mb-4 flex items-center">
            <Activity className="w-5 h-5 mr-2 text-destructive" />
            Live Threat Feed
          </h3>
          <div className="space-y-3">
            {feed?.items.length === 0 ? (
              <p className="text-muted-foreground text-sm">No threats detected yet.</p>
            ) : (
              feed?.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border/50">
                  <div className="flex flex-col max-w-[70%]">
                    <span className="text-sm font-medium text-foreground truncate">{item.content}</span>
                    <span className="text-xs text-muted-foreground mt-1">
                      {format(new Date(item.timestamp), "MMM d, HH:mm")} • {item.scamCategory}
                    </span>
                  </div>
                  <div className={cn("px-3 py-1 rounded-full text-xs font-bold border", formatRiskScore(item.riskScore).bg, formatRiskScore(item.riskScore).color, formatRiskScore(item.riskScore).border)}>
                    {item.threatLevel.toUpperCase()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* History Table */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h3 className="font-display font-bold text-lg">Scan History</h3>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search content or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-background border border-border rounded-xl py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="text-muted-foreground border-b border-border/50">
              <tr>
                <th className="pb-3 font-medium px-4">Time</th>
                <th className="pb-3 font-medium px-4">Content</th>
                <th className="pb-3 font-medium px-4">Type</th>
                <th className="pb-3 font-medium px-4">Risk</th>
                <th className="pb-3 font-medium px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {filteredHistory?.map((record) => (
                <tr key={record.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="py-4 px-4 text-muted-foreground">{format(new Date(record.timestamp), "MMM d, HH:mm")}</td>
                  <td className="py-4 px-4 max-w-[200px] truncate text-foreground/90" title={record.content}>
                    {record.content}
                  </td>
                  <td className="py-4 px-4">
                    <span className="capitalize text-muted-foreground">{record.inputType}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={cn("px-2 py-1 rounded-md text-xs font-bold border", formatRiskScore(record.riskScore).bg, formatRiskScore(record.riskScore).color, formatRiskScore(record.riskScore).border)}>
                      {record.riskScore} • {record.threatLevel}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right space-x-2">
                    <Link href={`/?content=${encodeURIComponent(record.content)}&type=${record.inputType}`}>
                      <button className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors" title="Re-Analyze">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </Link>
                    <button 
                      onClick={() => handleDelete(record.id)}
                      disabled={isDeleting}
                      className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors" 
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredHistory?.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, suffix = "" }: { title: string, value: string | number, icon: any, color: string, suffix?: string }) {
  return (
    <div className="glass-panel p-6 rounded-3xl flex items-center space-x-4">
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center bg-background border border-border/50 shadow-inner", color)}>
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-display font-bold text-foreground">
          {value}<span className="text-lg text-muted-foreground font-medium ml-1">{suffix}</span>
        </p>
      </div>
    </div>
  );
}
