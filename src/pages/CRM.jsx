import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Settings, ChevronDown, Edit2, Trash2, Phone, Mail } from "lucide-react";

const defaultStages = [
  { id: "entrada", name: "Entrada", color: "#6366f1" },
  { id: "qualificacao", name: "Qualificação", color: "#8b5cf6" },
  { id: "proposta", name: "Proposta Enviada", color: "#f59e0b" },
  { id: "negociacao", name: "Negociação", color: "#3b82f6" },
  { id: "fechado", name: "Fechado", color: "#10b981" },
];

function ContactCard({ contact, stages, onEdit, onMove, onDelete }) {
  const [showMenu, setShowMenu] = useState(false);
  return (
    <div className="p-3 rounded-xl transition-all hover:border-purple-500/20 group" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0" style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
            {contact.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{contact.name}</p>
            {contact.phone && <p className="text-xs" style={{ color: "var(--text-muted)" }}>{contact.phone}</p>}
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(contact)} className="p-1 rounded hover:bg-white/5" style={{ color: "var(--text-muted)" }}><Edit2 size={12} /></button>
          <button onClick={() => onDelete(contact.id)} className="p-1 rounded hover:bg-red-500/10" style={{ color: "var(--text-muted)" }}><Trash2 size={12} /></button>
        </div>
      </div>
      {contact.value > 0 && <p className="text-xs font-semibold" style={{ color: "#10b981" }}>R$ {contact.value.toLocaleString("pt-BR")}</p>}
      <div className="flex gap-1 mt-2 flex-wrap">
        {(contact.tags || []).map((tag, i) => (
          <span key={i} className="text-xs px-1.5 py-0.5 rounded" style={{ background: "rgba(124,58,237,0.1)", color: "#8b5cf6" }}>{tag}</span>
        ))}
      </div>
      <div className="mt-2">
        <select value={contact.stage || ""} onChange={e => onMove(e.target.value)} className="text-xs px-2 py-1 rounded-lg outline-none w-full" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          {stages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
    </div>
  );
}

function ContactForm({ contact, stages, funnels, onClose, onSaved }) {
  const [d, setD] = useState({ name: "", phone: "", email: "", source: "manual", stage: stages[0]?.id || "entrada", value: "", notes: "", ...contact });
  const qc = useQueryClient();

  const save = async () => {
    if (contact?.id) await base44.entities.Contact.update(contact.id, d);
    else await base44.entities.Contact.create(d);
    qc.invalidateQueries(["contacts"]);
    onSaved();
  };

  return (
    <div className="p-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="max-w-lg">
        <h2 className="text-xl font-bold gradient-text mb-6">{contact ? "Editar" : "Novo"} Contato</h2>
        <div className="glass-card p-5 space-y-4">
          {[["Nome *", "name", "text"], ["Telefone", "phone", "tel"], ["Email", "email", "email"], ["Valor (R$)", "value", "number"]].map(([label, key, type]) => (
            <div key={key}>
              <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-secondary)" }}>{label}</label>
              <input type={type} value={d[key] || ""} onChange={e => setD(p => ({ ...p, [key]: e.target.value }))} placeholder={label}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-secondary)" }}>Etapa</label>
            <select value={d.stage} onChange={e => setD(p => ({ ...p, stage: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              {stages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-secondary)" }}>Origem</label>
            <select value={d.source} onChange={e => setD(p => ({ ...p, source: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
              {["whatsapp", "instagram", "facebook", "manual", "organic"].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-secondary)" }}>Notas</label>
            <textarea value={d.notes || ""} onChange={e => setD(p => ({ ...p, notes: e.target.value }))} rows={3} className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>Cancelar</button>
            <button onClick={save} disabled={!d.name} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>Salvar</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CRM() {
  const [showContactForm, setShowContactForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const qc = useQueryClient();

  const { data: contacts = [] } = useQuery({ queryKey: ["contacts"], queryFn: () => base44.entities.Contact.list() });
  const { data: funnels = [] } = useQuery({ queryKey: ["funnels"], queryFn: () => base44.entities.Funnel.list() });

  const moveContact = useMutation({
    mutationFn: ({ id, stage }) => base44.entities.Contact.update(id, { stage }),
    onSuccess: () => qc.invalidateQueries(["contacts"]),
  });
  const deleteContact = useMutation({
    mutationFn: (id) => base44.entities.Contact.delete(id),
    onSuccess: () => qc.invalidateQueries(["contacts"]),
  });

  if (showContactForm) return (
    <ContactForm
      contact={editingContact}
      funnels={funnels}
      stages={defaultStages}
      onClose={() => { setShowContactForm(false); setEditingContact(null); }}
      onSaved={() => { setShowContactForm(false); setEditingContact(null); }}
    />
  );

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      <div className="p-6 pb-0 flex flex-col flex-1 overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold gradient-text">CRM</h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{contacts.length} contatos</p>
          </div>
          <button onClick={() => { setEditingContact(null); setShowContactForm(true); }} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
            <Plus size={15} /> Contato
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
          {defaultStages.map((stage) => {
            const stageContacts = contacts.filter(c => c.stage === stage.id);
            return (
              <div key={stage.id} className="flex flex-col min-w-[260px] max-w-[260px]">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: stage.color }} />
                    <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{stage.name}</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: `${stage.color}20`, color: stage.color }}>{stageContacts.length}</span>
                </div>
                <div className="flex-1 space-y-3 p-3 rounded-xl min-h-[200px]" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
                  {stageContacts.map(contact => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      stages={defaultStages}
                      onEdit={(c) => { setEditingContact(c); setShowContactForm(true); }}
                      onMove={(s) => moveContact.mutate({ id: contact.id, stage: s })}
                      onDelete={(id) => deleteContact.mutate(id)}
                    />
                  ))}
                  {stageContacts.length === 0 && (
                    <div className="flex items-center justify-center h-24 text-xs" style={{ color: "var(--text-muted)" }}>Sem contatos</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
