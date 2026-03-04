import { useState } from "react";
import { CheckCircle, XCircle, Zap } from "lucide-react";

const connections = [
  { id: "whatsapp", name: "WhatsApp", desc: "Receba e envie mensagens via WhatsApp Business API", icon: "💬", color: "#25d366", steps: ["Acesse business.whatsapp.com", "Vá em Configurações → Verificar número", "Insira seu número e confirme via SMS", "Copie o Token de Acesso gerado", "Cole abaixo e salve"] },
  { id: "instagram", name: "Instagram", desc: "Gerencie DMs do Instagram diretamente na plataforma", icon: "📸", color: "#e1306c", steps: ["Converta sua conta para Perfil Profissional", "Conecte ao Facebook Business Manager", "Acesse developers.facebook.com → Criar App", "Habilite Instagram Messaging nas permissões", "Cole o token de acesso abaixo"] },
  { id: "facebook", name: "Facebook Ads", desc: "Publique e gerencie campanhas no Meta Ads Manager", icon: "🔵", color: "#1877f2", steps: ["Acesse developers.facebook.com", "Selecione seu app ou crie um novo", "Vá em Ferramentas → Explorador de API", "Gere um token com permissões de ads_management", "Cole abaixo e salve"] },
];

function ConnectionCard({ conn, connected, onSave, onDisconnect }) {
  const [editing, setEditing] = useState(false);
  const [tokenInput, setTokenInput] = useState("");

  return (
    <div className="glass-card p-5 transition-all hover:border-purple-500/20">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: `${conn.color}15`, border: `1px solid ${conn.color}30` }}>
            {conn.icon}
          </div>
          <div>
            <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>{conn.name}</h3>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{conn.desc}</p>
          </div>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${connected ? "text-emerald-400 bg-emerald-400/10" : "text-gray-400 bg-gray-400/10"}`}>
          {connected ? <CheckCircle size={12} /> : <XCircle size={12} />}
          {connected ? "Conectado" : "Desconectado"}
        </div>
      </div>

      {!editing && !connected && (
        <button onClick={() => setEditing(true)} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all" style={{ background: `linear-gradient(135deg, ${conn.color}CC, ${conn.color}99)` }}>
          Conectar {conn.name}
        </button>
      )}

      {connected && !editing && (
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="flex-1 py-2 rounded-xl text-sm font-medium transition-all" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>Atualizar Token</button>
          <button onClick={onDisconnect} className="flex-1 py-2 rounded-xl text-sm font-medium transition-all text-red-400 hover:bg-red-500/10" style={{ border: "1px solid rgba(239,68,68,0.3)" }}>Desconectar</button>
        </div>
      )}

      {editing && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl space-y-2" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)" }}>
            {conn.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0" style={{ background: `${conn.color}25`, color: conn.color }}>{i + 1}</div>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>{step}</p>
              </div>
            ))}
          </div>
          <input value={tokenInput} onChange={e => setTokenInput(e.target.value)} placeholder={`Token do ${conn.name}`} type="password"
            className="w-full px-4 py-3 rounded-xl text-sm outline-none"
            style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="flex-1 py-2.5 rounded-xl text-sm" style={{ background: "var(--bg-card-hover)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}>Cancelar</button>
            <button onClick={() => { onSave(tokenInput); setEditing(false); }} disabled={!tokenInput.trim()} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-40" style={{ background: `linear-gradient(135deg, ${conn.color}CC, ${conn.color}88)` }}>Salvar</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Connections() {
  const [tokens, setTokens] = useState({});
  const [connected, setConnected] = useState({});

  return (
    <div className="p-6 min-h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold gradient-text">Conexões</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Conecte suas plataformas para centralizar tudo no kONEXT</p>
      </div>
      <div className="max-w-3xl space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {connections.map(c => (
            <ConnectionCard key={c.id} conn={c} connected={connected[c.id]} onSave={(t) => { setTokens(p => ({ ...p, [c.id]: t })); setConnected(p => ({ ...p, [c.id]: true })); }} onDisconnect={() => { setTokens(p => ({ ...p, [c.id]: "" })); setConnected(p => ({ ...p, [c.id]: false })); }} />
          ))}
        </div>
        <div className="p-4 rounded-xl" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)" }}>
          <div className="flex items-start gap-3">
            <Zap size={18} style={{ color: "#8b5cf6", flexShrink: 0, marginTop: 2 }} />
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>As conexões são salvas localmente por sessão. Para integração completa em tempo real, configure as variáveis de ambiente VITE_BASE44_APP_ID e VITE_BASE44_APP_BASE_URL.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
