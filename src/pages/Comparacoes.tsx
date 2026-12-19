import React, { useState, useEffect } from 'react';
import {
  GitCompare,
  Building,
  Calendar,
  ThumbsUp,
  ThumbsDown,
  TrendingUp,
  Award,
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
import { PartyStat, invokeCommand } from '../lib/tauri';

export const Comparacoes: React.FC = () => {
  const [partyStats, setPartyStats] = useState<PartyStat[]>([]);
  const [selectedPeriodA, setSelectedPeriodA] = useState('2019-2022');
  const [selectedPeriodB, setSelectedPeriodB] = useState('2023-2026');

  useEffect(() => {
    loadPartyStats();
  }, []);

  const loadPartyStats = async () => {
    try {
      const stats = await invokeCommand<PartyStat[]>('get_party_stats');
      setPartyStats(stats);
    } catch (err) {
      console.error(err);
    }
  };

  const periodData = {
    '2011-2016': {
      label: '2011 – 2016',
      ipcaMedio: '6.9% a.a.',
      pibMedio: '+0.5% a.a.',
      selicMedia: '11.8% a.a.',
      dolarMedio: 'R$ 2.65',
      status: 'Recessão 2015-2016',
    },
    '2016-2018': {
      label: '2016 – 2018',
      ipcaMedio: '4.8% a.a.',
      pibMedio: '+1.3% a.a.',
      selicMedia: '8.4% a.a.',
      dolarMedio: 'R$ 3.45',
      status: 'Teto de Gastos / Reformas',
    },
    '2019-2022': {
      label: '2019 – 2022',
      ipcaMedio: '6.4% a.a.',
      pibMedio: '+1.5% a.a.',
      selicMedia: '6.2% a.a.',
      dolarMedio: 'R$ 5.15',
      status: 'Choque Pandemia / Selic Mínima 2%',
    },
    '2023-2026': {
      label: '2023 – 2026',
      ipcaMedio: '4.3% a.a.',
      pibMedio: '+2.9% a.a.',
      selicMedia: '11.5% a.a.',
      dolarMedio: 'R$ 5.35',
      status: 'Reforma Tributária / Arcabouço',
    },
  };

  const dataA = (periodData as any)[selectedPeriodA];
  const dataB = (periodData as any)[selectedPeriodB];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-100">Comparações Históricas & Partidárias</h2>
        <p className="text-xs text-slate-400">Compare o desempenho econômico entre governos e a produtividade das bancadas partidárias</p>
      </div>

      {/* Comparação de Mandatos Lado a Lado */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-emerald-400">
            <GitCompare className="w-5 h-5" />
            <h3 className="font-bold text-base text-slate-100">Comparador de Períodos de Governo</h3>
          </div>

          <div className="flex items-center space-x-3 text-xs">
            <select
              value={selectedPeriodA}
              onChange={(e) => setSelectedPeriodA(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold focus:outline-none"
            >
              <option value="2011-2016">2011 – 2016</option>
              <option value="2016-2018">2016 – 2018</option>
              <option value="2019-2022">2019 – 2022</option>
              <option value="2023-2026">2023 – 2026</option>
            </select>

            <span className="text-slate-400 font-bold">VS</span>

            <select
              value={selectedPeriodB}
              onChange={(e) => setSelectedPeriodB(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-semibold focus:outline-none"
            >
              <option value="2011-2016">2011 – 2016</option>
              <option value="2016-2018">2016 – 2018</option>
              <option value="2019-2022">2019 – 2022</option>
              <option value="2023-2026">2023 – 2026</option>
            </select>
          </div>
        </div>

        {/* Comparativo Visual Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Período A */}
          <div className="p-5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-base font-bold text-slate-100">{dataA.label}</span>
              <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                {dataA.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Inflação Média (IPCA)</div>
                <div className="text-base font-bold text-slate-100 mt-1">{dataA.ipcaMedio}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Crescimento PIB Médio</div>
                <div className="text-base font-bold text-emerald-400 mt-1">{dataA.pibMedio}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Taxa Selic Média</div>
                <div className="text-base font-bold text-teal-400 mt-1">{dataA.selicMedia}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Câmbio Dólar Médio</div>
                <div className="text-base font-bold text-blue-400 mt-1">{dataA.dolarMedio}</div>
              </div>
            </div>
          </div>

          {/* Período B */}
          <div className="p-5 bg-slate-950/80 rounded-xl border border-emerald-500/30 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-base font-bold text-slate-100">{dataB.label}</span>
              <span className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded border border-slate-800">
                {dataB.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Inflação Média (IPCA)</div>
                <div className="text-base font-bold text-slate-100 mt-1">{dataB.ipcaMedio}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Crescimento PIB Médio</div>
                <div className="text-base font-bold text-emerald-400 mt-1">{dataB.pibMedio}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Taxa Selic Média</div>
                <div className="text-base font-bold text-teal-400 mt-1">{dataB.selicMedia}</div>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-lg">
                <div className="text-slate-400">Câmbio Dólar Médio</div>
                <div className="text-base font-bold text-blue-400 mt-1">{dataB.dolarMedio}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Produtividade Partidária */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <h3 className="font-bold text-base text-slate-100">Atividade e Votos por Partido</h3>
          <p className="text-xs text-slate-400">Volume de propostas apresentadas e aprovações em plenário</p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={partyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="party" stroke="#64748b" fontSize={11} tickLine={false} />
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
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="total_propositions" name="Total Proposições" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="approved_propositions" name="Aprovadas / Convertidas" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tabela de Partidos */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold">
                <th className="py-2.5 px-3">Partido</th>
                <th className="py-2.5 px-3">Propostas Criadas</th>
                <th className="py-2.5 px-3">Propostas Aprovadas</th>
                <th className="py-2.5 px-3">Taxa de Sucesso</th>
                <th className="py-2.5 px-3">Votos Sim</th>
                <th className="py-2.5 px-3">Votos Não</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {partyStats.map((p) => {
                const rate = p.total_propositions > 0
                  ? ((p.approved_propositions / p.total_propositions) * 100).toFixed(1)
                  : '0.0';
                return (
                  <tr key={p.party} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-slate-100">{p.party}</td>
                    <td className="py-2.5 px-3 text-slate-300">{p.total_propositions}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-semibold">{p.approved_propositions}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-200">{rate}%</td>
                    <td className="py-2.5 px-3 text-emerald-400">{p.total_votes_yes}</td>
                    <td className="py-2.5 px-3 text-rose-400">{p.total_votes_no}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
