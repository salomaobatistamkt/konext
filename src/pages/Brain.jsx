import { useState } from "react";
import { Brain as BrainIcon, Send, Sparkles, Loader2 } from "lucide-react";

const suggestions = [
  "Analise o desempenho das minhas campanhas",
  "Sugira melhorias para aumentar conversões",
  "Quais leads estão mais próximos de fechar?",
  "Crie um resumo semanal de atividades",
];

export default function Brain() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Olá! Sou o Brain, seu assistente de IA para marketing. Como posso ajudar você hoje?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    setMessages(p => [...p, { role: "user", content: msg }]);
    setLoading(true);
    setTimeout(() => {
      setMessages(p => [...p, { role: "assistant", content: `Analisando: "${msg}"\n\nEsta funcionalidade requer conexão com o backend kONEXT. Configure VITE_BASE44_APP_ID e VITE_BASE44_APP_BASE_URL para habilitar respostas com IA em tempo real.` }]);
      setLoading(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
          <BrainIcon size={18} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold gradient-text">Brain IA</h1>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Assistente inteligente de marketing</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>Online</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className="max-w-[75%]">
              {m.role === "assistant" && (
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={12} style={{ color: "#8b5cf6" }} />
                  <span className="text-xs font-semibold" style={{ color: "#8b5cf6" }}>Brain IA</span>
                </div>
              )}
              <div className="px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap"
                style={{
                  background: m.role === "user" ? "linear-gradient(135deg,#7c3aed,#3b82f6)" : "var(--bg-card)",
                  color: m.role === "user" ? "white" : "var(--text-primary)",
                  border: m.role === "assistant" ? "1px solid var(--border)" : "none",
                }}>
                {m.content}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 rounded-2xl" style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}>
              <Loader2 size={16} className="animate-spin" style={{ color: "#8b5cf6" }} />
            </div>
          </div>
        )}
      </div>

      <div className="px-6 pb-3 flex flex-wrap gap-2">
        {suggestions.map((s, i) => (
          <button key={i} onClick={() => send(s)}
            className="px-3 py-1.5 rounded-xl text-xs transition-all"
            style={{ background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)", color: "#a78bfa" }}>
            {s}
          </button>
        ))}
      </div>

      <div className="flex gap-3 px-6 py-4" style={{ borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <input value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && send()}
          placeholder="Pergunte algo ao Brain..."
          className="flex-1 px-4 py-3 rounded-xl text-sm outline-none"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <button onClick={() => send()} disabled={!input.trim() || loading}
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white disabled:opacity-40"
          style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
