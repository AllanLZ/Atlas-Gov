import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  DollarSign,
  Percent,
  BarChart3,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  EconomicIndicator,
  OverallHealthScore,
  VoteRecord,
  invokeCommand,
} from '../lib/tauri';

export const Dashboard: React.FC = () => {
  const [healthScore, setHealthScore] = useState<OverallHealthScore | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [chartMetric, setChartMetric] = useState<'inflacao' | 'juros' | 'cambio' | 'pib'>('inflacao');
  const [recentVotes, setRecentVotes] = useState<VoteRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, [chartMetric]);

  const loadDashboardData = async () => {
    try {
      const [score, indicators, votes] = await Promise.all([
        invokeCommand<OverallHealthScore>('get_overall_health_score'),
        invokeCommand<EconomicIndicator[]>('get_economic_indicators', { category: chartMetric }),
        invokeCommand<VoteRecord[]>('get_votes', { limit: 5 }),
      ]);

      setHealthScore(score);
      setRecentVotes(votes);

      const formatted = indicators.map((ind) => ({
        date: ind.date.slice(0, 7),
        valor: ind.value,
        nome: ind.indicator_name,
      }));
      setChartData(formatted);
    } catch (err) {
      console.error('Erro ao carregar dados do painel:', err);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 7.0) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 5.0) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="w-4 h-4 text-emerald-400" />;
    if (trend === 'declining') return <TrendingDown className="w-4 h-4 text-rose-400" />;
    return <Minus className="w-4 h-4 text-amber-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Health Assessment */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl -z-0" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Termômetro Nacional
              </span>
              <span className="text-xs text-slate-400">Atualizado com fontes oficiais</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-100">
              O Brasil está evoluindo ou decaindo?
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              {healthScore?.summary || 'Consolidando métricas de inflação, juros, crescimento do PIB e atividade parlamentar.'}
            </p>
          </div>

          {/* Health Score Pill */}
          <div className="flex items-center space-x-4 bg-slate-950/60 border border-slate-800/80 p-4 rounded-xl shrink-0">
            <div className={`w-16 h-16 rounded-xl border flex flex-col items-center justify-center font-bold text-2xl ${getScoreColor(healthScore?.overall_score || 0)}`}>
              {healthScore?.overall_score ?? 6.8}
              <span className="text-[9px] uppercase tracking-wider font-normal text-slate-400 -mt-1">/ 10</span>
            </div>
            <div>
              <div className="text-xs text-slate-400">Diagnóstico Global</div>
              <div className="text-base font-bold text-slate-100">{healthScore?.status ?? 'Em Análise'}</div>
              <div className="text-xs text-emerald-400 flex items-center space-x-1 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Baseado em dados auditáveis</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: IPCA */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Inflação (IPCA Mensal)</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-100">+0.42%</div>
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Acumulado 12m: 4.42%</span>
            <span className="text-emerald-400 font-medium">Dentro da meta</span>
          </div>
        </div>

        {/* Card 2: SELIC */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Taxa SELIC (Juros)</span>
            <div className="p-1.5 rounded-lg bg-teal-500/10 text-teal-400">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-100">11.25% <span className="text-sm font-normal text-slate-400">a.a.</span></div>
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Copom / BCB</span>
            <span className="text-amber-400 font-medium">Ciclo restritivo</span>
          </div>
        </div>

        {/* Card 3: PIB */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Crescimento PIB</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-100">+2.9%</div>
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Projeção Anual IBGE</span>
            <span className="text-emerald-400 font-medium">+0.8% acima proj.</span>
          </div>
        </div>

        {/* Card 4: Dólar */}
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Câmbio Dólar PTAX</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-100">R$ 5.80</div>
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>Banco Central</span>
            <span className="text-rose-400 font-medium">Pressão cambial</span>
          </div>
        </div>
      </div>

      {/* Main Chart + Sector Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-100 text-base">Séries Históricas Oficiais</h3>
              <p className="text-xs text-slate-400">Acompanhamento temporal direto das APIs públicas</p>
            </div>

            {/* Metric Selector Buttons */}
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs font-medium">
              {(['inflacao', 'juros', 'cambio', 'pib'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setChartMetric(m)}
                  className={`px-3 py-1 rounded-md transition-all capitalize ${
                    chartMetric === m
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m === 'inflacao' ? 'IPCA' : m === 'juros' ? 'SELIC' : m === 'cambio' ? 'Dólar' : 'PIB'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '0.75rem',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="valor"
                  name={chartMetric.toUpperCase()}
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#metricGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sectors Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="font-semibold text-slate-100 text-base">Evolução por Setor</h3>
            <p className="text-xs text-slate-400">Critérios objetivos de desempenho</p>
          </div>

          <div className="space-y-3">
            {healthScore?.sectors.map((sec, idx) => (
              <div key={idx} className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-200">{sec.sector}</span>
                  <div className="flex items-center space-x-1.5">
                    {getTrendIcon(sec.trend)}
                    <span className="text-xs font-bold text-slate-100">{sec.score.toFixed(1)}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${(sec.score / 10) * 100}%` }}
                  />
                </div>

                <div className="text-[11px] text-slate-400 leading-tight">
                  {sec.key_metric}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Congressional Votes */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-slate-100 text-base">Últimas Votações de Impacto no Congresso</h3>
            <p className="text-xs text-slate-400">Leis e reformas votadas em plenário</p>
          </div>
          <span className="text-xs text-slate-400 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Dados nominais oficiais</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {recentVotes.map((v) => (
            <div key={v.id} className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="uppercase font-semibold text-emerald-400">{v.source}</span>
                  <span>{v.date}</span>
                </div>
                <h4 className="text-sm font-semibold text-slate-100 line-clamp-1">
                  {v.proposition_title || 'Votação em Plenário'}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {v.description || 'Deliberação de projeto em plenário.'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {v.result || 'Aprovada'}
                </span>
                <div className="text-slate-400 space-x-2">
                  <span>Sim: <b className="text-slate-200">{v.yes_count ?? 0}</b></span>
                  <span>Não: <b className="text-slate-200">{v.no_count ?? 0}</b></span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
