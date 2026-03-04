import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, CheckCircle2, Circle, Clock, Trash2, Calendar, Search, AlertCircle, Edit2 } from "lucide-react";
import { format, isToday, isPast, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const PRIORITY = {
  high:   { label: "Alta",   color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
  medium: { label: "Média",  color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  low:    { label: "Baixa",  color: "#6366f1", bg: "rgba(99,102,241,0.12)" },
};

const STATUS_ICONS = {
  todo:        { Icon: Circle,       color: "var(--text-muted)" },
  in_progress: { Icon: Clock,        color: "#3b82f6" },
  done:        { Icon: CheckCircle2, color: "#10b981" },
};

const NEXT_STATUS = { todo: "in_progress", in_progress: "done", done: "todo" };

function TaskForm({ initial = {}, onSave, onCancel }) {
  const [d, setD] = useState({
    title: "", description: "", priority: "medium", status: "todo",
    due_date: "", assigned_to: "", related_type: "", related_name: "",
    ...initial,
  });
  const set = (k, v) => setD(p => ({ ...p, [k]: v }));

  return (
    <div className="glass-card p-4 space-y-3">
      <input value={d.title} onChange={e => set("title", e.target.value)} placeholder="Título da tarefa *"
        className="w-full px-3 py-2 rounded-lg text-sm outline-none font-semibold"
        style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
      <textarea value={d.description} onChange={e => set("description", e.target.value)} placeholder="Descrição..." rows={2}
        className="w-full px-3 py-2 rounded-lg text-xs outline-none resize-none"
        style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
      <div className="grid grid-cols-2 gap-2">
        <select value={d.priority} onChange={e => set("priority", e.target.value)}
          className="px-2 py-2 rounded-lg text-xs outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
          <option value="high">🔴 Alta</option>
          <option value="medium">🟡 Média</option>
          <option value="low">🔵 Baixa</option>
        </select>
        <input type="date" value={d.due_date} onChange={e => set("due_date", e.target.value)}
          className="px-2 py-2 rounded-lg text-xs outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <input value={d.assigned_to} onChange={e => set("assigned_to", e.target.value)} placeholder="Atribuído para..."
          className="px-2 py-2 rounded-lg text-xs outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <select value={d.related_type} onChange={e => set("related_type", e.target.value)}
          className="px-2 py-2 rounded-lg text-xs outline-none"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
          <option value="">Sem vínculo</option>
          <option value="contact">Contato</option>
          <option value="campaign">Campanha</option>
          <option value="automation">Automação</option>
        </select>
      </div>
      <div className="flex gap-2 pt-1">
        <button onClick={onCancel} className="flex-1 py-2 rounded-lg text-sm font-medium"
          style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>Cancelar</button>
        <button onClick={() => d.title && onSave(d)} disabled={!d.title}
          className="flex-1 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-40"
          style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
          {initial.id ? "Atualizar" : "Criar Tarefa"}
        </button>
      </div>
    </div>
  );
}

function TaskCard({ task, onToggle, onDelete, onEdit }) {
  const pc = PRIORITY[task.priority] || PRIORITY.medium;
  const { Icon, color: iconColor } = STATUS_ICONS[task.status] || STATUS_ICONS.todo;
  const isDone = task.status === "done";
  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && !isDone;
  const isDueToday = task.due_date && isToday(parseISO(task.due_date));

  return (
    <div className="glass-card p-4 group hover:border-purple-500/30 transition-all">
      <div className="flex items-start gap-3">
        <button onClick={() => onToggle(task)} className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110">
          <Icon size={18} style={{ color: iconColor }} />
        </button>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${isDone ? "line-through opacity-40" : ""}`}
            style={{ color: "var(--text-primary)" }}>{task.title}</p>
          {task.description && (
            <p className="text-xs mt-1 line-clamp-2" style={{ color: "var(--text-muted)" }}>{task.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: pc.bg, color: pc.color }}>{pc.label}</span>
            {task.due_date && (
              <span className="flex items-center gap-1 text-xs"
                style={{ color: isOverdue ? "#ef4444" : isDueToday ? "#f59e0b" : "var(--text-muted)" }}>
                {isOverdue && <AlertCircle size={10} />}
                <Calendar size={10} />
                {isOverdue ? "Atrasado" : isDueToday ? "Hoje" : format(parseISO(task.due_date), "dd MMM", { locale: ptBR })}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(task)} className="p-1.5 rounded-lg hover:bg-white/5" style={{ color: "var(--text-muted)" }}>
            <Edit2 size={13} />
          </button>
          <button onClick={() => onDelete(task.id)} className="p-1.5 rounded-lg hover:bg-red-500/10" style={{ color: "var(--text-muted)" }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Tasks() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const qc = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => base44.entities.Task.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: d => base44.entities.Task.create(d),
    onSuccess: () => { qc.invalidateQueries(["tasks"]); setShowForm(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Task.update(id, data),
    onSuccess: () => { qc.invalidateQueries(["tasks"]); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: id => base44.entities.Task.delete(id),
    onSuccess: () => qc.invalidateQueries(["tasks"]),
  });

  const handleToggle = (task) => {
    updateMutation.mutate({ id: task.id, data: { status: NEXT_STATUS[task.status] || "todo" } });
  };

  const filtered = tasks.filter(t => {
    const q = search.toLowerCase();
    const matchSearch = !search || t.title?.toLowerCase().includes(q);
    const matchStatus = filterStatus === "all" || t.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const overdueCount = tasks.filter(t => t.due_date && isPast(parseISO(t.due_date)) && t.status !== "done").length;
  const todayCount = tasks.filter(t => t.due_date && isToday(parseISO(t.due_date)) && t.status !== "done").length;
  const pendingCount = tasks.filter(t => t.status !== "done").length;

  return (
    <div className="p-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Tarefas</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {pendingCount} pendentes
          </p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}>
          <Plus size={16} /> Nova Tarefa
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total",       value: tasks.length,  color: "#8b5cf6" },
          { label: "Pendentes",   value: pendingCount,  color: "#3b82f6" },
          { label: "Hoje",        value: todayCount,    color: "#f59e0b" },
          { label: "Atrasadas",   value: overdueCount,  color: "#ef4444" },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar tarefas..."
            className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }}>
          <option value="all">Todos</option>
          <option value="todo">A fazer</option>
          <option value="in_progress">Em andamento</option>
          <option value="done">Concluído</option>
        </select>
      </div>

      {(showForm || editing) && (
        <div className="mb-5">
          <TaskForm
            initial={editing || {}}
            onSave={(d) => editing ? updateMutation.mutate({ id: editing.id, data: d }) : createMutation.mutate(d)}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="glass-card h-20 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center py-20">
          <CheckCircle2 size={48} className="mb-4 opacity-20" style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold" style={{ color: "var(--text-secondary)" }}>Nenhuma tarefa encontrada</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onDelete={id => deleteMutation.mutate(id)}
              onEdit={t => { setShowForm(false); setEditing(t); }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
