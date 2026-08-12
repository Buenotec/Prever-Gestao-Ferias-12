import React, { useState, useEffect } from 'react';
import { 
  Home, LayoutDashboard, Bell, FileText, FolderSync, 
  Sun, Moon, Layers, Settings, ChevronLeft, PanelLeftClose, PanelLeftOpen,
  FilterX, AlertTriangle, Sparkles, CalendarRange
} from 'lucide-react';
import { BrandSettings, AppTab } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  unreadAlertsCount: number;
  onOpenNotifications: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onClearAllFilters?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  brandSettings?: BrandSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  unreadAlertsCount,
  onOpenNotifications,
  theme,
  onToggleTheme,
  onClearAllFilters,
  isCollapsed: externalIsCollapsed,
  onToggleCollapse: externalOnToggleCollapse,
  brandSettings,
}) => {
  const isDark = theme === 'dark';
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);

  // Logo settings
  const logoUrl = brandSettings?.logoUrl || 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';
  const logoSize = brandSettings?.logoSize || 36;
  const logoOpacity = (brandSettings?.logoOpacity ?? 100) / 100;
  const logoGlowColor = brandSettings?.logoGlowColor || 'transparent';
  const logoBrightness = brandSettings?.logoBrightness ?? 100;
  const logoContrast = brandSettings?.logoContrast ?? 100;
  const logoRotation = brandSettings?.logoRotation ?? 0;
  const logoBorderRadius = brandSettings?.logoBorderRadius ?? 8;
  const logoAnimation = brandSettings?.logoAnimation || 'none';

  const logoAnimClass = 
    logoAnimation === 'pulse' ? 'animate-pulse' :
    logoAnimation === 'glow' ? 'animate-pulse' :
    logoAnimation === 'bounce' ? 'animate-bounce' :
    logoAnimation === 'spin' ? 'animate-spin-slow' :
    logoAnimation === 'hover_scale' ? 'hover:scale-110' : '';

  const dropShadowFilter = (logoGlowColor && logoGlowColor !== 'transparent' && logoAnimation !== 'none')
    ? `drop-shadow(0 0 8px ${logoGlowColor})`
    : '';

  // Internal state if external is not provided
  const [internalIsCollapsed, setInternalIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('prever_hr_sidebar_collapsed') === 'true';
  });

  const isCollapsed = externalIsCollapsed !== undefined ? externalIsCollapsed : internalIsCollapsed;

  const handleToggle = () => {
    if (externalOnToggleCollapse) {
      externalOnToggleCollapse();
    } else {
      const next = !internalIsCollapsed;
      setInternalIsCollapsed(next);
      localStorage.setItem('prever_hr_sidebar_collapsed', String(next));
    }
  };

  return (
    <aside className={`relative flex flex-col h-screen sticky top-0 shrink-0 border-r transition-all duration-300 ease-in-out z-30 ${
      isCollapsed ? 'w-20' : 'w-64'
    } ${
      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-900 border-slate-800 text-white'
    }`}>
      
      {/* 🚀 MODERN NEON TOGGLE BUTTON (EDGE FLOATING) */}
      <button
        onClick={handleToggle}
        title={isCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
        aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
        className="absolute -right-3.5 top-7 z-50 group flex items-center justify-center w-7 h-7 rounded-full bg-slate-900 border border-cyan-500/80 text-cyan-400 hover:text-cyan-200 hover:border-cyan-300 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.6)] hover:shadow-[0_0_22px_rgba(6,182,212,0.95)]"
      >
        {/* Neon Glow Pulse Aura */}
        <span className="absolute -inset-1 rounded-full bg-cyan-500/30 blur-sm opacity-70 group-hover:opacity-100 group-hover:scale-125 transition-all animate-pulse" />
        
        {/* Animated Chevron with 180deg flip */}
        <ChevronLeft 
          className={`w-4 h-4 relative z-10 transition-transform duration-500 ease-out text-cyan-300 drop-shadow-[0_0_6px_rgba(6,182,212,0.9)] ${
            isCollapsed ? 'rotate-180' : 'rotate-0'
          }`} 
        />
      </button>

      {/* Brand Header */}
      <div className={`border-b border-slate-800 flex flex-col items-center justify-center text-center transition-all duration-300 ${
        isCollapsed ? 'py-4 px-2' : 'py-5 px-3'
      }`}>
        {/* Logo / Icon */}
        <div className="relative group cursor-pointer flex items-center justify-center w-full min-h-[64px]">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo Prever"
              style={{
                height: isCollapsed ? '40px' : `${Math.max(logoSize * 2.2, 100)}px`,
                maxHeight: isCollapsed ? '44px' : '130px',
                opacity: logoOpacity,
                filter: `brightness(${logoBrightness}%) contrast(${logoContrast}%) ${dropShadowFilter}`.trim(),
                borderRadius: `${logoBorderRadius}px`,
                transform: `rotate(${logoRotation}deg)`,
                imageRendering: 'auto',
              }}
              className={`object-contain w-full transition-all duration-300 drop-shadow-lg ${logoAnimClass}`}
            />
          ) : (
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-cyan-500 to-indigo-600 rounded-2xl flex items-center justify-center font-black text-white shadow-xl shadow-cyan-500/30 text-2xl transition-transform duration-300 group-hover:scale-105">
              P
            </div>
          )}
          {isCollapsed && (
            <span className="absolute left-14 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl shadow-cyan-500/10">
              Prever HR
            </span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {/* Página Inicial */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('home')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'home'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/35 border border-cyan-300/40'
                : 'text-cyan-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Home className="w-4 h-4 shrink-0 text-cyan-300" />
            {!isCollapsed && <span>Página Inicial</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Página Inicial
            </span>
          )}
        </div>

        {/* KPIs Executivos */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('kpis_executivos')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'kpis_executivos'
                ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white shadow-lg shadow-cyan-500/35 border border-cyan-300/40'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0 text-cyan-400 animate-pulse" />
            {!isCollapsed && <span>KPIs Executivos</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-cyan-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              KPIs Executivos
            </span>
          )}
        </div>

        {/* Farol Férias */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('farol_ferias')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'farol_ferias'
                ? 'bg-gradient-to-r from-amber-500 via-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/35 border border-amber-300/40'
                : 'text-amber-300 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <CalendarRange className="w-4 h-4 shrink-0 text-amber-400" />
            {!isCollapsed && <span>Farol Férias</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-amber-300 text-xs font-bold rounded-lg border border-amber-500/40 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Farol Férias
            </span>
          )}
        </div>

        {/* Dashboard */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span>Dashboard Principal</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Dashboard Principal
            </span>
          )}
        </div>

        {/* Base Detalhada */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('detailed_base')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'detailed_base'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0 text-blue-400" />
            {!isCollapsed && <span>Base Detalhada</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Base Detalhada
            </span>
          )}
        </div>

        {/* Relatórios PDF */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('reports')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'reports'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0 text-emerald-400" />
            {!isCollapsed && <span>Relatórios PDF</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Relatórios PDF
            </span>
          )}
        </div>

        {/* Configurações & Ajustes */}
        <div className="relative group">
          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'} py-3 rounded-xl text-xs font-bold transition-all text-left ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/35 border border-blue-400/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
            }`}
          >
            <Settings className="w-4 h-4 shrink-0 text-blue-400" />
            {!isCollapsed && <span>Configurações & Ajustes</span>}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Configurações & Ajustes
            </span>
          )}
        </div>

        {/* Alertas & Riscos CLT */}
        <div className="relative group">
          <button
            onClick={onOpenNotifications}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-0' : 'justify-between px-3'} py-3 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors text-left`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell className="w-4 h-4 shrink-0 text-amber-400" />
                {isCollapsed && unreadAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 bg-rose-500 text-white text-[9px] font-black rounded-full flex items-center justify-center animate-pulse">
                    {unreadAlertsCount > 9 ? '9+' : unreadAlertsCount}
                  </span>
                )}
              </div>
              {!isCollapsed && <span>Alertas & Riscos CLT</span>}
            </div>
            {!isCollapsed && unreadAlertsCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-extrabold bg-rose-500 text-white rounded-full animate-bounce">
                {unreadAlertsCount}
              </span>
            )}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-2.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Alertas & Riscos CLT ({unreadAlertsCount})
            </span>
          )}
        </div>
      </nav>

      {/* Theme Toggle & Status Footer */}
      <div className="p-3 border-t border-slate-800 space-y-3">
        {/* Theme Switcher Button */}
        <div className="relative group">
          <button
            onClick={onToggleTheme}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'justify-between p-2.5'} bg-slate-800/80 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all border border-slate-700/60`}
          >
            <div className="flex items-center gap-2">
              {isDark ? (
                <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              {!isCollapsed && <span>Tema: {isDark ? 'Escuro' : 'Claro'}</span>}
            </div>
            {!isCollapsed && (
              <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${isDark ? 'bg-indigo-600' : 'bg-slate-600'}`}>
                <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isDark ? 'translate-x-4' : 'translate-x-0'}`} />
              </div>
            )}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-1.5 px-2.5 py-1 bg-slate-900 text-white text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Alternar Tema ({isDark ? 'Escuro' : 'Claro'})
            </span>
          )}
        </div>

        {/* Limpar Tudo (Clear All Filters) Button */}
        <div className="relative group">
          <button
            type="button"
            onClick={() => setIsConfirmClearOpen(true)}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center p-2.5' : 'justify-between p-2.5'} bg-slate-800/80 hover:bg-rose-950/40 hover:border-rose-500/50 rounded-xl text-xs font-bold text-slate-300 hover:text-rose-300 transition-all border border-slate-700/60 group`}
            title="Limpar todos os filtros de todas as páginas"
          >
            <div className="flex items-center gap-2">
              <FilterX className="w-4 h-4 text-rose-400 group-hover:scale-110 shrink-0 transition-transform" />
              {!isCollapsed && <span>Limpar Tudo</span>}
            </div>
            {!isCollapsed && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono font-semibold">Filtros</span>
            )}
          </button>
          {isCollapsed && (
            <span className="absolute left-16 top-1.5 px-2.5 py-1 bg-slate-900 text-rose-300 text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
              Limpar Todos os Filtros
            </span>
          )}
        </div>

        {/* Confirmation Modal for Clearing All Filters */}
        {isConfirmClearOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 text-left">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-400 shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">
                    Limpar Todos os Filtros
                  </h3>
                  <p className="text-xs text-slate-200 leading-relaxed font-bold">
                    Tem certeza que deseja limpar todos os filtros
                  </p>
                  <p className="text-[11px] text-slate-400 leading-normal pt-1">
                    Esta ação redefinirá todas as buscas, seleções de empresas, departamentos, status e registros flegados em todas as páginas do sistema.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsConfirmClearOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsConfirmClearOpen(false);
                    if (onClearAllFilters) {
                      onClearAllFilters();
                    }
                  }}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold rounded-xl transition-all shadow-lg shadow-rose-600/30 active:scale-95"
                >
                  Sim, Limpar Tudo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status widget */}
        <div className={`bg-slate-800/50 p-2.5 rounded-xl border border-slate-800/80 ${isCollapsed ? 'flex justify-center' : ''}`}>
          {!isCollapsed ? (
            <>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-1">
                Motor IA Prever
              </p>
              <div className="flex items-center justify-between">
                <span className="text-white text-xs font-semibold flex items-center gap-1.5">
                  <FolderSync className="w-3.5 h-3.5 text-cyan-400" /> Drive Sync
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-emerald-400 font-bold">Ativo</span>
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
                </div>
              </div>
            </>
          ) : (
            <div className="relative group flex items-center justify-center" title="Drive Sync Ativo">
              <FolderSync className="w-4 h-4 text-cyan-400 animate-pulse" />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
              <span className="absolute left-16 top-0 px-2.5 py-1 bg-slate-900 text-cyan-300 text-xs font-bold rounded-lg border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                Motor IA Prever: Drive Sync Ativo
              </span>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

