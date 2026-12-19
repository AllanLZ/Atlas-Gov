import React, { useState, useEffect } from 'react';
import {
  Calculator,
  TrendingDown,
  TrendingUp,
  DollarSign,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  EconomicIndicator,
  PurchasingPowerResult,
  invokeCommand,
} from '../lib/tauri';

export const Economico: React.FC = () => {
  // Calculadora state
  const [baseYear, setBaseYear] = useState<number>(2010);
  const [compareYear, setCompareYear] = useState<number>(2024);
  const [baseValue, setBaseValue] = useState<number>(1000);
  const [calcResult, setCalcResult] = useState<PurchasingPowerResult | null>(null);

  // Indicators state
  const [inflationHistory, setInflationHistory] = useState<EconomicIndicator[]>([]);
  const [selicHistory, setSelicHistory] = useState<EconomicIndicator[]>([]);
  const [dollarHistory, setDollarHistory] = useState<EconomicIndicator[]>([]);

  useEffect(() => {
    loadEconomicData();
    calculatePower();
  }, []);

  const loadEconomicData = async () => {
    try {
      const [inf, sel, dol] = await Promise.all([
        invokeCommand<EconomicIndicator[]>('get_economic_indicators', { category: 'inflacao' }),
        invokeCommand<EconomicIndicator[]>('get_economic_indicators', { category: 'juros' }),
        invokeCommand<EconomicIndicator[]>('get_economic_indicators', { category: 'cambio' }),
      ]);
      setInflationHistory(inf);
      setSelicHistory(sel);
      setDollarHistory(dol);
    } catch (err) {
      console.error(err);
    }
  };

  const calculatePower = async () => {
    try {
      const res = await invokeCommand<PurchasingPowerResult>('calculate_purchasing_power', {
        base_year: Number(baseYear),
        compare_year: Number(compareYear),
        base_value: Number(baseValue),
      });
      setCalcResult(res);
    } catch (err) {
      console.error(err);
    }
  };

  const yearsList = [2000, 2005, 2010, 2015, 2018, 2020, 2022, 2024, 2026];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-100">Indicadores Econômicos & Poder de Compra</h2>
        <p className="text-xs text-slate-400">Correção monetária oficial (IPCA), evolução do câmbio e taxa básica de juros</p>
      </div>

      {/* Calculadora de Poder de Compra */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="flex items-center space-x-2 text-emerald-400 mb-4">
          <Calculator className="w-5 h-5" />
          <h3 className="font-bold text-base text-slate-100">Simulador Real de Poder de Compra (IPCA Oficial)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-950/70 p-4 rounded-xl border border-slate-800/80">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Valor Original (R$)</label>
            <input
              type="number"
              value={baseValue}
              onChange={(e) => setBaseValue(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-semibold focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Ano Inicial</label>
            <select
              value={baseYear}
              onChange={(e) => setBaseYear(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-semibold focus:outline-none focus:border-emerald-500"
            >
              {yearsList.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Ano de Comparação</label>
            <select
              value={compareYear}
              onChange={(e) => setCompareYear(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 font-semibold focus:outline-none focus:border-emerald-500"
            >
              {yearsList.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div>
            <button
              onClick={calculatePower}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2 px-4 rounded-lg text-sm transition-all shadow-md shadow-emerald-500/20 active:scale-95"
            >
              Calcular Correção
            </button>
          </div>
        </div>

        {/* Resultado */}
        {calcResult && (
          <div className="mt-5 p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 rounded-xl border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs text-slate-400">Poder de compra equivalente</span>
              <div className="text-3xl font-black text-emerald-400">
                R$ {calcResult.adjusted_value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-slate-400">
                Para comprar o mesmo que <b>R$ {calcResult.base_value.toLocaleString('pt-BR')}</b> comprava em {calcResult.base_year}, você precisa de <b>R$ {calcResult.adjusted_value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</b> em {calcResult.compare_year}.
              </p>
            </div>

            <div className="flex items-center space-x-6 text-center shrink-0">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Inflação Acumulada</div>
                <div className="text-lg font-bold text-amber-400">+{calcResult.accumulated_inflation_pct}%</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <div className="text-xs text-slate-400">Perda de Poder</div>
                <div className="text-lg font-bold text-rose-400">-{calcResult.loss_of_purchasing_power_pct}%</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grid com Câmbio e SELIC */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico Câmbio */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Cotação do Dólar PTAX (R$/USD)</h3>
              <p className="text-xs text-slate-400">Histórico de fechamento oficial do Banco Central</p>
            </div>
            <span className="text-xs font-bold text-slate-200 bg-slate-800 px-2 py-1 rounded">
              Série 1 BCB
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dollarHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`R$ ${Number(val).toFixed(2)}`, 'Câmbio']}
                />
                <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico SELIC */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Taxa SELIC Meta (% ao ano)</h3>
              <p className="text-xs text-slate-400">Decisões do Comitê de Política Monetária (Copom)</p>
            </div>
            <span className="text-xs font-bold text-slate-200 bg-slate-800 px-2 py-1 rounded">
              Série 432 BCB
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={selicHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`${Number(val).toFixed(2)}% a.a.`, 'SELIC']}
                />
                <Line type="monotone" dataKey="value" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
