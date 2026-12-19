import React from 'react';
import {
  LayoutDashboard,
  Crown,
  Building,
  Landmark,
  Trees,
  TrendingUp,
  ScrollText,
  Sparkles,
  Settings,
  Scale,
  RefreshCw,
} from 'lucide-react';

export type TabType =
  | 'dashboard'
  | 'lideres'
  | 'governadores'
  | 'contas'
  | 'meioambiente'
  | 'economico'
  | 'legislativo'
  | 'projecoes'
  | 'configuracoes';

interface SidebarProps {
  currentTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isCollecting: boolean;
  onQuickCollect: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isCollecting,
  onQuickCollect,
}) => {
  const navItems = [
    { id: 'dashboard' as TabType, label: 'Painel Geral', icon: LayoutDashboard },
    { id: 'lideres' as TabType, label: 'Dossiê Líderes & Comparador', icon: Crown },
    { id: 'governadores' as TabType, label: 'Governadores & Estados', icon: Building },
    { id: 'contas' as TabType, label: 'Contas Públicas & Dívida', icon: Landmark },
    { id: 'meioambiente' as TabType, label: 'Meio Ambiente & Riquezas', icon: Trees },
    { id: 'economico' as TabType, label: 'Indicadores & Poder', icon: TrendingUp },
    { id: 'legislativo' as TabType, label: 'Congresso & Leis', icon: ScrollText },
    { id: 'projecoes' as TabType, label: 'Projeções Futuras (Focus)', icon: Sparkles },
    { id: 'configuracoes' as TabType, label: 'Fontes & Config', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 select-none">
      <div className="overflow-y-auto">
        {/* Brand */}
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 shrink-0">
            <Scale className="w-5 h-5 text-slate-950 font-bold" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-100 tracking-tight leading-none">Atlas Gov</h1>
            <span className="text-xs text-emerald-400 font-medium">Raio-X do Brasil</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1 mt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  active
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Coleta rápida footer */}
      <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-900/90">
        <button
          onClick={onQuickCollect}
          disabled={isCollecting}
          className={`w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
            isCollecting
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 active:scale-[0.98]'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isCollecting ? 'animate-spin' : ''}`} />
          <span>{isCollecting ? 'Sincronizando...' : 'Sincronizar SQLite'}</span>
        </button>

        <div className="mt-2 text-[10px] text-slate-400 text-center leading-tight">
          BCB • IBGE • INPE • Tesouro • SICONFI • ANP
        </div>
      </div>
    </aside>
  );
};
