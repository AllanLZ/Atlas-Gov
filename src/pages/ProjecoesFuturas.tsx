import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  TrendingUp,
  Percent,
  DollarSign,
  BarChart3,
  Calendar,
  Layers,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { MarketProjection, invokeCommand } from '../lib/tauri';

export const ProjecoesFuturas: React.FC = () => {
  const [projections, setProjections] = useState<MarketProjection[]>([]);

  useEffect(() => {
    loadProjections();
  }, []);

  const loadProjections = async () => {
    try {
      const data = await invokeCommand<MarketProjection[]>('get_market_projections');
      setProjections(data);
    } catch (err) {
      console.error(err);
    }
  };

  const getFiltered = (indicator: string) => {
    return projections.filter((p) => p.indicator === indicator);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400 mb-1">
          <Sparkles className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Banco Central • Boletim Focus</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Projeções de Mercado & Cenários Futuros</h2>
        <p className="text-xs text-slate-400 max-w-3xl">
          Estimativas oficiais compiladas semanalmente pelo Banco Central com mais de 100 bancos, corretoras e consultorias financeiras: projeções de IPCA, PIB, SELIC e Câmbio para os próximos anos.
        </p>
      </div>

      {/* Grid com os 4 Pilares do Boletim Focus */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card IPCA Futuro */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">IPCA (Meta Inflação)</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-100">3.80% <span className="text-xs font-normal text-slate-400">proj. 2027</span></div>
          <p className="text-xs text-slate-400">Convergência em direção ao centro da meta contínua (3.0%).</p>
        </div>

        {/* Card PIB Futuro */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Crescimento do PIB</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-100">+2.00% <span className="text-xs font-normal text-slate-400">proj. 2027</span></div>
          <p className="text-xs text-slate-400">Expectativa de crescimento potencial sustentado do país.</p>
        </div>

        {/* Card Selic Futura */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Taxa SELIC Terminal</span>
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-100">10.50% <span className="text-xs font-normal text-slate-400">proj. 2027</span></div>
          <p className="text-xs text-slate-400">Ciclo monetário com gradual flexibilização futura de juros.</p>
        </div>

        {/* Card Câmbio Futuro */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Câmbio Dólar (R$/USD)</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-100">R$ 5.60 <span className="text-xs font-normal text-slate-400">proj. 2027</span></div>
          <p className="text-xs text-slate-400">Equilíbrio de balanço de pagamentos e fluxos externos.</p>
        </div>
      </div>

      {/* Gráficos de Projeção Comparativa */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Projeção Inflação e PIB */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Projeção: IPCA vs. Crescimento do PIB (%)</h3>
              <p className="text-xs text-slate-400">Expectativas medianas do mercado financeiro</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              Focus
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { year: '2026', ipca: 4.1, pib: 2.2 },
                  { year: '2027', ipca: 3.8, pib: 2.0 },
                  { year: '2028', ipca: 3.5, pib: 2.0 },
                ]}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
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
                  formatter={(val: any) => [`${Number(val).toFixed(2)}%`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="ipca" name="IPCA Esperado (%)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pib" name="Crescimento PIB Esperado (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Projeção Selic e Câmbio */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Projeção: Taxa Selic & Dólar</h3>
              <p className="text-xs text-slate-400">Cenário prospectivo de juros básicos e câmbio</p>
            </div>
            <span className="text-xs font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
              Focus
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { year: '2026', selic: 11.75, cambio: 5.5 },
                  { year: '2027', selic: 10.5, cambio: 5.6 },
                  { year: '2028', selic: 9.5, cambio: 5.65 },
                ]}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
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
                  formatter={(val: any, name: any) => [
                    name === 'selic' ? `${Number(val).toFixed(2)}% a.a.` : `R$ ${Number(val).toFixed(2)}`,
                    name === 'selic' ? 'Selic' : 'Dólar',
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="selic" name="Taxa SELIC (% a.a.)" fill="#0d9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cambio" name="Dólar PTAX (R$)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
