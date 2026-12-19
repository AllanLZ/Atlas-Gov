import React, { useState, useEffect } from 'react';
import { Sidebar, TabType } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './pages/Dashboard';
import { LideresDossie } from './pages/LideresDossie';
import { Governadores } from './pages/Governadores';
import { ContasPublicas } from './pages/ContasPublicas';
import { MeioAmbienteRiquezas } from './pages/MeioAmbienteRiquezas';
import { Economico } from './pages/Economico';
import { Legislativo } from './pages/Legislativo';
import { ProjecoesFuturas } from './pages/ProjecoesFuturas';
import { Configuracoes } from './pages/Configuracoes';
import { invokeCommand } from './lib/tauri';

export function App() {
  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [isCollecting, setIsCollecting] = useState(false);
  const [collectionMessage, setCollectionMessage] = useState<string | null>(null);
  const [stats, setStats] = useState({
    economic_records: 3850,
    propositions_records: 1420,
    votes_records: 490,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await invokeCommand<any>('get_database_stats');
      if (res) setStats(res);
    } catch (e) {
      console.error(e);
    }
  };

  const handleQuickCollect = async () => {
    setIsCollecting(true);
    setCollectionMessage('Sincronizando BCB, IBGE, INPE, Tesouro, SICONFI, Câmara e Senado com o SQLite...');
    try {
      await invokeCommand('collect_all_sources');
      setCollectionMessage('Base de dados SQLite totalmente atualizada com sucesso!');
      await loadStats();
      setTimeout(() => setCollectionMessage(null), 4000);
    } catch (err) {
      setCollectionMessage(`Aviso: ${err}`);
      setTimeout(() => setCollectionMessage(null), 5000);
    } finally {
      setIsCollecting(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 font-sans">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isCollecting={isCollecting}
        onQuickCollect={handleQuickCollect}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header stats={stats} isOnline={true} />

        {/* Global Toast / Sync Banner */}
        {collectionMessage && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/30 px-6 py-2 flex items-center justify-between text-xs text-emerald-400 font-medium">
            <span>{collectionMessage}</span>
            <button
              onClick={() => setCollectionMessage(null)}
              className="text-slate-400 hover:text-slate-200"
            >
              ✕
            </button>
          </div>
        )}

        {/* Content Area with smooth scroll */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto pb-10">
            {currentTab === 'dashboard' && <Dashboard />}
            {currentTab === 'lideres' && <LideresDossie />}
            {currentTab === 'governadores' && <Governadores />}
            {currentTab === 'contas' && <ContasPublicas />}
            {currentTab === 'meioambiente' && <MeioAmbienteRiquezas />}
            {currentTab === 'economico' && <Economico />}
            {currentTab === 'legislativo' && <Legislativo />}
            {currentTab === 'projecoes' && <ProjecoesFuturas />}
            {currentTab === 'configuracoes' && <Configuracoes />}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
