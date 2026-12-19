import React, { useState, useEffect } from 'react';
import {
  Trees,
  Flame,
  Droplets,
  Pickaxe,
  TrendingUp,
  AlertTriangle,
  Layers,
  MapPin,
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
import {
  EnvironmentalRecord,
  NaturalResourceExtraction,
  invokeCommand,
} from '../lib/tauri';

export const MeioAmbienteRiquezas: React.FC = () => {
  const [envRecords, setEnvRecords] = useState<EnvironmentalRecord[]>([]);
  const [resources, setResources] = useState<NaturalResourceExtraction[]>([]);
  const [selectedBiome, setSelectedBiome] = useState<string>('Amazônia');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [env, res] = await Promise.all([
        invokeCommand<EnvironmentalRecord[]>('get_environmental_records'),
        invokeCommand<NaturalResourceExtraction[]>('get_natural_resources'),
      ]);
      setEnvRecords(env);
      setResources(res);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredEnv = envRecords.filter((r) => r.biome === selectedBiome);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400 mb-1">
          <Trees className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">INPE (PRODES / BDQueimadas) • ANP • ANM</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Meio Ambiente & Riquezas do País</h2>
        <p className="text-xs text-slate-400 max-w-3xl">
          Auditoria ecológica e patrimonial: monitoramento anual de desmatamento e queimadas por bioma pelo INPE, e dados da exploração das riquezas naturais do Brasil (produção e curva do Pré-Sal, mineração de ferro/ouro e arrecadação de royalties).
        </p>
      </div>

      {/* SEÇÃO 1: DESMATAMENTO E QUEIMADAS (INPE) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Trees className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Desmatamento Oficial PRODES e Focos de Calor</h3>
              <p className="text-xs text-slate-400">Dados auditados por satélite do Instituto Nacional de Pesquisas Espaciais</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400">Bioma:</span>
            <select
              value={selectedBiome}
              onChange={(e) => setSelectedBiome(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-bold focus:outline-none focus:border-emerald-500"
            >
              <option value="Amazônia">Amazônia</option>
              <option value="Cerrado">Cerrado</option>
              <option value="Pantanal">Pantanal</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Desmatamento km2 */}
          <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Área Desmatada (em km² por ano)</h4>
                <p className="text-xs text-slate-400">Taxa oficial calculada pelo PRODES/INPE</p>
              </div>
              <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                PRODES
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredEnv} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                    formatter={(val: any) => [`${Number(val).toLocaleString('pt-BR')} km²`, 'Desmatamento']}
                  />
                  <Bar dataKey="deforestation_km2" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Focos de Queimadas */}
          <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Focos de Calor e Queimadas</h4>
                <p className="text-xs text-slate-400">Contagem de focos ativos detectados por satélite</p>
              </div>
              <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                BDQueimadas
              </span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredEnv} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                    formatter={(val: any) => [`${Number(val).toLocaleString('pt-BR')} focos`, 'Queimadas']}
                  />
                  <Line type="monotone" dataKey="fire_spots_count" stroke="#f97316" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* SEÇÃO 2: RIQUEZAS DO PAÍS (PETRÓLEO, PRÉ-SAL E MINERAÇÃO) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
          <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">Exploração de Riquezas: Petróleo, Pré-Sal & Minérios</h3>
            <p className="text-xs text-slate-400">Volume de produção nacional e arrecadação de royalties para o país</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Petróleo e Pré-Sal */}
          <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Produção de Petróleo & Participação do Pré-Sal</h4>
                <p className="text-xs text-slate-400">Milhares de barris de petróleo/dia e % vindo do Pré-Sal</p>
              </div>
              <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                ANP
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={resources} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                    formatter={(val: any, name: any) => [
                      name === 'pre_sal_share_pct' ? `${Number(val).toFixed(1)}%` : `${Number(val).toLocaleString('pt-BR')} mil bpd`,
                      name === 'pre_sal_share_pct' ? '% Pré-Sal' : 'Produção Total',
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Line type="monotone" dataKey="oil_barrels_day_k" name="Produção Total (mil bpd)" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="pre_sal_share_pct" name="% Vinda do Pré-Sal" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Royalties Arrecadados */}
          <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-slate-100 text-sm">Royalties e Compensações Financeiras (R$ Bilhões)</h4>
                <p className="text-xs text-slate-400">Arrecadação total de royalties de petróleo e mineração (CFEM)</p>
              </div>
              <span className="text-xs font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">
                ANP • ANM
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resources} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                    formatter={(val: any) => [`R$ ${Number(val).toFixed(1)} bi`, 'Royalties']}
                  />
                  <Bar dataKey="royalties_collected_bi" fill="#0d9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
