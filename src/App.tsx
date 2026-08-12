import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ExecutiveKPIsView } from './components/ExecutiveKPIsView';
import { FarolFeriasView } from './components/FarolFeriasView';
import { DashboardStats } from './components/DashboardStats';
import { FilterBar } from './components/FilterBar';
import { VacationsTable } from './components/VacationsTable';
import { ChartsSection } from './components/ChartsSection';
import { ExtractorView } from './components/ExtractorView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { DetailedBaseView } from './components/DetailedBaseView';
import { NotificationsDrawer } from './components/NotificationsDrawer';
import { VacationFormModal } from './components/VacationFormModal';
import { VacationRecord, Employee, NotificationAlert, FilterState, DashboardStats as StatsType, BrandSettings, DEFAULT_BRAND_SETTINGS, AppTab } from './types';
import { generateManagerialReportPDF } from './utils/pdfGenerator';
import { fetchAllData, saveVacationRecord, deleteVacationRecord, commitBatchRecords, subscribeToRealtimeData, calculateDashboardStats, generateClientAlerts } from './utils/dataService';
import { CheckCircle2, AlertCircle, RefreshCw, Sparkles, Layers, CheckSquare, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [previousTab, setPreviousTab] = useState<AppTab>('home');
  const [detailedBaseSearchQuery, setDetailedBaseSearchQuery] = useState<string>('');
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [clearFiltersTrigger, setClearFiltersTrigger] = useState<number>(0);

  const handleNavigateToDetailedBase = (query: string = '') => {
    setPreviousTab(activeTab);
    setDetailedBaseSearchQuery(query);
    setActiveTab('detailed_base');
  };

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('prever_hr_theme') as 'light' | 'dark') || 'light';
  });

  const [brandSettings, setBrandSettings] = useState<BrandSettings>(() => {
    const saved = localStorage.getItem('prever_hr_brand_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_BRAND_SETTINGS;
  });

  const [vacations, setVacations] = useState<VacationRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [alerts, setAlerts] = useState<NotificationAlert[]>([]);
  const [stats, setStats] = useState<StatsType>({
    totalColaboradores: 0,
    feriasAtivas: 0,
    feriasAgendadas: 0,
    prazoCriticoCount: 0,
    prazoAtencaoCount: 0,
    vencidasDobroCount: 0,
    abonoCount: 0,
    totalDiasGozadosAno: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modals & Drawers state
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isVacationModalOpen, setIsVacationModalOpen] = useState(false);
  const [vacationToEdit, setVacationToEdit] = useState<VacationRecord | null>(null);

  // Notification Toast Message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    colaborador: '',
    departamento: '',
    cnpj: '',
    empresa: '',
    status: '',
    cltStatus: '',
    dateStart: '',
    dateEnd: '',
  });

  // Toggle Theme
  function handleToggleTheme() {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('prever_hr_theme', newTheme);
  }

  // Update root element class for dark mode
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Unique Departments (Sorted A-Z)
  const departments = Array.from(new Set(vacations.map(v => v.department)))
    .filter(Boolean)
    .sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));

  // Fetch data on mount & subscribe to realtime Cloud Firestore updates
  useEffect(() => {
    fetchData();
    const unsub = subscribeToRealtimeData(({ vacations: updatedVacations }) => {
      if (updatedVacations && updatedVacations.length > 0) {
        setVacations(updatedVacations);
        setStats(calculateDashboardStats(updatedVacations));
        setAlerts(generateClientAlerts(updatedVacations));
      }
    });
    return () => {
      if (unsub) unsub();
    };
  }, []);

  async function fetchData() {
    setIsRefreshing(true);
    try {
      const data = await fetchAllData();
      setVacations(data.vacations);
      setEmployees(data.employees);
      setAlerts(data.alerts);
      setStats(data.stats);
      if (data.settings?.brandSettings) {
        setBrandSettings(data.settings.brandSettings);
      }
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }

  // Row Selection & Explode to Dashboard Logic
  function handleToggleRowSelect(id: string) {
    setSelectedRowIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleSelectAllRows(ids: string[]) {
    setSelectedRowIds(prev => {
      const next = new Set(prev);
      const allIn = ids.every(id => next.has(id));
      if (allIn) {
        ids.forEach(id => next.delete(id));
      } else {
        ids.forEach(id => next.add(id));
      }
      return next;
    });
  }

  function handleClearRowSelect() {
    setSelectedRowIds(new Set());
    showToast("Filtro de linhas flegadas limpo com sucesso.");
  }

  function handleExplodeToDashboard() {
    setActiveTab('dashboard');
    showToast(`🚀 Dashboard filtrado com sucesso para os ${selectedRowIds.size} registros flegados!`);
  }

  // Base dataset: if rows are flagged in Detailed Base, restrict base to flagged rows
  const baseVacations = useMemo(() => {
    if (selectedRowIds.size === 0) return vacations;
    return vacations.filter(v => selectedRowIds.has(v.id));
  }, [vacations, selectedRowIds]);

  // Filter handlers
  function handleChangeFilter(key: keyof FilterState, value: string) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  function handleResetFilters() {
    setFilters({
      searchQuery: '',
      colaborador: '',
      departamento: '',
      cnpj: '',
      empresa: '',
      status: '',
      cltStatus: '',
      dateStart: '',
      dateEnd: '',
    });
  }

  function handleClearAllFilters() {
    handleResetFilters();
    setSelectedRowIds(new Set());
    setDetailedBaseSearchQuery('');
    setClearFiltersTrigger(prev => prev + 1);
    showToast("Todos os filtros de todas as páginas foram limpos com sucesso!");
  }

  // Filter logic
  const filteredVacations = baseVacations.filter(v => {
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      const match = (v.employeeName && v.employeeName.toLowerCase().includes(q)) ||
                    (v.cpf && v.cpf.includes(q)) ||
                    (v.cnpj && v.cnpj.includes(q)) ||
                    (v.empresa && v.empresa.toLowerCase().includes(q)) ||
                    (v.registrationCode && v.registrationCode.toLowerCase().includes(q)) ||
                    (v.department && v.department.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (filters.colaborador && v.employeeName && !v.employeeName.toLowerCase().includes(filters.colaborador.toLowerCase())) {
      return false;
    }

    if (filters.departamento && v.department && v.department.toLowerCase() !== filters.departamento.toLowerCase()) {
      return false;
    }

    if (filters.cnpj && v.cnpj && v.cnpj !== filters.cnpj) {
      return false;
    }

    if (filters.empresa && v.empresa && v.empresa.toLowerCase() !== filters.empresa.toLowerCase()) {
      return false;
    }

    if (filters.status && v.status !== filters.status) {
      return false;
    }

    if (filters.cltStatus && v.cltStatus !== filters.cltStatus) {
      return false;
    }

    if (filters.dateStart && v.periodoGozoInicio < filters.dateStart) {
      return false;
    }

    if (filters.dateEnd && v.periodoGozoFim > filters.dateEnd) {
      return false;
    }

    return true;
  });

  // Dynamic stats calculated from filteredVacations
  const filteredStats = useMemo<StatsType>(() => {
    const uniqueEmployees = new Set(filteredVacations.map(v => v.employeeName.trim().toUpperCase())).size;
    const totalRegistros = filteredVacations.length;
    const feriasAtivas = filteredVacations.filter(v => v.status === 'em_gozo' || v.status === 'Em Gozo').length;
    const feriasAgendadas = filteredVacations.filter(v => v.status === 'agendada' || v.status === 'Agendada').length;
    const prazoCriticoCount = filteredVacations.filter(v => v.cltStatus === 'critico').length;
    const prazoAtencaoCount = filteredVacations.filter(v => v.cltStatus === 'atencao').length;
    const vencidasDobroCount = filteredVacations.filter(v => v.cltStatus === 'vencido').length;
    const abonoCount = filteredVacations.filter(v => v.abonoPecuniario || (v.diasAbono && v.diasAbono > 0) || (v.diasAbonoReport && v.diasAbonoReport > 0)).length;
    const totalDiasGozadosAno = filteredVacations.reduce((acc, curr) => acc + (curr.diasGozo || 0), 0);

    return {
      totalColaboradores: uniqueEmployees,
      totalRegistros,
      feriasAtivas,
      feriasAgendadas,
      prazoCriticoCount,
      prazoAtencaoCount,
      vencidasDobroCount,
      abonoCount,
      totalDiasGozadosAno
    };
  }, [filteredVacations]);

  // Save Vacation (New / Edit)
  async function handleSaveVacation(record: Partial<VacationRecord>) {
    try {
      const updated = await saveVacationRecord(record);
      showToast("Registro de férias salvo com sucesso no banco de dados.");
      setVacations(updated);
      fetchData();
    } catch (err) {
      console.error("Erro ao salvar registro:", err);
    }
  }

  // Delete Vacation
  async function handleDeleteVacation(id: string) {
    try {
      const updated = await deleteVacationRecord(id);
      showToast("Registro removido com sucesso.");
      setVacations(updated);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  }

  // Commit Drive Extracted Batch to System Store
  async function handleCommitExtractedBatch(records: VacationRecord[]) {
    try {
      const updated = await commitBatchRecords(records);
      showToast(`${records.length} novos registros incorporados com sucesso!`);
      setVacations(updated);
      fetchData();
    } catch (err) {
      console.error("Erro ao salvar lote:", err);
    }
  }

  // Mark Alert Read
  async function handleMarkAlertRead(alertId: string) {
    try {
      await fetch('/api/alerts/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertId })
      });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  }

  // Send Notification Email / Slack
  async function handleSendEmailNotification(alertOrVacation: NotificationAlert | VacationRecord) {
    const vacationId = 'vacationId' in alertOrVacation ? alertOrVacation.vacationId : alertOrVacation.id;
    const employeeName = alertOrVacation.employeeName;

    try {
      const res = await fetch('/api/notifications/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vacationId })
      });

      if (res.ok) {
        showToast(`Notificação enviada com sucesso para o gestor responsável por ${employeeName}!`);
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Export PDF Managerial Report
  function handleExportManagerialPDF() {
    let filterDescription = "Todos os registros";
    if (filters.departamento) filterDescription += ` | Depto: ${filters.departamento}`;
    if (filters.colaborador) filterDescription += ` | Colaborador: ${filters.colaborador}`;
    if (filters.cltStatus) filterDescription += ` | Status CLT: ${filters.cltStatus}`;

    generateManagerialReportPDF(filteredVacations, filterDescription);
    showToast("Relatório Gerencial PDF exportado com sucesso.");
  }

  const unreadAlertsCount = alerts.filter(a => !a.read).length;
  const isDark = theme === 'dark';

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-200 ${
      isDark ? 'bg-slate-950 text-slate-100 dark' : 'bg-slate-50 text-slate-900'
    }`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Sidebar Navigation - Hidden on Home Page for full screen layout */}
      {activeTab !== 'home' && (
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          unreadAlertsCount={unreadAlertsCount}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onClearAllFilters={handleClearAllFilters}
          brandSettings={brandSettings}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header Bar - Hidden on Home Page for full screen immersive animation */}
        {activeTab !== 'home' && (
          <Header
            onOpenExtractor={() => setActiveTab('settings')}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenNewVacation={() => {
              setVacationToEdit(null);
              setIsVacationModalOpen(true);
            }}
            unreadAlertsCount={unreadAlertsCount}
            onRefreshData={fetchData}
            isRefreshing={isRefreshing}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onExportPDF={handleExportManagerialPDF}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            brandSettings={brandSettings}
          />
        )}

        {/* Scrollable Body */}
        <div className={`flex-1 overflow-y-auto custom-scrollbar ${activeTab === 'home' ? 'p-0' : 'p-8 space-y-6'}`}>
          
          {/* Flagged Filter Banner when rows are selected from Detailed Base */}
          {selectedRowIds.size > 0 && activeTab === 'dashboard' && (
            <div className="bg-gradient-to-r from-blue-900/90 via-indigo-900/90 to-blue-900/90 text-white rounded-2xl p-4 border border-blue-500/50 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-3">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-400/30">
                  <Sparkles className="w-6 h-6 text-amber-300 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-extrabold tracking-tight">
                      Filtro Flegado Ativo: {selectedRowIds.size} colaborador(es) explodido(s) da Base Detalhada
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-black uppercase tracking-wider">
                      Filtro Ativo
                    </span>
                  </div>
                  <p className="text-xs text-blue-200 mt-0.5">
                    Todos os cartões de estatísticas, gráficos de projeção e tabela do Dashboard estão exibindo exclusivamente os dados dos registros flegados.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => setActiveTab('detailed_base')}
                  className="bg-blue-800/80 hover:bg-blue-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border border-blue-400/30"
                >
                  Gerenciar Linhas ({selectedRowIds.size})
                </button>
                <button
                  onClick={handleClearRowSelect}
                  className="bg-rose-600/90 hover:bg-rose-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs"
                >
                  Limpar Filtro Flegado
                </button>
              </div>
            </div>
          )}

          {/* Banner Callout if critical alerts exist */}
          {stats.prazoCriticoCount + stats.vencidasDobroCount > 0 && activeTab === 'dashboard' && (
            <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-orange-500/30">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-white/20 rounded-xl text-white">
                  <AlertCircle className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-sm font-bold tracking-tight">
                    Atenção: Existem {stats.prazoCriticoCount + stats.vencidasDobroCount} concessões em prazo crítico ou vencido!
                  </h2>
                  <p className="text-xs text-orange-100 mt-0.5">
                    Conforme o Art. 137 da CLT, o atraso no gozo das férias gera pagamento em dobro.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  handleChangeFilter('cltStatus', stats.vencidasDobroCount > 0 ? 'vencido' : 'critico');
                  setIsNotificationsOpen(true);
                }}
                className="bg-white text-orange-700 hover:bg-orange-50 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-colors shadow-xs whitespace-nowrap self-start sm:self-auto"
              >
                Ver Alertas CLT
              </button>
            </div>
          )}

          {/* Tab View Selection */}
          {activeTab === 'home' ? (
            <HomeView
              setActiveTab={setActiveTab}
              stats={filteredStats}
              vacations={vacations}
              brandSettings={brandSettings}
              theme={theme}
              onExportPDF={handleExportManagerialPDF}
            />
          ) : activeTab === 'kpis_executivos' ? (
            <ExecutiveKPIsView
              stats={filteredStats}
              vacations={vacations}
              setActiveTab={setActiveTab}
              theme={theme}
            />
          ) : activeTab === 'farol_ferias' ? (
            <FarolFeriasView
              vacations={vacations}
              brandSettings={brandSettings}
              theme={theme}
              setActiveTab={setActiveTab}
            />
          ) : activeTab === 'detailed_base' ? (
            <DetailedBaseView
              vacations={vacations}
              employees={employees}
              theme={theme}
              initialSearchQuery={detailedBaseSearchQuery}
              onReturnPrevious={() => setActiveTab(previousTab || 'dashboard')}
              selectedRowIds={selectedRowIds}
              onToggleRowSelect={handleToggleRowSelect}
              onSelectAllRows={handleSelectAllRows}
              onClearRowSelect={handleClearRowSelect}
              onExplodeToDashboard={handleExplodeToDashboard}
              clearTrigger={clearFiltersTrigger}
            />
          ) : activeTab === 'reports' ? (
            <ReportsView 
              vacations={vacations}
              employees={employees}
              theme={theme}
              clearTrigger={clearFiltersTrigger}
            />
          ) : activeTab === 'settings' ? (
            <SettingsView
              vacations={vacations}
              employees={employees}
              onRefreshData={fetchData}
              onEditVacation={(vac) => {
                setVacationToEdit(vac);
                setIsVacationModalOpen(true);
              }}
              onDeleteVacation={handleDeleteVacation}
              onOpenNewVacation={() => {
                setVacationToEdit(null);
                setIsVacationModalOpen(true);
              }}
              onShowToast={showToast}
              theme={theme}
              clearTrigger={clearFiltersTrigger}
              brandSettings={brandSettings}
              onUpdateBrandSettings={(newBrand) => setBrandSettings(newBrand)}
            />
          ) : (
            <>
              {/* Filter Controls */}
              <FilterBar
                filters={filters}
                onChangeFilter={handleChangeFilter}
                onResetFilters={handleResetFilters}
                employees={employees}
                departments={departments}
                onExportPDF={handleExportManagerialPDF}
                totalFilteredRecords={filteredVacations.length}
                theme={theme}
              />

              {/* Top Stats Cards (Dynamic based on active filters) */}
              <DashboardStats 
                stats={filteredStats}
                onFilterCLTStatus={(status) => handleChangeFilter('cltStatus', status)}
                theme={theme}
              />

              {/* Visual Charts (Dynamic based on active filters) */}
              <ChartsSection 
                vacations={filteredVacations} 
                theme={theme}
                onNavigateToDetailedBase={handleNavigateToDetailedBase}
              />

              {/* Main Interactive Table */}
              {isLoading ? (
                <div className={`p-12 rounded-2xl text-center border my-6 ${
                  isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
                  <p className="text-xs font-bold">Carregando base de dados de férias Prever...</p>
                </div>
              ) : (
                <VacationsTable
                  vacations={filteredVacations}
                  onEdit={(vac) => {
                    setVacationToEdit(vac);
                    setIsVacationModalOpen(true);
                  }}
                  onDelete={handleDeleteVacation}
                  onNotifyEmployee={handleSendEmailNotification}
                  onOpenNewVacation={() => {
                    setVacationToEdit(null);
                    setIsVacationModalOpen(true);
                  }}
                  onNavigateToDetailedBase={handleNavigateToDetailedBase}
                  theme={theme}
                />
              )}
            </>
          )}

        </div>

      </main>

      {/* Drawers and Modals */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        alerts={alerts}
        onMarkRead={handleMarkAlertRead}
        onSendEmail={handleSendEmailNotification}
      />

      <VacationFormModal
        isOpen={isVacationModalOpen}
        onClose={() => {
          setIsVacationModalOpen(false);
          setVacationToEdit(null);
        }}
        onSave={handleSaveVacation}
        vacationToEdit={vacationToEdit}
        employees={employees}
      />

    </div>
  );
}
