import React, { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import {
  BarChart3, ChevronRight, ChevronDown, Calendar, User, LogOut,
  RefreshCw, Settings,
} from "lucide-react";
import { COLORS, NAV, MONTHS_FULL } from "@/lib/constants";

// ── Entités disponibles ──────────────────────────────────────────────────────
const ENTITIES = [
  { key: "groupe",     label: "Groupe HYS",     color: COLORS.activeBlue },
  { key: "consulting", label: "HYS Consulting",  color: COLORS.consulting  },
  { key: "food",       label: "HYS Food",        color: COLORS.food        },
  { key: "com",        label: "HYS Com",         color: COLORS.com         },
];

// ── Sidebar ──────────────────────────────────────────────────────────────────
export function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  return (
    <div
      style={{ width: collapsed ? 76 : 256, background: COLORS.sidebarBg, borderRight: `1px solid ${COLORS.sidebarBorder}`, transition: "width .15s" }}
      className="h-screen flex flex-col shrink-0"
    >
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: COLORS.activeBlue }}>
          <BarChart3 size={18} color="#fff" />
        </div>
        {!collapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="text-white font-bold text-[17px] whitespace-nowrap">HYS Scale</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="ml-auto shrink-0" style={{ color: COLORS.sidebarTextDim }}>
          <ChevronRight size={16} style={{ transform: collapsed ? "rotate(180deg)" : "none" }} />
        </button>
      </div>

      {/* Liste plate : un seul clic suffit, pas de sous-menus à dérouler */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 pt-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setPage(item.key)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 text-[14px] font-medium transition-colors"
              style={{ background: active ? COLORS.activeBlue : "transparent", color: active ? "#fff" : COLORS.sidebarText }}
              title={item.label}
            >
              <Icon size={17} className="shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="px-3 py-4 flex items-center gap-3" style={{ borderTop: `1px solid ${COLORS.sidebarBorder}` }}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ background: "#334155" }}>GH</div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <div className="text-white text-sm font-semibold truncate">Groupe HYS</div>
            <div className="text-xs truncate" style={{ color: COLORS.sidebarTextDim }}>Exercice 2026</div>
          </div>
        )}
        <button onClick={() => setPage("config")} title="Paramètres" className="shrink-0">
          <Settings size={16} style={{ color: COLORS.sidebarTextDim }} />
        </button>
      </div>
    </div>
  );
}

// ── Topbar ───────────────────────────────────────────────────────────────────
export function Topbar({ monthIdx, setMonthIdx, hasData, onReset }) {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const userName = session?.user?.name || "Utilisateur";

  return (
    <div className="flex items-center justify-between px-8 py-4" style={{ background: "#fff", borderBottom: `1px solid ${COLORS.cardBorder}` }}>
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
          style={{ border: `1px solid ${COLORS.cardBorder}`, color: COLORS.textPrimary }}
        >
          <Calendar size={15} />
          {monthIdx === null ? "Cumul annuel" : MONTHS_FULL[monthIdx] + " 2026"}
          <ChevronDown size={14} />
        </button>
        {open && (
          <div className="absolute top-full left-0 mt-1 rounded-xl shadow-lg z-20 py-1 w-44 max-h-72 overflow-y-auto" style={{ background: "#fff", border: `1px solid ${COLORS.cardBorder}` }}>
            <button onClick={() => { setMonthIdx(null); setOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50" style={{ color: COLORS.textPrimary }}>Cumul annuel</button>
            {MONTHS_FULL.map((m, i) => (
              <button key={m} onClick={() => { setMonthIdx(i); setOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50" style={{ color: COLORS.textPrimary }}>{m} 2026</button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {hasData && (
          <button onClick={onReset} className="text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5" style={{ color: COLORS.textSecondary, border: `1px solid ${COLORS.cardBorder}` }}>
            <RefreshCw size={13} /> Rafraîchir depuis OneDrive
          </button>
        )}
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: COLORS.blueBg }}>
            <User size={14} style={{ color: COLORS.activeBlue }} />
          </div>
          <span className="text-sm font-medium" style={{ color: COLORS.textPrimary }}>{userName}</span>
        </div>
        <button onClick={() => signOut({ callbackUrl: "/" })} title="Se déconnecter">
          <LogOut size={16} style={{ color: COLORS.textSecondary, cursor: "pointer" }} />
        </button>
      </div>
    </div>
  );
}

// ── Barre de sélection d'entité ───────────────────────────────────────────────
export function EntityBar({ entityKey, setEntityKey }) {
  return (
    <div
      className="flex items-center gap-2 px-8 py-2.5"
      style={{ background: "#fff", borderBottom: `2px solid ${COLORS.cardBorder}` }}
    >
      {ENTITIES.map((e) => {
        const active = entityKey === e.key;
        return (
          <button
            key={e.key}
            onClick={() => setEntityKey(e.key)}
            className="px-5 py-1.5 rounded-full text-sm font-semibold transition-all"
            style={{
              background: active ? e.color : "transparent",
              color:      active ? "#fff"  : COLORS.textSecondary,
              border:     `1.5px solid ${active ? e.color : COLORS.cardBorder}`,
            }}
          >
            {e.label}
          </button>
        );
      })}
    </div>
  );
}
