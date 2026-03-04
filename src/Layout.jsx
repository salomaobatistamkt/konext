import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  LayoutDashboard, Megaphone, MessageSquare, Users, Zap, Brain, Settings, ChevronLeft, ChevronRight, BarChart2, CheckSquare
} from "lucide-react";

const navItems = [
  { name: "Dashboard", icon: LayoutDashboard, page: "Dashboard" },
  { name: "Campanhas", icon: Megaphone, page: "Campaigns" },
  { name: "Mensagens", icon: MessageSquare, page: "Messages" },
  { name: "CRM", icon: Users, page: "CRM" },
  { name: "Automações", icon: Zap, page: "Automations" },
  { name: "Brain IA", icon: Brain, page: "Brain" },
  { name: "Tarefas", icon: CheckSquare, page: "Tasks" },
  { name: "Relatórios CRM", icon: BarChart2, page: "CRMReports" },
  { name: "Conexões", icon: Settings, page: "Connections" },
];

export default function Layout({ children, currentPageName }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg-primary)" }}>
      <aside
        className="flex flex-col transition-all duration-300 relative"
        style={{
          width: collapsed ? "64px" : "220px",
          background: "var(--bg-secondary)",
          borderRight: "1px solid var(--border)",
          flexShrink: 0,
        }}
      >
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: "1px solid var(--border)" }}>
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "linear-gradient(135deg, #7c3aed, #3b82f6)" }}
          >
            <span className="text-white font-bold text-sm">K</span>
          </div>
          {!collapsed && (
            <span className="font-bold text-lg gradient-text tracking-wide">kONEXT</span>
          )}
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2 overflow-hidden">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                title={collapsed ? item.name : ""}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200"
                style={{
                  background: isActive ? "rgba(124,58,237,0.15)" : "transparent",
                  color: isActive ? "#8b5cf6" : "var(--text-secondary)",
                  borderLeft: isActive ? "2px solid #7c3aed" : "2px solid transparent",
                  textDecoration: "none",
                }}
              >
                <item.icon size={18} className="flex-shrink-0" />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center z-10"
          style={{ background: "var(--bg-card)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        {!collapsed && (
          <div className="px-4 py-4" style={{ borderTop: "1px solid var(--border)" }}>
            <p className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>kONEXT Platform</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>v1.0</p>
          </div>
        )}
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
