import React from 'react';
import { Download, Plus, Sparkles, RefreshCw, Bell, Sun, Moon, FileText, Settings } from 'lucide-react';
import { BrandSettings, AppTab } from '../types';

interface HeaderProps {
  onOpenExtractor: () => void;
  onOpenNotifications: () => void;
  onOpenNewVacation: () => void;
  unreadAlertsCount: number;
  onRefreshData: () => void;
  isRefreshing?: boolean;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onExportPDF: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  brandSettings?: BrandSettings;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenExtractor,
  onOpenNotifications,
  onOpenNewVacation,
  unreadAlertsCount,
  onRefreshData,
  isRefreshing,
  activeTab,
  setActiveTab,
  onExportPDF,
  theme,
  onToggleTheme,
  brandSettings,
}) => {
  const isDark = theme === 'dark';

  return (
    <header className={`h-20 border-b px-8 flex items-center justify-between shrink-0 sticky top-0 z-20 transition-colors ${
      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {activeTab === 'home' && 'Página Inicial — Portal de Inteligência Grupo Prever'}
            {activeTab === 'kpis_executivos' && 'KPIs Executivos — Indicadores Chave de Inteligência'}
            {activeTab === 'farol_ferias' && 'Farol Férias — Demonstrativo Anual de Férias A4'}
            {activeTab === 'dashboard' && 'Gestão de Férias & Compliance'}
            {activeTab === 'detailed_base' && 'Base Detalhada — Espelho do Relatório Oficial'}
            {activeTab === 'reports' && 'Relatórios PDF & Emissão de Extratos'}
            {activeTab === 'settings' && 'Configurações e Gestão da Base de Dados'}
          </h1>
          <p className={`text-xs font-medium mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {activeTab === 'home' && 'Visão executiva e científica de ciência de dados para governança de férias, análise preditiva e compliance CLT'}
            {activeTab === 'kpis_executivos' && 'Monitoramento preditivo de adesão CLT, riscos trabalhistas, escala operacional e módulos de governança'}
            {activeTab === 'farol_ferias' && 'Matriz anual de escala por mês (JAN-DEZ) formatada para impressão A4 e relatórios em PDF de alta qualidade'}
            {activeTab === 'dashboard' && 'Gestão Inteligente de Férias — Processamento e controle automático de períodos de gozo e compliance CLT'}
            {activeTab === 'detailed_base' && 'Visão tabular completa com todas as 17 colunas oficiais e dados 100% reais de todas as empresas'}
            {activeTab === 'reports' && 'Documentos formais, auditorias de riscos CLT e escalas por departamento'}
            {activeTab === 'settings' && 'Edições, criação e exclusão de registros, atualizaciones de PDFs e link do Google Sheets'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle Button */}
        <button
          onClick={onToggleTheme}
          title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
          className={`p-2.5 rounded-xl border transition-all ${
            isDark 
              ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700' 
              : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
          }`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
        </button>

        {/* Refresh button */}
        <button
          onClick={onRefreshData}
          disabled={isRefreshing}
          title="Atualizar Dados"
          className={`p-2.5 rounded-xl border transition-colors ${
            isDark 
              ? 'text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
          }`}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
        </button>

        {/* Notifications Bell */}
        <button
          onClick={onOpenNotifications}
          className={`relative p-2.5 rounded-xl border transition-colors ${
            isDark 
              ? 'text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-slate-200'
          }`}
          title="Central de Alertas CLT"
        >
          <Bell className="w-4 h-4 text-amber-400" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        {/* Export PDF Button */}
        <button
          onClick={() => setActiveTab('reports')}
          className={`border px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold transition-colors shadow-2xs ${
            isDark 
              ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700' 
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4 text-emerald-500" />
          <span className="hidden sm:inline">Relatórios PDF</span>
        </button>

        {/* New Vacation primary button */}
        <button
          onClick={onOpenNewVacation}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Férias</span>
        </button>
      </div>
    </header>
  );
};
