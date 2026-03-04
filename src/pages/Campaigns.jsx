import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Megaphone, Pause, Trash2, Edit2, X, Save } from "lucide-react";

const PLATFORMS = ["facebook", "instagram", "both"];
const OBJECTIVES = ["awareness", "traffic", "leads", "conversions", "engagement"];
const STATUSES = ["draft", "active", "paused", "completed"];

function CampaignForm({ campaign, onClose, onSaved }) {
  const [data, setData] = useState({
    name: campaign?.name || "",
    objective: campaign?.objective || "leads",
    platform: campaign?.platform || "facebook",
    budget: campaign?.budget || "",
    status: campaign?.status || "draft",
  });
  const set = (k, v) => setData(p => ({ ...p, [k]: v }));
  const handleSave = async () => {
    if (!data.name) return;
    if (campaign?.id) { await base44.entities.Campaign.update(campaign.id, data); }
    else { await base44.entities.Campaign.create(data); }
    onSaved();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg gradient-text">{campaign ? "Editar" : "Nova"} Campanha</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}><X size={18} /></button>
        </div>
        <input value={data.name} onChange={e => set("name", e.target.value)} placeholder="Nome da campanha *"
          className="w-full px-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <div className="grid grid-cols-2 gap-3">
          <select value={data.platform} onChange={e => set("platform", e.target.value)}
            className="px-3 py-3 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
            {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={data.objective} onChange={e => set("objective", e.target.value)}
            className="px-3 py-3 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
            {OBJECTIVES.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <input value={data.budget} onChange={e => set("budget", e.target.value)} placeholder="Orcamento (R$)" type="number"
            className="px-3 py-3 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          <select value={data.status} onChange={e => set("status", e.target.value)}
            className="px-3 py-3 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl text-sm font-medium"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>Cancelar</button>
          <button onClick={handleSave} disabled={!data.name}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
            style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
            <Save size={15} /> Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Campaigns() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const qc = useQueryClient();
  const { data: campaigns = [], isLoading } = useQuery({ queryKey: ["campaigns"], queryFn: () => base44.entities.Campaign.list("-created_date") });
  const deleteMutation = useMutation({ mutationFn: (id) => base44.entities.Campaign.delete(id), onSuccess: () => qc.invalidateQueries(["campaigns"]) });
  const statusColor = (s) => ({ active: "text-emerald-400 bg-emerald-400/10", paused: "text-yellow-400 bg-yellow-400/10", draft: "text-gray-400 bg-gray-400/10", completed: "text-blue-400 bg-blue-400/10" }[s] || "text-gray-400 bg-gray-400/10");

  return (
    <div className="p-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {(showForm || editing) && (
        <CampaignForm campaign={editing} onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={() => { setShowForm(false); setEditing(null); qc.invalidateQueries(["campaigns"]); }} />
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Campanhas</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{campaigns.filter(c => c.status === "active").length} ativas de {campaigns.length}</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
          <Plus size={16} /> Nova Campanha
        </button>
      </div>
      {isLoading ? (
        <div className="grid gap-4">{[1,2,3].map(i => <div key={i} className="glass-card h-24 animate-pulse" />)}</div>
      ) : campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 glass-card">
          <Megaphone size={48} style={{ color: "var(--text-muted)" }} className="mb-4" />
          <p className="text-lg font-semibold" style={{ color: "var(--text-secondary)" }}>Nenhuma campanha criada</p>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white mt-6" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
            <Plus size={16} /> Criar Campanha
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {campaigns.map(c => (
            <div key={c.id} className="glass-card p-5 hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(124,58,237,0.2)", fontSize: 20 }}>&#128227;</div>
                  <div>
                    <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{c.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs capitalize" style={{ color: "var(--text-muted)" }}>{c.platform}</span>
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>•</span>
                      <span className="text-xs capitalize" style={{ color: "var(--text-muted)" }}>{c.objective}</span>
                      {c.budget && <><span className="text-xs" style={{ color: "var(--text-muted)" }}>•</span><span className="text-xs" style={{ color: "var(--text-muted)" }}>R$ {Number(c.budget).toLocaleString()}</span></>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={"text-xs px-2 py-1 rounded-full font-medium capitalize " + statusColor(c.status)}>{c.status}</span>
                  <button onClick={() => setEditing(c)} className="p-2 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}><Edit2 size={15} /></button>
                  <button onClick={() => deleteMutation.mutate(c.id)} className="p-2 rounded-lg hover:bg-red-500/10" style={{ color: "var(--text-muted)" }}><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
