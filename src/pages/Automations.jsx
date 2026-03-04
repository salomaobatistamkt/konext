import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Zap, Play, Pause, Trash2, Edit2, X, Save } from "lucide-react";

const TRIGGER_TYPES = [
  { value: "keyword", label: "Palavra-chave" },
  { value: "new_contact", label: "Novo Contato" },
  { value: "stage_change", label: "Mudanca de Estagio" },
  { value: "time_delay", label: "Atraso de Tempo" },
  { value: "campaign_click", label: "Clique em Campanha" },
];

function AutomationForm({ automation, onClose, onSaved }) {
  const [data, setData] = useState({
    name: automation?.name || "",
    description: automation?.description || "",
    trigger_type: automation?.trigger?.type || "keyword",
    trigger_value: automation?.trigger?.value || "",
    is_active: automation?.is_active ?? true,
  });
  const set = (k, v) => setData(p => ({ ...p, [k]: v }));
  const handleSave = async () => {
    if (!data.name) return;
    const payload = { name: data.name, description: data.description, trigger: { type: data.trigger_type, value: data.trigger_value }, is_active: data.is_active };
    if (automation?.id) { await base44.entities.Automation.update(automation.id, payload); }
    else { await base44.entities.Automation.create(payload); }
    onSaved();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)" }}>
      <div className="w-full max-w-md rounded-2xl p-6 space-y-4" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg gradient-text">{automation ? "Editar" : "Nova"} Automacao</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}><X size={18} /></button>
        </div>
        <input value={data.name} onChange={e => set("name", e.target.value)} placeholder="Nome da automacao *"
          className="w-full px-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <textarea value={data.description} onChange={e => set("description", e.target.value)} placeholder="Descricao..." rows={2}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <select value={data.trigger_type} onChange={e => set("trigger_type", e.target.value)}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
          {TRIGGER_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <input value={data.trigger_value} onChange={e => set("trigger_value", e.target.value)} placeholder="Valor do gatilho"
          className="w-full px-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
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

export default function Automations() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const qc = useQueryClient();
  const { data: automations = [], isLoading } = useQuery({ queryKey: ["automations"], queryFn: () => base44.entities.Automation.list("-created_date") });
  const toggleMutation = useMutation({ mutationFn: ({ id, is_active }) => base44.entities.Automation.update(id, { is_active }), onSuccess: () => qc.invalidateQueries(["automations"]) });
  const deleteMutation = useMutation({ mutationFn: (id) => base44.entities.Automation.delete(id), onSuccess: () => qc.invalidateQueries(["automations"]) });
  const triggerLabel = (t) => TRIGGER_TYPES.find(x => x.value === t)?.label || t;
  return (
    <div className="p-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {(showForm || editing) && (
        <AutomationForm automation={editing} onClose={() => { setShowForm(false); setEditing(null); }}
          onSaved={() => { setShowForm(false); setEditing(null); qc.invalidateQueries(["automations"]); }} />
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Automacoes</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{automations.filter(a => a.is_active).length} ativas de {automations.length}</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
          <Plus size={16} /> Nova Automacao
        </button>
      </div>
      {isLoading ? (
        <div className="grid gap-4">{[1,2,3].map(i => <div key={i} className="glass-card h-20 animate-pulse" />)}</div>
      ) : automations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 glass-card">
          <Zap size={48} style={{ color: "var(--text-muted)" }} className="mb-4" />
          <p className="text-lg font-semibold" style={{ color: "var(--text-secondary)" }}>Nenhuma automacao criada</p>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white mt-6" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
            <Plus size={16} /> Criar Automacao
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {automations.map(a => (
            <div key={a.id} className="glass-card p-5 hover:border-purple-500/30 transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: a.is_active ? "rgba(124,58,237,0.2)" : "var(--bg-card-hover)", fontSize: 20 }}>&#9889;</div>
                  <div>
                    <h3 className="font-semibold" style={{ color: "var(--text-primary)" }}>{a.name}</h3>
                    {a.description && <p className="text-xs mt-0.5 mb-2" style={{ color: "var(--text-muted)" }}>{a.description}</p>}
                    {a.trigger?.type && <span className="text-xs px-2 py-1 rounded-lg" style={{ background: "rgba(59,130,246,0.15)", color: "#3b82f6" }}>{triggerLabel(a.trigger.type)}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={"text-xs px-2 py-1 rounded-full font-medium " + (a.is_active ? "text-emerald-400 bg-emerald-400/10" : "text-gray-400 bg-gray-400/10")}>{a.is_active ? "Ativa" : "Inativa"}</span>
                  <button onClick={() => setEditing(a)} className="p-2 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}><Edit2 size={15} /></button>
                  <button onClick={() => toggleMutation.mutate({ id: a.id, is_active: !a.is_active })} className="p-2 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}>{a.is_active ? <Pause size={15} /> : <Play size={15} />}</button>
                  <button onClick={() => deleteMutation.mutate(a.id)} className="p-2 rounded-lg hover:bg-red-500/10" style={{ color: "var(--text-muted)" }}><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
