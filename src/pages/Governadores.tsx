import React, { useState, useEffect } from 'react';
import {
  Building,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Search,
  Filter,
  DollarSign,
  Briefcase,
  ArrowUpDown,
} from 'lucide-react';
import { StateFiscalMetric, invokeCommand } from '../lib/tauri';

export const Governadores: React.FC = () => {
  const [states, setStates] = useState<StateFiscalMetric[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'unpaid' | 'paid' | 'invest' | 'debt'>('unpaid');

  useEffect(() => {
    loadStatesData();
  }, []);

  const loadStatesData = async () => {
    try {
      const data = await invokeCommand<StateFiscalMetric[]>('get_states_fiscal');
      setStates(data);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredStates = states
    .filter((s) => {
      const term = searchTerm.toLowerCase();
      return (
        s.state_name.toLowerCase().includes(term) ||
        s.state_uf.toLowerCase().includes(term) ||
        s.governor_name.toLowerCase().includes(term) ||
        s.governor_party.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'unpaid') return b.unpaid_expenses_rap_bi - a.unpaid_expenses_rap_bi;
      if (sortBy === 'paid') return b.paid_expenses_bi - a.paid_expenses_bi;
      if (sortBy === 'invest') return b.investment_amount_bi - a.investment_amount_bi;
      return b.debt_net_ratio_pct - a.debt_net_ratio_pct;
    });

  const totalPaid = states.reduce((acc, s) => acc + s.paid_expenses_bi, 0);
  const totalUnpaid = states.reduce((acc, s) => acc + s.unpaid_expenses_rap_bi, 0);
  const totalInvest = states.reduce((acc, s) => acc + s.investment_amount_bi, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400 mb-1">
          <Building className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Tesouro Nacional • SICONFI</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Painel dos Governadores & Finanças dos Estados</h2>
        <p className="text-xs text-slate-400 max-w-3xl">
          Auditoria das contas dos 27 estados da Federação: comparativo direto entre <b>contas efetivamente pagas</b> versus <b>restos a pagar (contas deixadas de pagar no exercício)</b>, nível de endividamento da gestão e investimentos públicos.
        </p>
      </div>

      {/* KPI Cards Consolidados */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
          <span className="text-xs text-slate-400 font-medium">Total de Contas Pagas (Estados)</span>
          <div className="text-2xl font-black text-emerald-400">R$ {totalPaid.toFixed(1)} bi</div>
          <p className="text-[11px] text-slate-400">Despesas liquidadas e quitadas no exercício</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Contas Deixadas de Pagar (Restos a Pagar)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">R$ {totalUnpaid.toFixed(1)} bi</div>
          <p className="text-[11px] text-slate-400">Despesas empenhadas/inscritas em restos a pagar para o ano seguinte</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-2">
          <span className="text-xs text-slate-400 font-medium">Investimentos Públicos Realizados</span>
          <div className="text-2xl font-black text-blue-400">R$ {totalInvest.toFixed(1)} bi</div>
          <p className="text-[11px] text-slate-400">Obras, infraestrutura e expansão de serviços públicos</p>
        </div>
      </div>

      {/* Filtros e Ordenação */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar estado, governador ou partido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs w-full sm:w-auto">
          <span className="text-slate-400">Ordenar por:</span>
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-bold focus:outline-none focus:border-emerald-500"
          >
            <option value="unpaid">Maior Saldo Deixado de Pagar (Restos a Pagar)</option>
            <option value="paid">Maior Volume de Contas Pagas</option>
            <option value="invest">Maior Investimento</option>
            <option value="debt">Maior Endividamento (% RCL)</option>
          </select>
        </div>
      </div>

      {/* Grid de Estados */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStates.map((st) => {
          const unpaidRatio = (st.unpaid_expenses_rap_bi / st.budgetary_expense_bi) * 100;

          return (
            <div
              key={st.state_uf}
              className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center">
                      {st.state_uf}
                    </span>
                    <h3 className="font-bold text-slate-100 text-sm">{st.state_name}</h3>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    Governador: <b className="text-slate-200">{st.governor_name}</b> ({st.governor_party})
                  </div>
                </div>

                <span className="text-xs text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800 font-semibold">
                  Ano {st.year}
                </span>
              </div>

              {/* Indicadores Fiscais */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Contas Pagas no Ano:</span>
                  <span className="font-bold text-emerald-400">R$ {st.paid_expenses_bi.toFixed(1)} bi</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Contas Deixadas de Pagar (RAP):</span>
                  <span className="font-bold text-amber-400">R$ {st.unpaid_expenses_rap_bi.toFixed(1)} bi ({unpaidRatio.toFixed(1)}%)</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Receita Corrente Líquida:</span>
                  <span className="font-semibold text-slate-200">R$ {st.current_revenue_bi.toFixed(1)} bi</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Investimento Público:</span>
                  <span className="font-semibold text-blue-400">R$ {st.investment_amount_bi.toFixed(1)} bi</span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Endividamento da Gestão:</span>
                  <span className={`font-bold ${st.debt_net_ratio_pct > 150 ? 'text-rose-400' : 'text-slate-200'}`}>
                    {st.debt_net_ratio_pct.toFixed(1)}% da RCL
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-slate-950/60">
                  <span className="text-slate-400">Taxa de Homicídios:</span>
                  <span className="font-semibold text-slate-300">{st.homicide_rate_per_100k.toFixed(1)} / 100k hab.</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
