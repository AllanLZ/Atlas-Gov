import React, { useState, useEffect } from 'react';
import {
  Landmark,
  AlertTriangle,
  TrendingUp,
  CreditCard,
  DollarSign,
  PieChart,
  Calendar,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { FederalFiscalAccount, invokeCommand } from '../lib/tauri';

export const ContasPublicas: React.FC = () => {
  const [accounts, setAccounts] = useState<FederalFiscalAccount[]>([]);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const data = await invokeCommand<FederalFiscalAccount[]>('get_federal_accounts');
      setAccounts(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400 mb-1">
          <Landmark className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Tesouro Nacional • SIAFI • CGU</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Contas Públicas Federais & Dívida da União</h2>
        <p className="text-xs text-slate-400 max-w-3xl">
          Auditoria das contas do Governo Federal: despesas empenhadas, contas efetivamente pagas, restos a pagar (contas deixadas de pagar acumuladas), trajetória da Dívida Pública Bruta e gastos auditados do Cartão Corporativo por mandato.
        </p>
      </div>

      {/* Gráfico 1: O Rasgo Fiscal - Empenhado vs Pago vs Deixado de Pagar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-100 text-base">Execução Orçamentária da União (em R$ Bilhões)</h3>
            <p className="text-xs text-slate-400">Comparativo anual: Contas Liquidadas/Pagas vs Restos a Pagar transferidos</p>
          </div>
          <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
            Dados Oficiais SIAFI
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={accounts} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="year" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '0.75rem',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`R$ ${Number(val).toFixed(1)} bi`, '']}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="liquidated_amount_bi" name="Despesa Liquidada" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="paid_amount_bi" name="Contas Pagas Efetivamente" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="unpaid_commitments_rap_bi" name="Restos a Pagar (Contas Deixadas de Pagar)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid com Dívida Bruta e Cartão Corporativo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico Dívida Bruta DBGG */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Dívida Bruta do Governo Geral (% do PIB)</h3>
              <p className="text-xs text-slate-400">Evolução do endividamento público federal e mandatos</p>
            </div>
            <span className="text-xs font-bold text-slate-200 bg-slate-800 px-2 py-1 rounded">
              Banco Central
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={accounts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="year" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={[60, 95]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${Number(val).toFixed(1)}% do PIB`, 'Dívida Bruta']}
                />
                <Line type="monotone" dataKey="gross_general_debt_pct" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico Cartão Corporativo da Presidência */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Gastos com Cartão Corporativo (em R$ Milhões)</h3>
              <p className="text-xs text-slate-400">Gastos anuais da Presidência da República auditados pela CGU</p>
            </div>
            <span className="text-xs font-bold text-slate-200 bg-slate-800 px-2 py-1 rounded">
              Portal da Transparência
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accounts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="year" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`R$ ${Number(val).toFixed(2)} mi`, 'Cartão']}
                />
                <Bar dataKey="corporate_card_bi" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tabela de Contas por Ano */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="font-semibold text-slate-100 text-sm">Extrato Consolidado das Contas Federais</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">Ano</th>
                <th className="py-2.5 px-3">Presidente em Exercício</th>
                <th className="py-2.5 px-3">Empenhado (bi)</th>
                <th className="py-2.5 px-3">Liquidado (bi)</th>
                <th className="py-2.5 px-3">Contas Pagas (bi)</th>
                <th className="py-2.5 px-3">Contas Não Pagas (RAP bi)</th>
                <th className="py-2.5 px-3">Dívida Bruta (% PIB)</th>
                <th className="py-2.5 px-3">Resultado Primário</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {accounts.map((acc) => (
                <tr key={acc.year} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-slate-100">{acc.year}</td>
                  <td className="py-2.5 px-3 font-semibold text-emerald-400">{acc.president_in_charge}</td>
                  <td className="py-2.5 px-3 text-slate-300">R$ {acc.committed_amount_bi.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-slate-300">R$ {acc.liquidated_amount_bi.toFixed(1)}</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-400">R$ {acc.paid_amount_bi.toFixed(1)}</td>
                  <td className="py-2.5 px-3 font-bold text-amber-400">R$ {acc.unpaid_commitments_rap_bi.toFixed(1)}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-200">{acc.gross_general_debt_pct.toFixed(1)}%</td>
                  <td className={`py-2.5 px-3 font-bold ${acc.primary_balance_bi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {acc.primary_balance_bi >= 0 ? `+R$ ${acc.primary_balance_bi.toFixed(1)} bi` : `-R$ ${Math.abs(acc.primary_balance_bi).toFixed(1)} bi`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
