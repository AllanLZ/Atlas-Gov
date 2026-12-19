import React, { useState, useEffect } from 'react';
import {
  ScrollText,
  Filter,
  Search,
  CheckCircle2,
  Clock,
  Layers,
  Building2,
  User,
} from 'lucide-react';
import { Proposition, VoteRecord, invokeCommand } from '../lib/tauri';

export const Legislativo: React.FC = () => {
  const [propositions, setPropositions] = useState<Proposition[]>([]);
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [selectedYear, setSelectedYear] = useState<string>('todos');
  const [selectedType, setSelectedType] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [viewMode, setViewMode] = useState<'propostas' | 'votacoes'>('propostas');

  useEffect(() => {
    loadData();
  }, [selectedYear, selectedType]);

  const loadData = async () => {
    try {
      const yearParam = selectedYear === 'todos' ? undefined : Number(selectedYear);
      const typeParam = selectedType === 'todos' ? undefined : selectedType;

      const [props, vts] = await Promise.all([
        invokeCommand<Proposition[]>('get_propositions', {
          year: yearParam,
          prop_type: typeParam,
          limit: 100,
        }),
        invokeCommand<VoteRecord[]>('get_votes', { limit: 50 }),
      ]);

      setPropositions(props);
      setVotes(vts);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredProps = propositions.filter((p) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (p.title && p.title.toLowerCase().includes(term)) ||
      (p.summary && p.summary.toLowerCase().includes(term)) ||
      (p.author_name && p.author_name.toLowerCase().includes(term)) ||
      (p.author_party && p.author_party.toLowerCase().includes(term))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Atividade Legislativa & Congresso</h2>
          <p className="text-xs text-slate-400">Propostas de lei, PECs, medidas provisórias e votações nominais</p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setViewMode('propostas')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'propostas'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Proposições & Leis
          </button>
          <button
            onClick={() => setViewMode('votacoes')}
            className={`px-4 py-2 rounded-lg transition-all ${
              viewMode === 'votacoes'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Votações em Plenário
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por título, ementa, autor ou partido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Tipo:</span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-transparent text-slate-200 font-semibold focus:outline-none"
            >
              <option value="todos">Todos</option>
              <option value="PL">PL</option>
              <option value="PEC">PEC</option>
              <option value="MPV">MPV</option>
              <option value="PLP">PLP</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs">
            <span className="text-slate-400">Ano:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-slate-200 font-semibold focus:outline-none"
            >
              <option value="todos">Todos</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2019">2019</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'propostas' ? (
        <div className="space-y-3">
          {filteredProps.map((p) => (
            <div
              key={p.id}
              className="p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                    {p.prop_type}
                  </span>
                  <h3 className="font-bold text-slate-100 text-sm">{p.title}</h3>
                </div>

                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span className="capitalize">{p.source}</span>
                  </span>
                  <span>Ano: <b>{p.year}</b></span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {p.summary || 'Ementa em tramitação.'}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs">
                <div className="flex items-center space-x-3 text-slate-400">
                  {p.author_name && (
                    <span className="flex items-center space-x-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{p.author_name}</span>
                    </span>
                  )}
                  {p.author_party && (
                    <span className="font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded">
                      {p.author_party}
                    </span>
                  )}
                  {p.theme_name && (
                    <span className="text-slate-400">Área: {p.theme_name}</span>
                  )}
                </div>

                <div className="flex items-center space-x-1.5 text-emerald-400 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{p.status || 'Em tramitação'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {votes.map((v) => (
            <div
              key={v.id}
              className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {v.source} • {v.date}
                </span>
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  {v.result || 'Concluída'}
                </span>
              </div>

              <h3 className="font-bold text-slate-100 text-sm">{v.proposition_title}</h3>
              <p className="text-xs text-slate-400">{v.description}</p>

              <div className="flex items-center space-x-6 pt-3 border-t border-slate-800 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-slate-400">Sim:</span>
                  <span className="font-bold text-slate-100">{v.yes_count ?? 0}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="text-slate-400">Não:</span>
                  <span className="font-bold text-slate-100">{v.no_count ?? 0}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                  <span className="text-slate-400">Abstenções:</span>
                  <span className="font-bold text-slate-100">{v.abstention_count ?? 0}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
