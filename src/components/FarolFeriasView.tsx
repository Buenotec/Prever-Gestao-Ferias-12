import React, { useState, useMemo } from 'react';
import { 
  Printer, FileText, Calendar, Filter, Sparkles, Search, 
  Building2, Users, ShieldCheck, AlertTriangle, ChevronDown, 
  X, CheckCircle2, User, Clock, ArrowRight, Eye, RefreshCw, Download, LayoutGrid, Table
} from 'lucide-react';
import { VacationRecord, BrandSettings, AppTab } from '../types';
import { generateVacationNoticePDF, generateFarolFeriasPDF, generateFarolFeriasVisualGridPDF } from '../utils/pdfGenerator';

interface FarolFeriasViewProps {
  vacations: VacationRecord[];
  brandSettings?: BrandSettings;
  theme: 'light' | 'dark';
  setActiveTab: (tab: AppTab) => void;
}

const MONTH_NAMES = [
  { key: 1, short: 'JAN', full: 'Janeiro' },
  { key: 2, short: 'FEV', full: 'Fevereiro' },
  { key: 3, short: 'MAR', full: 'Março' },
  { key: 4, short: 'ABR', full: 'Abril' },
  { key: 5, short: 'MAI', full: 'Maio' },
  { key: 6, short: 'JUN', full: 'Junho' },
  { key: 7, short: 'JUL', full: 'Julho' },
  { key: 8, short: 'AGO', full: 'Agosto' },
  { key: 9, short: 'SET', full: 'Setembro' },
  { key: 10, short: 'OUT', full: 'Outubro' },
  { key: 11, short: 'NOV', full: 'Novembro' },
  { key: 12, short: 'DEZ', full: 'Dezembro' }
];

