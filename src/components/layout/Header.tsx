import React from 'react';
import { Database, ShieldCheck, Activity } from 'lucide-react';

interface HeaderProps {
  stats: {
    economic_records: number;
    propositions_records: number;
    votes_records: number;
  };
  isOnline: boolean;
}

export const Header: React.FC<HeaderProps> = ({ stats, isOnline }) => {
  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md px-6 flex items-center justify-between shrink-0 select-none">
      <div className="flex items-center space-x-2 text-xs text-slate-400">
        <div className="flex items-center space-x-1.5 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700/60">
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span className="font-medium text-slate-300">
            {isOnline ? 'Conexão com APIs Federais Ativa' : 'Modo Offline / SQLite Local'}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-4 text-xs">
        <div className="flex items-center space-x-1.5 text-slate-400 bg-slate-800/50 px-2.5 py-1 rounded-md border border-slate-700/50">
          <Database className="w-3.5 h-3.5 text-teal-400" />
          <span>SQLite:</span>
          <span className="font-semibold text-slate-200">
            {stats.economic_records + stats.propositions_records + stats.votes_records} registros
          </span>
        </div>

        <div className="flex items-center space-x-1 text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Fontes Oficiais Verificadas</span>
        </div>
      </div>
    </header>
  );
};
