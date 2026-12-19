import React, { useState, useEffect } from 'react';
import {
  Crown,
  Scale,
  Calendar,
  MapPin,
  Briefcase,
  Flag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  TrendingUp,
  CreditCard,
  Scroll,
} from 'lucide-react';
import {
  LeaderProfile,
  LegalHistoryItem,
  MandateMetrics,
  invokeCommand,
} from '../lib/tauri';

export const LideresDossie: React.FC = () => {
  const [leaders, setLeaders] = useState<LeaderProfile[]>([]);
  const [mandates, setMandates] = useState<MandateMetrics[]>([]);
  const [selectedLeaderSlug, setSelectedLeaderSlug] = useState<string>('bolsonaro');
  const [legalHistory, setLegalHistory] = useState<LegalHistoryItem[]>([]);
  const [compLeaderA, setCompLeaderA] = useState<string>('bolsonaro');
  const [compLeaderB, setCompLeaderB] = useState<string>('lula-1-2');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedLeaderSlug) {
      loadLegalHistory(selectedLeaderSlug);
    }
  }, [selectedLeaderSlug]);

  const loadData = async () => {
    try {
      const [ldrs, mnds] = await Promise.all([
        invokeCommand<LeaderProfile[]>('get_leaders'),
        invokeCommand<MandateMetrics[]>('get_mandate_metrics'),
      ]);
      setLeaders(ldrs);
      setMandates(mnds);
    } catch (err) {
      console.error(err);
    }
  };

  const loadLegalHistory = async (slug: string) => {
    try {
      const hist = await invokeCommand<LegalHistoryItem[]>('get_leader_legal_history', {
        leader_slug: slug,
      });
      setLegalHistory(hist);
    } catch (err) {
      console.error(err);
    }
  };

  const selectedLeader = leaders.find((l) => l.slug === selectedLeaderSlug) || leaders[0];
  const mandateA = mandates.find((m) => m.president_slug === compLeaderA) || mandates[3];
  const mandateB = mandates.find((m) => m.president_slug === compLeaderB) || mandates[0];

  const getStatusBadge = (status: string) => {
    if (status.includes('Anulado') || status.includes('Absolvido')) {
      return (
        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center space-x-1">
          <CheckCircle2 className="w-3 h-3" />
          <span>{status}</span>
        </span>
      );
    }
    if (status.includes('Inelegível') || status.includes('Cassado')) {
      return (
        <span className="text-[11px] font-bold text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 flex items-center space-x-1">
          <XCircle className="w-3 h-3" />
          <span>{status}</span>
        </span>
      );
    }
    return (
      <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20 flex items-center space-x-1">
        <Clock className="w-3 h-3" />
        <span>{status}</span>
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400 mb-1">
          <Crown className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Auditoria Política & Prontuário</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-100">Dossiê de Lideranças & Comparador Presidencial</h2>
        <p className="text-xs text-slate-400 max-w-3xl">
          Cruzamento auditável de fatos: dados biográficos completos, comparativo direto de desempenho econômico e fiscal entre mandatos, e prontuário de inquéritos, processos e prisões baseado em certidões oficiais do STF, TSE e tribunais federais.
        </p>
      </div>

      {/* SEÇÃO 1: COMPARADOR DIRETO DE GOVERNOS (BOLSONARO VS LULA VS TEMER VS DILMA) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Comparador de Desempenho de Mandatos</h3>
              <p className="text-xs text-slate-400">Selecione dois governos para confrontar os números oficiais</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <select
              value={compLeaderA}
              onChange={(e) => setCompLeaderA(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-bold focus:outline-none focus:border-emerald-500"
            >
              {mandates.map((m) => (
                <option key={m.president_slug} value={m.president_slug}>
                  {m.mandate_name}
                </option>
              ))}
            </select>

            <span className="font-extrabold text-slate-500 px-1">VS</span>

            <select
              value={compLeaderB}
              onChange={(e) => setCompLeaderB(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-lg font-bold focus:outline-none focus:border-emerald-500"
            >
              {mandates.map((m) => (
                <option key={m.president_slug} value={m.president_slug}>
                  {m.mandate_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {mandateA && mandateB && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Bloco Mandato A */}
            <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-base font-bold text-slate-100">{mandateA.mandate_name}</span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                  {mandateA.start_year} – {mandateA.end_year}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">PIB Médio Anual</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">+{mandateA.gdp_growth_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Inflação Média (IPCA)</span>
                  <div className="text-base font-bold text-amber-400 mt-1">{mandateA.inflation_ipca_avg}% a.a.</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Dólar Médio</span>
                  <div className="text-base font-bold text-blue-400 mt-1">R$ {mandateA.dollar_rate_avg.toFixed(2)}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Taxa SELIC Média</span>
                  <div className="text-base font-bold text-teal-400 mt-1">{mandateA.selic_rate_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Desemprego Médio</span>
                  <div className="text-base font-bold text-slate-200 mt-1">{mandateA.unemployment_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Dívida Bruta Final</span>
                  <div className="text-base font-bold text-slate-200 mt-1">{mandateA.public_debt_gdp_end}% do PIB</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Desmatamento Amazônia</span>
                  <div className="text-base font-bold text-rose-400 mt-1">{mandateA.total_deforestation_km2.toLocaleString('pt-BR')} km²</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Focos de Queimadas</span>
                  <div className="text-base font-bold text-orange-400 mt-1">{mandateA.fire_outbreaks_total.toLocaleString('pt-BR')}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Cartão Corporativo Total</span>
                  <div className="text-base font-bold text-purple-400 mt-1">R$ {(mandateA.corporate_card_spent_brl / 1_000_000).toFixed(1)} mi</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Leis Sancionadas</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">{mandateA.bills_sanctioned_count}</div>
                </div>
              </div>
            </div>

            {/* Bloco Mandato B */}
            <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-base font-bold text-slate-100">{mandateB.mandate_name}</span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                  {mandateB.start_year} – {mandateB.end_year}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">PIB Médio Anual</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">+{mandateB.gdp_growth_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Inflação Média (IPCA)</span>
                  <div className="text-base font-bold text-amber-400 mt-1">{mandateB.inflation_ipca_avg}% a.a.</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Dólar Médio</span>
                  <div className="text-base font-bold text-blue-400 mt-1">R$ {mandateB.dollar_rate_avg.toFixed(2)}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Taxa SELIC Média</span>
                  <div className="text-base font-bold text-teal-400 mt-1">{mandateB.selic_rate_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Desemprego Médio</span>
                  <div className="text-base font-bold text-slate-200 mt-1">{mandateB.unemployment_avg}%</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Dívida Bruta Final</span>
                  <div className="text-base font-bold text-slate-200 mt-1">{mandateB.public_debt_gdp_end}% do PIB</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Desmatamento Amazônia</span>
                  <div className="text-base font-bold text-rose-400 mt-1">{mandateB.total_deforestation_km2.toLocaleString('pt-BR')} km²</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Focos de Queimadas</span>
                  <div className="text-base font-bold text-orange-400 mt-1">{mandateB.fire_outbreaks_total.toLocaleString('pt-BR')}</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Cartão Corporativo Total</span>
                  <div className="text-base font-bold text-purple-400 mt-1">R$ {(mandateB.corporate_card_spent_brl / 1_000_000).toFixed(1)} mi</div>
                </div>
                <div className="p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Leis Sancionadas</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">{mandateB.bills_sanctioned_count}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SEÇÃO 2: FICHA BIOGRÁFICA & PRONTUÁRIO JUDICIAL */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100">Ficha Técnica & Prontuário Jurídico</h3>
            <p className="text-xs text-slate-400">Selecione uma liderança para examinar certidões, inquéritos e decisões de tribunais</p>
          </div>

          {/* Seletor de Líderes */}
          <div className="flex flex-wrap gap-2">
            {leaders.map((l) => (
              <button
                key={l.slug}
                onClick={() => setSelectedLeaderSlug(l.slug)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedLeaderSlug === l.slug
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {l.common_name}
              </button>
            ))}
          </div>
        </div>

        {selectedLeader && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card Biográfico */}
            <div className="bg-slate-950/80 border border-slate-800 p-5 rounded-xl space-y-4">
              <div className="flex items-center space-x-4">
                <img
                  src={selectedLeader.avatar_url || ''}
                  alt={selectedLeader.full_name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-700 shadow-md"
                />
                <div>
                  <h4 className="font-bold text-slate-100 text-base">{selectedLeader.full_name}</h4>
                  <div className="text-xs font-semibold text-emerald-400 mt-0.5">{selectedLeader.role}</div>
                  <div className="text-[11px] text-slate-400">Mandatos: {selectedLeader.mandate_periods}</div>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800/80">
                {selectedLeader.bio}
              </p>

              <div className="space-y-2.5 pt-2 border-t border-slate-800 text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center space-x-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>Nascimento:</span>
                  </span>
                  <span className="font-semibold text-slate-200">{selectedLeader.birth_date}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center space-x-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Naturalidade:</span>
                  </span>
                  <span className="font-semibold text-slate-200">{selectedLeader.birth_place}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center space-x-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                    <span>Profissão:</span>
                  </span>
                  <span className="font-semibold text-slate-200">{selectedLeader.profession}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="flex items-center space-x-1.5">
                    <Flag className="w-3.5 h-3.5 text-slate-400" />
                    <span>Partido Atual:</span>
                  </span>
                  <span className="font-bold text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    {selectedLeader.current_party}
                  </span>
                </div>
                <div className="text-slate-400 pt-1">
                  <span>Partidos Anteriores: </span>
                  <span className="text-slate-300">{selectedLeader.past_parties || 'Nenhum'}</span>
                </div>
              </div>
            </div>

            {/* Linha do Tempo Judicial / Inquéritos / Decisões Oficiais */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-slate-200">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <h4 className="font-bold text-sm">Registros Oficiais e Julgamentos dos Tribunais</h4>
                </div>
                <span className="text-xs text-slate-400 font-medium">STF • STJ • TSE • TRF</span>
              </div>

              {legalHistory.length === 0 ? (
                <div className="p-8 bg-slate-950/60 rounded-xl border border-slate-800 text-center text-xs text-slate-400">
                  Nenhum processo ou inquérito de repercussão criminal/eleitoral ativo listado nesta base de dados oficial.
                </div>
              ) : (
                <div className="space-y-3">
                  {legalHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-slate-100">{item.case_title}</span>
                          {item.was_arrested && (
                            <span className="text-[10px] font-extrabold uppercase bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded border border-rose-500/30">
                              Preso ({item.arrest_duration_days} dias)
                            </span>
                          )}
                        </div>
                        {getStatusBadge(item.current_status)}
                      </div>

                      <div className="text-xs text-slate-400 flex items-center space-x-3">
                        <span>Data: <b>{item.date}</b></span>
                        <span>Órgão Julgador: <b className="text-slate-300">{item.court}</b></span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                        {item.charge_description}
                      </p>

                      <div className="text-[11px] text-emerald-400/90 pt-1 flex items-start space-x-1.5">
                        <span className="font-bold text-slate-400 shrink-0">Decisão Oficial:</span>
                        <span>{item.legal_outcome_details}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
