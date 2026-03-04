import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Users, Megaphone, Eye, MousePointerClick, ShoppingCart, DollarSign, Activity } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const performanceData = [
  { day: "Seg", facebook: 1200, instagram: 800, leads: 45 },
  { day: "Ter", facebook: 1800, instagram: 1100, leads: 67 },
  { day: "Qua", facebook: 1400, instagram: 950, leads: 52 },
  { day: "Qui", facebook: 2200, instagram: 1400, leads: 89 },
  { day: "Sex", facebook: 2800, instagram: 1800, leads: 112 },
  { day: "Sáb", facebook: 1900, instagram: 2100, leads: 78 },
  { day: "Dom", facebook: 1600, instagram: 1700, leads: 64 },
];

const platformData = [
  { name: "Facebook", value: 45, color: "#3b82f6" },
  { name: "Instagram", value: 35, color: "#8b5cf6" },
  { name: "WhatsApp", value: 20, color: "#10b981" },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-card p-3 text-xs" style={{ border: "1px solid var(--border-light)" }}>
        <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: {p.value.toLocaleString()}</p>
        ))}
      </div>
    );
  }
  return null;
};

function MetricCard({ title, value, change, icon: Icon, color, subtitle }) {
  const isPositive = change >= 0;
  return (
    <div className="glass-card p-5 transition-all duration-200 hover:border-purple-500/30">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={20} style={{ color }} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${isPositive ? "text-emerald-400 bg-emerald-400/10" : "text-red-400 bg-red-400/10"}`}>
          {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(change)}%
        </div>
      </div>
      <p className="text-2xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>{value}</p>
      <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>{title}</p>
      {subtitle && <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{subtitle}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { data: campaigns = [] } = useQuery({ queryKey: ["campaigns"], queryFn: () => base44.entities.Campaign.list() });
  const { data: contacts = [] } = useQuery({ queryKey: ["contacts"], queryFn: () => base44.entities.Contact.list() });

  const totalSpend = campaigns.reduce((s, c) => s + (c.spend || 0), 0);
  const totalConversions = campaigns.reduce((s, c) => s + (c.conversions || 0), 0);
  const totalImpressions = campaigns.reduce((s, c) => s + (c.impressions || 0), 0);
  const totalClicks = campaigns.reduce((s, c) => s + (c.clicks || 0), 0);
  const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : "0.00";

  return (
    <div className="p-6 space-y-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Dashboard</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Visão geral do desempenho</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Ao vivo</span>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Impressões" value={totalImpressions > 0 ? totalImpressions.toLocaleString() : "24.8K"} change={12.5} icon={Eye} color="#8b5cf6" />
        <MetricCard title="Cliques" value={totalClicks > 0 ? totalClicks.toLocaleString() : "3.2K"} change={8.3} icon={MousePointerClick} color="#3b82f6" />
        <MetricCard title="Conversões" value={totalConversions > 0 ? totalConversions.toLocaleString() : "186"} change={22.1} icon={ShoppingCart} color="#10b981" />
        <MetricCard title="Gasto Total" value={`R$ ${totalSpend > 0 ? totalSpend.toLocaleString() : "4.320"}`} change={-3.2} icon={DollarSign} color="#f59e0b" subtitle={`CTR: ${ctr}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>Desempenho por Plataforma</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="fb" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="facebook" name="Facebook" stroke="#3b82f6" fill="url(#fb)" strokeWidth={2} />
              <Area type="monotone" dataKey="instagram" name="Instagram" stroke="#8b5cf6" fill="url(#ig)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold mb-5" style={{ color: "var(--text-primary)" }}>Canais de Origem</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={platformData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" paddingAngle={3}>
                {platformData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-primary)" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {platformData.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                  <span style={{ color: "var(--text-secondary)" }}>{p.name}</span>
                </div>
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{p.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-5" style={{ color: "var(--text-primary)" }}>Leads por Dia</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={performanceData}>
              <XAxis dataKey="day" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="leads" name="Leads" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>Campanhas Recentes</h3>
            <Activity size={16} style={{ color: "var(--text-muted)" }} />
          </div>
          <div className="space-y-3">
            {(campaigns.length > 0 ? campaigns.slice(0, 4) : [
              { name: "Black Friday 2026", platform: "facebook", status: "active", clicks: 1240 },
              { name: "Geração de Leads Jan", platform: "instagram", status: "active", clicks: 870 },
              { name: "Retargeting Clientes", platform: "both", status: "paused", clicks: 330 },
            ]).map((c, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b" style={{ borderColor: "var(--border)" }}>
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{c.name}</p>
                  <p className="text-xs capitalize mt-0.5" style={{ color: "var(--text-muted)" }}>{c.platform} · {c.clicks || 0} cliques</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.status === "active" ? "text-emerald-400 bg-emerald-400/10" : "text-yellow-400 bg-yellow-400/10"}`}>
                  {c.status === "active" ? "Ativo" : "Pausado"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
