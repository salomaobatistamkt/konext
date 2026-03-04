import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { Users, TrendingUp, DollarSign, Target } from "lucide-react";

const COLORS = ["#7c3aed", "#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

const funnelData = [
  { stage: "Visitantes", value: 5200 },
  { stage: "Leads", value: 1840 },
  { stage: "Qualificados", value: 720 },
  { stage: "Propostas", value: 280 },
  { stage: "Fechados", value: 94 },
];

const monthlyData = [
  { month: "Set", leads: 120, conversions: 18 },
  { month: "Out", leads: 180, conversions: 27 },
  { month: "Nov", leads: 240, conversions: 42 },
  { month: "Dez", leads: 200, conversions: 38 },
  { month: "Jan", leads: 310, conversions: 55 },
  { month: "Fev", leads: 280, conversions: 51 },
];

const sourceData = [
  { name: "WhatsApp", value: 38 },
  { name: "Instagram", value: 27 },
  { name: "Facebook", value: 19 },
  { name: "Orgânico", value: 16 },
];

export default function CRMReports() {
  const { data: contacts = [] } = useQuery({ queryKey: ["contacts"], queryFn: () => base44.entities.Contact.list() });

  const totalValue = contacts.reduce((s, c) => s + (c.value || 0), 0);
  const convRate = funnelData[0].value > 0 ? ((funnelData[4].value / funnelData[0].value) * 100).toFixed(1) : "1.8";

  return (
    <div className="p-6 space-y-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div>
        <h1 className="text-2xl font-bold gradient-text">Relatórios CRM</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Análise completa do funil de vendas</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Contatos", value: contacts.length || 2840, icon: Users, color: "#8b5cf6" },
          { label: "Taxa Conversão", value: `${convRate}%`, icon: TrendingUp, color: "#10b981" },
          { label: "Receita Potencial", value: `R$ ${totalValue > 0 ? totalValue.toLocaleString() : "184.200"}`, icon: DollarSign, color: "#f59e0b" },
          { label: "Meta Mensal", value: "78%", icon: Target, color: "#3b82f6" },
        ].map((s, i) => (
          <div key={i} className="glass-card p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${s.color}20` }}>
              <s.icon size={20} style={{ color: s.color }} />
            </div>
            <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{s.value}</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5">
          <h3 className="font-semibold mb-5" style={{ color: "var(--text-primary)" }}>Funil de Vendas</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={funnelData} layout="vertical">
              <XAxis type="number" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="stage" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-primary)" }} />
              <Bar dataKey="value" fill="#7c3aed" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card p-5">
          <h3 className="font-semibold mb-5" style={{ color: "var(--text-primary)" }}>Origem dos Leads</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={sourceData} cx="50%" cy="50%" outerRadius={65} dataKey="value" paddingAngle={3}>
                {sourceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-primary)" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {sourceData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span style={{ color: "var(--text-secondary)" }}>{s.name}</span>
                <span className="ml-auto font-semibold" style={{ color: "var(--text-primary)" }}>{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-5">
        <h3 className="font-semibold mb-5" style={{ color: "var(--text-primary)" }}>Leads e Conversões Mensais</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={monthlyData}>
            <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-primary)" }} />
            <Line type="monotone" dataKey="leads" name="Leads" stroke="#7c3aed" strokeWidth={2} dot={{ fill: "#7c3aed" }} />
            <Line type="monotone" dataKey="conversions" name="Conversões" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