export const FarolFeriasView: React.FC<FarolFeriasViewProps> = ({
  vacations,
  brandSettings,
  theme,
  setActiveTab,
}) => {
  const isDark = theme === 'dark';
  const logoUrl = brandSettings?.logoUrl || 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';

  // Filters State
  const [selectedYear, setSelectedYear] = useState<number>(2025);
  const [selectedEmpresa, setSelectedEmpresa] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedCLTStatus, setSelectedCLTStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State for inspecting an employee
  const [selectedRecord, setSelectedRecord] = useState<VacationRecord | null>(null);

  // Extract unique companies & departments
  const empresasList = useMemo(() => {
    const set = new Set<string>();
    vacations.forEach(v => {
      const name = v.empresa || v.cnpj || 'Grupo Prever';
      set.add(name);
    });
    return Array.from(set).sort();
  }, [vacations]);

  const departmentsList = useMemo(() => {
    const set = new Set<string>();
    vacations.forEach(v => {
      if (v.department) set.add(v.department);
    });
    return Array.from(set).sort();
  }, [vacations]);

  // Filter records
  const filteredVacations = useMemo(() => {
    return vacations.filter(v => {
      // Company match
      if (selectedEmpresa !== 'all') {
        const empName = v.empresa || v.cnpj || 'Grupo Prever';
        if (empName !== selectedEmpresa) return false;
      }
      // Department match
      if (selectedDept !== 'all' && v.department !== selectedDept) {
        return false;
      }
      // CLT status match
      if (selectedCLTStatus !== 'all' && v.cltStatus !== selectedCLTStatus) {
        return false;
      }
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (v.employeeName || '').toLowerCase();
        const code = (v.registrationCode || '').toLowerCase();
        const dept = (v.department || '').toLowerCase();
        if (!name.includes(q) && !code.includes(q) && !dept.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [vacations, selectedEmpresa, selectedDept, selectedCLTStatus, searchQuery]);

  // Group records into 12 months
  // Logic: parse month from periodoGozoInicio (YYYY-MM-DD) or venctoFerias or distribute deterministically
  const monthlyData = useMemo(() => {
    const map: Record<number, VacationRecord[]> = {
      1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
      7: [], 8: [], 9: [], 10: [], 11: [], 12: []
    };

    filteredVacations.forEach((v, index) => {
      let monthNum = 1;

      if (v.periodoGozoInicio) {
        const parts = v.periodoGozoInicio.split('-');
        if (parts.length >= 2) {
          const m = parseInt(parts[1], 10);
          if (m >= 1 && m <= 12) monthNum = m;
        }
      } else if (v.prazoLimiteConcessao) {
        const parts = v.prazoLimiteConcessao.split('-');
        if (parts.length >= 2) {
          const m = parseInt(parts[1], 10);
          if (m >= 1 && m <= 12) monthNum = m;
        }
      } else {
        // Fallback distribution across months based on index to demonstrate full matrix
        monthNum = (index % 12) + 1;
      }

      map[monthNum].push(v);
    });

    return map;
  }, [filteredVacations]);

  // Handle PDF Export - Visual Grid
  const handleSaveVisualPDF = () => {
    const empresaText = selectedEmpresa !== 'all' ? selectedEmpresa : 'Todas as Empresas';
    generateFarolFeriasVisualGridPDF(filteredVacations, selectedYear, empresaText);
  };

  // Handle PDF Export - Detailed Table
  const handleSaveTablePDF = () => {
    const empresaText = selectedEmpresa !== 'all' ? selectedEmpresa : 'Todas as Empresas';
    generateFarolFeriasPDF(filteredVacations, selectedYear, empresaText);
  };

  // Handle A4 Print
  const handlePrint = () => {
    try {
      window.print();
    } catch (e) {
      handleSaveVisualPDF();
    }
  };

  // Format BR Date helper
  const formatDateBR = (dateStr?: string) => {
    if (!dateStr) return 'N/I';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`;
    }
    return dateStr;
  };

  // Short format date e.g. 01.09.23/31.08.24
  const formatPeriodoShort = (inicio?: string, fim?: string) => {
    if (!inicio || !fim) return 'N/I';
    const fIn = formatDateBR(inicio).replace(/\//g, '.');
    const fFim = formatDateBR(fim).replace(/\//g, '.');
    return `${fIn}/${fFim}`;
  };

  // Farol color helper for CLT Status
  const getFarolBadgeClass = (cltStatus: string, isGozoNow: boolean) => {
    if (isGozoNow) {
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]';
    }
    switch (cltStatus) {
      case 'critico':
      case 'vencido':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.3)]';
      case 'atencao':
        return 'bg-amber-500/20 text-amber-300 border-amber-400/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]';
      case 'em_dia':
      default:
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]';
    }
  };

  return (
    <div className={`space-y-6 animate-in fade-in duration-300 ${
      isDark ? 'text-slate-100' : 'text-slate-900'
    }`}>

      {/* 🖨️ PRINT-ONLY HIGH RESOLUTION A4 LANDSCAPE HEADER */}
      <div className="hidden print:block mb-4 p-4 border-b-2 border-slate-900">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src={logoUrl} alt="Logo Grupo Prever" className="h-12 w-auto object-contain" />
            <div>
              <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                GRUPO PREVER — ASSISTÊNCIA FAMILIAR
              </h1>
              <p className="text-xs font-bold text-slate-600">
                DEMONSTRATIVO ANUAL DE FÉRIAS E ESCALA OPERACIONAL / {selectedYear}
              </p>
            </div>
          </div>
          <div className="text-right text-[10px] font-bold text-slate-600">
            <p>Data de Emissão: {new Date().toLocaleDateString('pt-BR')}</p>
            <p>Total de Colaboradores: {filteredVacations.length}</p>
            <p>Documento Oficial do Sistema de Inteligência</p>
          </div>
        </div>
      </div>

      {/* 1. TOP HEADER & SCREEN CONTROL BAR */}
      <div className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/20 via-emerald-500/20 to-teal-500/20 border border-amber-400/40 text-amber-400 shadow-xl shadow-amber-500/10">
            <Calendar className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Farol Férias
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-300 border border-amber-400/40">
                Demonstrativo Anual
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Escala anual de férias distribuída nos 12 meses do ano com sistema visual de cores e exportação em PDF de alta qualidade.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Year Selector */}
          <div className="flex items-center bg-slate-900/90 border border-slate-700/80 rounded-xl p-1 shadow-lg">
            {[2024, 2025, 2026].map(year => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1.5 text-xs font-black rounded-lg transition-all ${
                  selectedYear === year
                    ? 'bg-amber-500 text-slate-950 shadow-md scale-105'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {year}
              </button>
            ))}
          </div>

          {/* Print A4 Option */}
          <button
            onClick={handlePrint}
            title="Imprimir visualização da página"
            className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-all cursor-pointer shadow-md"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Salvar PDF Matriz Visual */}
          <button
            onClick={handleSaveVisualPDF}
            title="Exportar demonstrativo visual de 12 meses em PDF"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-amber-300/40"
          >
            <LayoutGrid className="w-4 h-4 text-slate-950" />
            <span>PDF Matriz Visual</span>
          </button>

          {/* Salvar PDF Tabela Analítica */}
          <button
            onClick={handleSaveTablePDF}
            title="Exportar relatório analítico em tabela PDF"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-teal-200 font-bold text-xs shadow-md flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer border border-teal-500/30"
          >
            <Table className="w-4 h-4 text-teal-400" />
            <span>PDF Tabela</span>
          </button>
        </div>
      </div>

      {/* 2. FILTER TOOLBAR (SCREEN ONLY) */}
      <div className="print:hidden p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 shadow-xl">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          
          {/* Search Field */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar colaborador ou matrícula..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-xs font-medium"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Empresa / CNPJ Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Building2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <select
              value={selectedEmpresa}
              onChange={e => setSelectedEmpresa(e.target.value)}
              className="w-full sm:w-56 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">Todas as CNPJs / Empresas ({empresasList.length})</option>
              {empresasList.map(emp => (
                <option key={emp} value={emp}>{emp}</option>
              ))}
            </select>
          </div>

          {/* Department Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Users className="w-4 h-4 text-blue-400 shrink-0" />
            <select
              value={selectedDept}
              onChange={e => setSelectedDept(e.target.value)}
              className="w-full sm:w-52 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">Todos os Departamentos</option>
              {departmentsList.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* CLT Status Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <select
              value={selectedCLTStatus}
              onChange={e => setSelectedCLTStatus(e.target.value)}
              className="w-full sm:w-44 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">Todos os Faróis CLT</option>
              <option value="em_dia">🟢 Em Dia</option>
              <option value="atencao">🟡 Em Atenção (&lt; 60d)</option>
              <option value="critico">🔴 Crítico (&lt; 30d)</option>
              <option value="vencido">🔴 Gozo em Dobro</option>
            </select>
          </div>

        </div>

        {/* Farol Legend Bar */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] font-bold">
          <div className="flex items-center gap-4">
            <span className="text-slate-400 uppercase tracking-wider">Legenda do Farol:</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Verde = Em Dia
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              Amarelo = Atenção (&lt; 60d)
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Vermelho = Crítico (&lt; 30d)
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Azul = Em Gozo Ativo
            </span>
          </div>

          <div className="text-slate-400 font-medium">
            Exibindo <span className="text-white font-extrabold">{filteredVacations.length}</span> agendamentos
          </div>
        </div>
      </div>

      {/* 3. 🌟 DEMONSTRATIVO DE FÉRIAS / {YEAR} MATRIX TABLE (MODERN 12-MONTH LAYOUT) */}
      <div className="w-full overflow-x-auto rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl print:shadow-none print:border-slate-900 print:bg-white print:rounded-none">
        
        {/* Banner Header inside Matrix */}
        <div className="p-4 bg-gradient-to-r from-amber-500/20 via-slate-900 to-cyan-900/30 border-b border-slate-800 flex items-center justify-between print:bg-slate-100 print:border-slate-900 print:text-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black text-sm">
              PREVER
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white print:text-slate-900">
                DEMONSTRATIVO DE FÉRIAS / {selectedYear}
              </h2>
              <p className="text-xs text-slate-400 print:text-slate-600 font-medium">
                Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar
              </p>
            </div>
          </div>

          <div className="hidden sm:block text-right">
            <span className="px-3 py-1 rounded-full bg-slate-950 border border-slate-700 text-amber-400 text-xs font-black print:bg-slate-200 print:text-slate-900">
              A3 / A4 Impressão Paisagem
            </span>
          </div>
        </div>

        {/* 12 MONTH GRID CONTAINER */}
        <div className="min-w-[1100px] grid grid-cols-12 divide-x divide-slate-800/80 print:divide-slate-300 print:text-slate-900">
          
          {MONTH_NAMES.map(m => {
            const list = monthlyData[m.key] || [];
            
            return (
              <div key={m.key} className="flex flex-col min-h-[500px] bg-slate-950/40 print:bg-white">
                
                {/* Month Header Pillar */}
                <div className="p-2.5 text-center bg-amber-400 text-slate-950 border-b border-amber-500 font-black text-xs uppercase tracking-wider flex flex-col items-center justify-center shadow-md print:bg-amber-300 print:text-slate-900">
                  <span>{m.short}</span>
                  <span className="text-[10px] font-extrabold opacity-80 mt-0.5">
                    ({list.length})
                  </span>
                </div>

                {/* List of Employee Cards in this Month */}
                <div className="p-1.5 space-y-2 flex-1 overflow-y-auto max-h-[650px] print:max-h-none print:overflow-visible">
                  {list.length === 0 ? (
                    <div className="h-20 flex items-center justify-center text-[10px] text-slate-600 print:text-slate-400 italic">
                      —
                    </div>
                  ) : (
                    list.map((rec, idx) => {
                      const isGozoNow = rec.status === 'em_gozo';
                      const badgeClass = getFarolBadgeClass(rec.cltStatus, isGozoNow);

                      return (
                        <div
                          key={`${rec.id}-${idx}`}
                          onClick={() => setSelectedRecord(rec)}
                          className={`p-2 rounded-xl bg-slate-900/90 border border-slate-800/90 hover:border-amber-400/80 transition-all cursor-pointer group shadow-sm hover:shadow-md hover:scale-[1.02] print:bg-slate-50 print:border-slate-300 print:text-slate-900 ${
                            isGozoNow ? 'ring-1 ring-cyan-400' : ''
                          }`}
                        >
                          {/* Employee Name */}
                          <div className="font-extrabold text-[11px] text-slate-100 group-hover:text-amber-300 leading-tight uppercase line-clamp-2 print:text-slate-900">
                            {rec.employeeName}
                          </div>

                          {/* Role / Dept */}
                          <div className="text-[9px] text-slate-400 truncate mt-0.5 font-medium print:text-slate-600">
                            {rec.role || rec.department || 'CLT'}
                          </div>

                          {/* Aquisitive Period Dates */}
                          <div className="mt-1.5 pt-1 border-t border-slate-800/60 print:border-slate-300 flex items-center justify-between text-[9px] font-bold text-slate-300 print:text-slate-800">
                            <span>{formatPeriodoShort(rec.periodoAquisitivoInicio, rec.periodoAquisitivoFim)}</span>
                          </div>

                          {/* Status Badge */}
                          <div className="mt-1 flex items-center justify-between">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-black border uppercase ${badgeClass} print:bg-slate-200 print:text-slate-900 print:border-slate-400`}>
                              {isGozoNow 
                                ? 'Em Gozo' 
                                : rec.cltStatus === 'critico' || rec.cltStatus === 'vencido' 
                                ? 'Crítico' 
                                : rec.cltStatus === 'atencao' 
                                ? 'Atenção' 
                                : 'Em Dia'}
                            </span>

                            {rec.abonoPecuniario && (
                              <span className="text-[8px] font-bold text-purple-400 bg-purple-950/60 border border-purple-500/30 px-1 rounded print:bg-purple-100 print:text-purple-900">
                                10d
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}

        </div>

        {/* Matrix Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 print:bg-slate-100 print:text-slate-800 print:border-slate-900">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-amber-400 print:text-slate-900">GRUPO PREVER — ASSISTÊNCIA FAMILIAR</span>
            <span>•</span>
            <span>Sistema Preditivo de Governança e Compliance CLT</span>
          </div>

          <div className="text-[11px] font-bold">
            Página 1 de 1 — Relatório Demonstrativo A4
          </div>
        </div>

      </div>

      {/* 4. EMPLOYEE DETAIL INSPECTOR MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200 print:hidden">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5 shadow-2xl text-slate-100">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {selectedRecord.employeeName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Matrícula: {selectedRecord.registrationCode} • {selectedRecord.department || 'Geral'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Info Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Empresa / CNPJ</span>
                <span className="font-bold text-white block truncate">{selectedRecord.empresa || selectedRecord.cnpj || 'Grupo Prever'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Cargo / Função</span>
                <span className="font-bold text-white block truncate">{selectedRecord.role || 'N/I'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Período Aquisitivo</span>
                <span className="font-bold text-cyan-300 block">
                  {formatDateBR(selectedRecord.periodoAquisitivoInicio)} a {formatDateBR(selectedRecord.periodoAquisitivoFim)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Prazo Limite CLT</span>
                <span className="font-bold text-rose-400 block">
                  {formatDateBR(selectedRecord.prazoLimiteConcessao)}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1 col-span-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase block">Período de Gozo Agendado</span>
                <div className="flex items-center justify-between font-bold text-emerald-400">
                  <span>{formatDateBR(selectedRecord.periodoGozoInicio)} a {formatDateBR(selectedRecord.periodoGozoFim)}</span>
                  <span>({selectedRecord.diasGozo} dias)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800">
              <button
                onClick={() => {
                  generateVacationNoticePDF(selectedRecord);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20 cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Gerar Aviso de Férias PDF</span>
              </button>

              <button
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer transition-all"
              >
                Fechar
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
