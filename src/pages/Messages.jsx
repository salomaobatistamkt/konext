import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Send, Search, MessageCircle, Instagram } from "lucide-react";

function groupByConversation(messages) {
  const convs = {};
  messages.forEach(m => {
    const key = m.conversation_id || m.contact_id || m.contact_name || "unknown";
    if (!convs[key]) convs[key] = { key, name: m.contact_name || "Desconhecido", channel: m.channel, messages: [], unread: 0 };
    convs[key].messages.push(m);
    if (!m.is_read && m.direction === "inbound") convs[key].unread++;
  });
  return Object.values(convs).sort((a, b) => {
    const la = a.messages[a.messages.length - 1];
    const lb = b.messages[b.messages.length - 1];
    return new Date(lb.created_date || 0) - new Date(la.created_date || 0);
  });
}

export default function Messages() {
  const [selectedConv, setSelectedConv] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filterChannel, setFilterChannel] = useState("all");
  const endRef = useRef(null);
  const qc = useQueryClient();

  const { data: messages = [] } = useQuery({
    queryKey: ["messages"],
    queryFn: () => base44.entities.Message.list("-created_date", 200),
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: (d) => base44.entities.Message.create(d),
    onSuccess: () => { qc.invalidateQueries(["messages"]); setNewMessage(""); },
  });

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [selectedConv, messages]);

  const conversations = groupByConversation(messages);
  const filtered = conversations.filter(c =>
    (filterChannel === "all" || c.channel === filterChannel) &&
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedMessages = selectedConv
    ? messages.filter(m => (m.conversation_id || m.contact_id || m.contact_name) === selectedConv.key).reverse()
    : [];

  const handleSend = () => {
    if (!newMessage.trim() || !selectedConv) return;
    sendMutation.mutate({
      contact_name: selectedConv.name,
      conversation_id: selectedConv.key,
      channel: selectedConv.channel,
      direction: "outbound",
      content: newMessage.trim(),
      is_read: true,
    });
  };

  return (
    <div className="flex h-screen" style={{ background: "var(--bg-primary)" }}>
      <div className="w-72 flex flex-col" style={{ borderRight: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
        <div className="p-4 space-y-3" style={{ borderBottom: "1px solid var(--border)" }}>
          <h2 className="font-bold text-lg gradient-text">Mensagens</h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar conversa..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
          </div>
          <div className="flex gap-2">
            {["all", "whatsapp", "instagram"].map(ch => (
              <button key={ch} onClick={() => setFilterChannel(ch)}
                className="flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
                style={{ background: filterChannel === ch ? "rgba(124,58,237,0.2)" : "transparent", color: filterChannel === ch ? "#8b5cf6" : "var(--text-muted)", border: `1px solid ${filterChannel === ch ? "#7c3aed" : "transparent"}` }}>
                {ch === "all" ? "Todos" : ch === "whatsapp" ? "📱 WA" : "📸 IG"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 && (
            <div className="p-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>Nenhuma conversa</div>
          )}
          {filtered.map(conv => (
            <button key={conv.key} onClick={() => setSelectedConv(conv)}
              className="w-full flex items-center gap-3 p-4 transition-all text-left"
              style={{ background: selectedConv?.key === conv.key ? "rgba(124,58,237,0.1)" : "transparent", borderBottom: "1px solid var(--border)" }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm" style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
                {conv.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{conv.name}</span>
                  {conv.unread > 0 && (
                    <span className="w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center text-white flex-shrink-0" style={{ background: "#7c3aed" }}>{conv.unread}</span>
                  )}
                </div>
                <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                  {conv.messages[conv.messages.length - 1]?.content}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selectedConv ? (
        <div className="flex-1 flex flex-col">
          <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm" style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
              {selectedConv.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>{selectedConv.name}</p>
              <p className="text-xs capitalize" style={{ color: "var(--text-muted)" }}>{selectedConv.channel}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {selectedMessages.map((m, i) => (
              <div key={m.id || i} className={`flex ${m.direction === "outbound" ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[70%] px-4 py-2.5 rounded-2xl text-sm"
                  style={{
                    background: m.direction === "outbound" ? "linear-gradient(135deg,#7c3aed,#3b82f6)" : "var(--bg-card)",
                    color: m.direction === "outbound" ? "white" : "var(--text-primary)",
                    border: m.direction === "inbound" ? "1px solid var(--border)" : "none",
                  }}>
                  {m.content}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          <div className="flex gap-3 px-6 py-4" style={{ borderTop: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
            <input value={newMessage} onChange={e => setNewMessage(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSend()}
              placeholder="Digite sua mensagem..."
              className="flex-1 px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
            <button onClick={handleSend} disabled={!newMessage.trim()}
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white disabled:opacity-40"
              style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)" }}>
              <Send size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center flex-col gap-4">
          <MessageCircle size={48} style={{ color: "var(--text-muted)" }} />
          <p className="text-lg font-semibold" style={{ color: "var(--text-secondary)" }}>Selecione uma conversa</p>
        </div>
      )}
    </div>
  );
}
