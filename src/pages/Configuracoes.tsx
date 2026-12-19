import React, { useState } from 'react';
import {
  Settings,
  Database,
  RefreshCw,
  Key,
  CheckCircle,
  ExternalLink,
  Shield,
  Download,
} from 'lucide-react';
import { CollectionStatus, invokeCommand } from '../lib/tauri';

export const Configuracoes: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [collectingSource, setCollectingSource] = useState<string | null>(null);
  const [statusMap, setStatusMap] = useState<Record<string, string>>({});

  const sources = [
    {
      id: 'bcb',
      name: 'Banco Central do Brasil (SGS)',
      desc: 'Taxa SELIC, IPCA oficial, Dólar PTAX e atividade econômica.',
      auth: 'Aberta (Sem autenticação)',
      url: 'https://dadosabertos.bcb.gov.br',
    },
    {
      id: 'ibge',
      name: 'IBGE (SIDRA / Agregados)',
      desc: 'PIB trimestral, inflação setorial e mercado de trabalho.',
      auth: 'Aberta (Sem autenticação)',
      url: 'https://servicodados.ibge.gov.br',
    },
    {
      id: 'camara',
      name: 'Câmara dos Deputados',
      desc: 'Proposições legislativas, tramitações e votações nominais.',
      auth: 'Aberta (Sem autenticação)',
      url: 'https://dadosabertos.camara.leg.br',
    },
    {
      id: 'senado',
      name: 'Senado Federal',
      desc: 'Matérias legislativas e votações em plenário.',
      auth: 'Aberta (Sem autenticação)',
      url: 'https://legis.senado.leg.br/dadosabertos',
    },
    {
      id: 'ipea',
      name: 'IPEA Data',
      desc: 'Séries históricas e indicadores socioeconômicos estruturais.',
      auth: 'Aberta (Sem autenticação)',
      url: 'http://www.ipeadata.gov.br',
    },
    {
      id: 'transparencia',
      name: 'Portal da Transparência',
      desc: 'Despesas públicas da União e programas sociais.',
      auth: 'Requer Chave Gratuita',
      url: 'https://portaldatransparencia.gov.br/api-de-dados',
    },
  ];

  const handleCollect = async (sourceId: string) => {
    setCollectingSource(sourceId);
    try {
      const res = await invokeCommand<CollectionStatus>('collect_source', { source: sourceId });
      setStatusMap((prev) => ({
        ...prev,
        [sourceId]: res.message || 'Sincronizado!',
      }));
    } catch (err) {
      setStatusMap((prev) => ({
        ...prev,
        [sourceId]: `Erro: ${err}`,
      }));
    } finally {
      setCollectingSource(null);
    }
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('transparencia_api_key', apiKey);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Fontes de Dados & Configurações</h2>
        <p className="text-xs text-slate-400">Gerenciamento de conexões, chaves de API e sincronizações manuais</p>
      </div>

      {/* Fontes de Dados Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-200">Fontes Oficiais Conectadas</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sources.map((s) => {
            const isSyncing = collectingSource === s.id;
            const message = statusMap[s.id];

            return (
              <div
                key={s.id}
                className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-100 text-sm">{s.name}</h4>
                    <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {s.auth}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
                </div>

                {message && (
                  <div className="text-xs text-emerald-400 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                    {message}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-400 hover:text-slate-200 flex items-center space-x-1"
                  >
                    <span>Portal Oficial</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <button
                    onClick={() => handleCollect(s.id)}
                    disabled={isSyncing}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1.5 transition-all ${
                      isSyncing
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 active:scale-95'
                    }`}
                  >
                    <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Coletando...' : 'Coletar Agora'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Portal da Transparência API Key Setup */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center space-x-2 text-teal-400">
          <Key className="w-5 h-5" />
          <h3 className="font-bold text-base text-slate-100">Chave do Portal da Transparência (Opcional)</h3>
        </div>

        <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
          Para extrair microdados detalhados de licitações federais e despesas do Poder Executivo, cadastre gratuitamente um e-mail no Portal da Transparência e cole sua chave abaixo.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="password"
            placeholder="Cole aqui sua chave (chave-api-dados)..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="flex-1 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-teal-500"
          />
          <button
            onClick={handleSaveApiKey}
            className="w-full sm:w-auto bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-5 py-2 rounded-lg text-xs transition-all shadow-md active:scale-95 flex items-center justify-center space-x-1.5"
          >
            {isSaved && <CheckCircle className="w-3.5 h-3.5" />}
            <span>{isSaved ? 'Chave Salva!' : 'Salvar Chave'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
