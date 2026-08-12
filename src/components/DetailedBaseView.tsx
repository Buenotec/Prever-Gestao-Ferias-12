import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, Search, Download, FileSpreadsheet, Printer, 
  Filter, CheckCircle2, AlertTriangle, Clock, Users, FileText,
  Sparkles, Layers, ArrowUpDown, ChevronDown, ChevronUp, ArrowLeft
} from 'lucide-react';
import { VacationRecord, Employee } from '../types';

interface DetailedBaseViewProps {
  vacations: VacationRecord[];
  employees: Employee[];
  theme?: 'light' | 'dark';
  initialSearchQuery?: string;
  onReturnPrevious?: () => void;
  selectedRowIds?: Set<string>;
  onToggleRowSelect?: (id: string) => void;
  onSelectAllRows?: (ids: string[]) => void;
  onClearRowSelect?: () => void;
  onExplodeToDashboard?: () => void;
  clearTrigger?: number;
}

type SortKey = 'code' | 'name' | 'admission' | 'vencto' | 'vencidas' | 'proporcionais' | 'aquisInicio' | 'aquisFim' | 'gozoInicio' | 'dias' | 'abono' | 'decimo' | 'diasDireito' | 'diasGozados' | 'diasRestantes' | 'deadline' | 'afastamento';

export const DetailedBaseView: React.FC<DetailedBaseViewProps> = ({ 
  vacations, 
  employees, 
  theme = 'light',
  initialSearchQuery = '',
  onReturnPrevious,
  selectedRowIds = new Set(),
  onToggleRowSelect,
  onSelectAllRows,
  onClearRowSelect,
  onExplodeToDashboard,
  clearTrigger
}) => {
  const [selectedCnpj, setSelectedCnpj] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);
  const [statusFilter, setStatusFilter] = useState<'all' | 'vencidas' | 'abono' | 'afastamento'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    if (clearTrigger !== undefined && clearTrigger > 0) {
      setSelectedCnpj('all');
      setSearchQuery('');
      setStatusFilter('all');
    }
  }, [clearTrigger]);

  useEffect(() => {
    if (initialSearchQuery) {
      setSearchQuery(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  const isDark = theme === 'dark';

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
  };

  // Group companies by CNPJ & Empresa Name
  const companyList = useMemo(() => {
    const map = new Map<string, { cnpj: string; name: string; count: number }>();
    vacations.forEach(v => {
      const cnpj = v.cnpj || '51.849.201/0001-80';
      const name = v.empresa || 'Empresa';
      if (!map.has(cnpj)) {
        map.set(cnpj, { cnpj, name, count: 0 });
      }
      map.get(cnpj)!.count += 1;
    });
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [vacations]);

  // Filter dataset
  const filteredData = useMemo(() => {
    return vacations.filter(v => {
      // Company filter
      if (selectedCnpj !== 'all') {
        const vCnpj = v.cnpj || '51.849.201/0001-80';
        if (vCnpj !== selectedCnpj) return false;
      }

      // Quick filter
      if (statusFilter === 'vencidas' && (v.feriasVencidas || 0) <= 0 && v.cltStatus !== 'vencido') return false;
      if (statusFilter === 'abono' && !v.abonoPecuniario && (v.diasAbonoReport || 0) <= 0) return false;
      if (statusFilter === 'afastamento' && !v.diasAfastamento && !v.diasFaltas) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const nameMatch = v.employeeName.toLowerCase().includes(q);
        const codeMatch = (v.registrationCode || '').toLowerCase().includes(q);
        const deptMatch = (v.department || '').toLowerCase().includes(q);
        const cnpjMatch = (v.cnpj || '').toLowerCase().includes(q);
        const empresaMatch = (v.empresa || '').toLowerCase().includes(q);
        return nameMatch || codeMatch || deptMatch || cnpjMatch || empresaMatch;
      }

      return true;
    }).sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      switch (sortBy) {
        case 'code':
          valA = parseInt(a.registrationCode || '0', 10);
          valB = parseInt(b.registrationCode || '0', 10);
          break;
        case 'name':
          valA = a.employeeName || '';
          valB = b.employeeName || '';
          break;
        case 'admission':
          valA = a.dataAdmissao || a.periodoAquisitivoInicio || '';
          valB = b.dataAdmissao || b.periodoAquisitivoInicio || '';
          break;
        case 'vencto':
          valA = a.venctoFerias || a.periodoAquisitivoFim || '';
          valB = b.venctoFerias || b.periodoAquisitivoFim || '';
          break;
        case 'vencidas':
          valA = a.feriasVencidas !== undefined ? a.feriasVencidas : (a.cltStatus === 'vencido' ? 1 : 0);
          valB = b.feriasVencidas !== undefined ? b.feriasVencidas : (b.cltStatus === 'vencido' ? 1 : 0);
          break;
        case 'proporcionais':
          valA = a.feriasProporcionais || '';
          valB = b.feriasProporcionais || '';
          break;
        case 'aquisInicio':
          valA = a.periodoAquisitivoInicio || '';
          valB = b.periodoAquisitivoInicio || '';
          break;
        case 'aquisFim':
          valA = a.periodoAquisitivoFim || '';
          valB = b.periodoAquisitivoFim || '';
          break;
        case 'gozoInicio':
          valA = a.inicioGozoFeriasReport || a.periodoGozoInicio || '';
          valB = b.inicioGozoFeriasReport || b.periodoGozoInicio || '';
          break;
        case 'dias':
          valA = a.diasGozoReport !== undefined ? a.diasGozoReport : (a.diasGozo || 0);
          valB = b.diasGozoReport !== undefined ? b.diasGozoReport : (b.diasGozo || 0);
          break;
        case 'abono':
          valA = a.diasAbonoReport !== undefined ? a.diasAbonoReport : (a.abonoPecuniario ? 10 : 0);
          valB = b.diasAbonoReport !== undefined ? b.diasAbonoReport : (b.abonoPecuniario ? 10 : 0);
          break;
        case 'decimo':
          valA = a.decimoTerceiro || '';
          valB = b.decimoTerceiro || '';
          break;
        case 'diasDireito':
          valA = a.diasDireito !== undefined ? a.diasDireito : 30;
          valB = b.diasDireito !== undefined ? b.diasDireito : 30;
          break;
        case 'diasGozados':
          valA = a.diasGozadosReport || 0;
          valB = b.diasGozadosReport || 0;
          break;
        case 'diasRestantes':
          valA = a.diasRestantes || 0;
          valB = b.diasRestantes || 0;
          break;
        case 'deadline':
          valA = a.limiteParaGozoReport || a.prazoLimiteConcessao || '';
          valB = b.limiteParaGozoReport || b.prazoLimiteConcessao || '';
          break;
        case 'afastamento':
          valA = (Number(a.diasAfastamento) || 0) + (Number(a.diasFaltas) || 0);
          valB = (Number(b.diasAfastamento) || 0) + (Number(b.diasFaltas) || 0);
          break;
        default:
          valA = a.employeeName;
          valB = b.employeeName;
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return sortOrder === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [vacations, selectedCnpj, searchQuery, statusFilter, sortBy, sortOrder]);

  // Filtered IDs list and check if all filtered rows are selected
  const filteredIds = useMemo(() => filteredData.map(d => d.id), [filteredData]);
  const isAllFilteredSelected = useMemo(() => {
    if (filteredIds.length === 0) return false;
    return filteredIds.every(id => selectedRowIds.has(id));
  }, [filteredIds, selectedRowIds]);

  const handleToggleAllFiltered = () => {
    if (onSelectAllRows) {
      onSelectAllRows(filteredIds);
    }
  };

  // Selected company metadata display
  const currentCompanyMeta = useMemo(() => {
    if (selectedCnpj === 'all') {
      return {
        empresa: 'TODAS AS EMPRESAS DO GRUPO (BASE CONSOLIDADA COMPLETA)',
        cnpj: 'Consolidado Global (~150 Colaboradores)',
        dataBase: '04/08/2026',
        emissao: new Date().toLocaleDateString('pt-BR'),
        horas: new Date().toLocaleTimeString('pt-BR'),
        total: filteredData.length
      };
    }
    const comp = companyList.find(c => c.cnpj === selectedCnpj);
    const sampleRecord = vacations.find(v => (v.cnpj || '') === selectedCnpj);
    return {
      empresa: comp ? comp.name.toUpperCase() : 'PROGRAMAÇÃO DE FÉRIAS',
      cnpj: selectedCnpj,
      dataBase: sampleRecord?.dataBaseReport || '04/08/2026',
      emissao: new Date().toLocaleDateString('pt-BR'),
      horas: new Date().toLocaleTimeString('pt-BR'),
      total: filteredData.length
    };
  }, [selectedCnpj, companyList, filteredData, vacations]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Código',
      'Empregado',
      'Data Admissão',
      'Vencto. Férias',
      'Fer. Venc.',
      'Fer. Pro.',
      'Início Aquisitivo',
      'Fim Aquisitivo',
      'Início Gozo Férias',
      'Dias Gozo',
      'Abono',
      '13º',
      'Dias Dir.',
      'Dias Goz.',
      'Dias Rest.',
      'Limite p/ Gozo',
      'Dias Afast.',
      'Dias Faltas',
      'CNPJ',
      'Empresa'
    ];

    const rows = filteredData.map(v => [
      `"${v.registrationCode || ''}"`,
      `"${v.employeeName || ''}"`,
      `"${v.dataAdmissao || v.periodoAquisitivoInicio || ''}"`,
      `"${v.venctoFerias || v.periodoAquisitivoFim || ''}"`,
      v.feriasVencidas !== undefined ? v.feriasVencidas : (v.cltStatus === 'vencido' ? 1 : 0),
      `"${v.feriasProporcionais || '00/12'}"`,
      `"${v.periodoAquisitivoInicio || ''}"`,
      `"${v.periodoAquisitivoFim || ''}"`,
      `"${v.inicioGozoFeriasReport || (v.periodoGozoInicio ? formatDateBr(v.periodoGozoInicio) : '..../..../......')}"`,
      v.diasGozoReport !== undefined ? v.diasGozoReport : (v.diasGozo || '..'),
      v.diasAbonoReport !== undefined ? v.diasAbonoReport : (v.abonoPecuniario ? 10 : '..'),
      `"${v.decimoTerceiro || '....'}"`,
      v.diasDireito !== undefined ? v.diasDireito : 30,
      v.diasGozadosReport !== undefined ? v.diasGozadosReport : 0,
      v.diasRestantes !== undefined ? v.diasRestantes : 30,
      `"${v.limiteParaGozoReport || formatDateBr(v.prazoLimiteConcessao) || ''}"`,
      `"${v.diasAfastamento || '....'}"`,
      `"${v.diasFaltas || '....'}"`,
      `"${v.cnpj || ''}"`,
      `"${v.empresa || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `PROGRAMACAO_FERIAS_BASE_DETALHADA_${selectedCnpj.replace(/[^0-9]/g, '') || 'GLOBAL'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper date format
  function formatDateBr(dateStr?: string) {
    if (!dateStr || dateStr === '..../..../......') return '..../..../......';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Top Banner Control Header */}
      <div className={`p-6 rounded-2xl border ${
        isDark ? 'bg-slate-900/90 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-sm'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-700/30">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-500 border border-blue-500/20">
                Mapeamento Mestre 100% Real
              </span>
              <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                Módulo Sigma Assessoria
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" />
              Base Detalhada — Relatório Completo de Programação de Férias
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Exibição idêntica ao espelho oficial do sistema com todas as 17 colunas, mapeamento de todos os ~150 colaboradores reais.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedRowIds.size > 0 && onExplodeToDashboard && (
              <button
                onClick={onExplodeToDashboard}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-extrabold transition-all shadow-lg flex items-center gap-2 animate-pulse"
                title="Explodir dados flegados para o Dashboard Principal"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Explodir para Dashboard ({selectedRowIds.size})</span>
              </button>
            )}
            {onReturnPrevious && (
              <button
                onClick={onReturnPrevious}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                title="Retornar à tela anterior / Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Retornar ao Anterior</span>
              </button>
            )}
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar Excel (CSV)</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-all border border-slate-700 flex items-center gap-2"
            >
              <Printer className="w-4 h-4 text-slate-300" />
              <span>Imprimir / Salvar PDF</span>
            </button>
          </div>
        </div>

        {/* Company Header Mirror */}
        <div className={`mt-6 p-4 rounded-xl border font-mono text-xs ${
          isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <p className="text-[10px] uppercase font-sans text-slate-400 font-bold">Razão Social / Empresa</p>
              <p className="font-bold text-blue-400 truncate mt-0.5">{currentCompanyMeta.empresa}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-sans text-slate-400 font-bold">CNPJ Oficial</p>
              <p className="font-semibold mt-0.5">{currentCompanyMeta.cnpj}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-sans text-slate-400 font-bold">Relatório / Data Base</p>
              <p className="font-semibold text-emerald-400 mt-0.5">PROGRAMAÇÃO DE FÉRIAS (Base: {currentCompanyMeta.dataBase})</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-sans text-slate-400 font-bold">Emissão / Total Registro</p>
              <p className="font-semibold text-amber-400 mt-0.5">{currentCompanyMeta.emissao} às {currentCompanyMeta.horas} | {currentCompanyMeta.total} Colaboradores</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className={`p-4 rounded-2xl border ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Company Dropdown Filter */}
          <div className="md:col-span-5 relative">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-blue-500" />
              Filtrar por Empresa (CNPJ)
            </label>
            <select
              value={selectedCnpj}
              onChange={(e) => setSelectedCnpj(e.target.value)}
              className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' 
                  : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
              }`}
            >
              <option value="all">Todas as Empresas (Consolidado Global - Todos os ~150 Registros)</option>
              {companyList.map(c => (
                <option key={c.cnpj} value={c.cnpj}>
                  {c.name} — {c.cnpj} ({c.count} colaboradores)
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div className="md:col-span-4">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
              <Search className="w-3.5 h-3.5 text-blue-500" />
              Buscar por Colaborador ou Código
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex: ADIRSON, 143, ALEXSANDRO..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border transition-all ${
                  isDark 
                    ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' 
                    : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
                }`}
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
          </div>

          {/* Quick Filter Buttons */}
          <div className="md:col-span-3">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">
              Filtro Rápido
            </label>
            <div className="flex items-center gap-1 bg-slate-950/40 p-1 rounded-xl border border-slate-800/80">
              <button
                onClick={() => setStatusFilter('all')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold transition-all ${
                  statusFilter === 'all' 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setStatusFilter('vencidas')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold transition-all ${
                  statusFilter === 'vencidas' 
                    ? 'bg-rose-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Fér. Venc.
              </button>
              <button
                onClick={() => setStatusFilter('abono')}
                className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold transition-all ${
                  statusFilter === 'abono' 
                    ? 'bg-emerald-600 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Abono
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Full-Width Table */}
      <div className={`rounded-2xl border overflow-hidden ${
        isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="overflow-x-auto max-w-full">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className={`border-b font-mono uppercase text-[10px] tracking-wider whitespace-nowrap ${
                isDark ? 'bg-slate-950 text-slate-300 border-slate-800' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}>
                {/* Flegar / Select Column Header */}
                <th 
                  className="py-3 px-3 text-center border-r border-slate-800/50 w-10 select-none"
                  title="Flegar / Desmarcar todas as linhas visíveis"
                >
                  <input
                    type="checkbox"
                    checked={isAllFilteredSelected}
                    onChange={handleToggleAllFiltered}
                    className="w-4 h-4 rounded cursor-pointer accent-blue-600"
                  />
                </th>

                {/* Cód */}
                <th 
                  onClick={() => handleSort('code')}
                  className="py-3 px-3 font-bold border-r border-slate-800/50 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Código"
                >
                  <div className="flex items-center gap-1">
                    <span>Cód.</span>
                    {sortBy === 'code' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Empregado */}
                <th 
                  onClick={() => handleSort('name')}
                  className="py-3 px-3 font-bold border-r border-slate-800/50 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Empregado"
                >
                  <div className="flex items-center gap-1">
                    <span>Empregado</span>
                    {sortBy === 'name' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Data Admissão */}
                <th 
                  onClick={() => handleSort('admission')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Data Admissão"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Data Admissão</span>
                    {sortBy === 'admission' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Vencto. Férias */}
                <th 
                  onClick={() => handleSort('vencto')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Vencto. Férias"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Vencto. Férias</span>
                    {sortBy === 'vencto' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Fer. Venc. */}
                <th 
                  onClick={() => handleSort('vencidas')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center text-amber-400 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Férias Vencidas"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Fer. Venc.</span>
                    {sortBy === 'vencidas' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-amber-400" /> : <ChevronDown className="w-3 h-3 text-amber-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Fer. Pro. */}
                <th 
                  onClick={() => handleSort('proporcionais')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center text-blue-400 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Férias Proporcionais"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Fer. Pro.</span>
                    {sortBy === 'proporcionais' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Início Aquis. */}
                <th 
                  onClick={() => handleSort('aquisInicio')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Início Período Aquisitivo"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Início Aquis.</span>
                    {sortBy === 'aquisInicio' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Fim Aquis. */}
                <th 
                  onClick={() => handleSort('aquisFim')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Fim Período Aquisitivo"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Fim Aquis.</span>
                    {sortBy === 'aquisFim' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Início Gozo */}
                <th 
                  onClick={() => handleSort('gozoInicio')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center text-emerald-400 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Início do Gozo"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Início Gozo</span>
                    {sortBy === 'gozoInicio' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-emerald-400" /> : <ChevronDown className="w-3 h-3 text-emerald-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Dias */}
                <th 
                  onClick={() => handleSort('dias')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Dias de Gozo"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Dias</span>
                    {sortBy === 'dias' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Abono */}
                <th 
                  onClick={() => handleSort('abono')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Abono Pecuniário"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Abono</span>
                    {sortBy === 'abono' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* 13º */}
                <th 
                  onClick={() => handleSort('decimo')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por 13º Salário"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>13º</span>
                    {sortBy === 'decimo' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Dias Dir. */}
                <th 
                  onClick={() => handleSort('diasDireito')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Dias de Direito"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Dias Dir.</span>
                    {sortBy === 'diasDireito' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Dias Goz. */}
                <th 
                  onClick={() => handleSort('diasGozados')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Dias Gozados"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Dias Goz.</span>
                    {sortBy === 'diasGozados' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Dias Rest. */}
                <th 
                  onClick={() => handleSort('diasRestantes')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center text-emerald-400 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Dias Restantes"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Dias Rest.</span>
                    {sortBy === 'diasRestantes' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-emerald-400" /> : <ChevronDown className="w-3 h-3 text-emerald-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Limite p/ Gozo */}
                <th 
                  onClick={() => handleSort('deadline')}
                  className="py-3 px-2 font-bold border-r border-slate-800/50 text-center text-rose-400 cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Limite de Concessão CLT"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Limite p/ Gozo</span>
                    {sortBy === 'deadline' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-rose-400" /> : <ChevronDown className="w-3 h-3 text-rose-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>

                {/* Afast./Faltas */}
                <th 
                  onClick={() => handleSort('afastamento')}
                  className="py-3 px-2 font-bold text-center cursor-pointer select-none hover:bg-slate-800/30 transition-colors"
                  title="Clique para ordenar por Afastamentos / Faltas"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Afast./Faltas</span>
                    {sortBy === 'afastamento' ? (sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-blue-400" /> : <ChevronDown className="w-3 h-3 text-blue-400" />) : <ArrowUpDown className="w-3 h-3 opacity-40 hover:opacity-100" />}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40 font-sans">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={18} className="py-12 text-center text-slate-400 font-medium">
                    Nenhum colaborador localizado com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredData.map((row, idx) => {
                  const isSelected = selectedRowIds.has(row.id);
                  const feriasVencidasCount = row.feriasVencidas !== undefined ? row.feriasVencidas : (row.cltStatus === 'vencido' ? 1 : 0);
                  const isVencida = feriasVencidasCount > 0 || row.cltStatus === 'vencido';
                  const isAbono = row.abonoPecuniario || (row.diasAbonoReport && row.diasAbonoReport > 0);
                  const hasAfastamento = Boolean(row.diasAfastamento && row.diasAfastamento !== '....' && row.diasAfastamento !== 0);
                  const hasFaltas = Boolean(row.diasFaltas && row.diasFaltas !== '....' && row.diasFaltas !== 0);

                  return (
                    <tr 
                      key={`${row.id}-${idx}`}
                      className={`transition-colors whitespace-nowrap font-mono text-[11px] ${
                        isSelected
                          ? isDark ? 'bg-blue-950/80 border-l-4 border-l-blue-400 text-blue-100' : 'bg-blue-50 border-l-4 border-l-blue-600 font-medium'
                          : isVencida 
                            ? isDark ? 'bg-rose-950/20 hover:bg-rose-950/40' : 'bg-rose-50 hover:bg-rose-100'
                            : idx % 2 === 0 
                              ? isDark ? 'bg-slate-900/60 hover:bg-slate-800/60' : 'bg-white hover:bg-slate-50'
                              : isDark ? 'bg-slate-950/40 hover:bg-slate-800/60' : 'bg-slate-50/70 hover:bg-slate-100'
                      }`}
                    >
                      {/* Checkbox / Flegar */}
                      <td className="py-2.5 px-3 text-center border-r border-slate-800/30">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleRowSelect && onToggleRowSelect(row.id)}
                          className="w-4 h-4 rounded cursor-pointer accent-blue-600"
                        />
                      </td>
                      {/* Código */}
                      <td className="py-2.5 px-3 font-bold text-slate-300 border-r border-slate-800/30">
                        {row.registrationCode || '—'}
                      </td>

                      {/* Empregado */}
                      <td className="py-2.5 px-3 font-semibold font-sans border-r border-slate-800/30">
                        <div className="flex flex-col">
                          <span className={`${isDark ? 'text-slate-100' : 'text-slate-900'} font-bold`}>
                            {row.employeeName}
                          </span>
                          {selectedCnpj === 'all' && (
                            <span className="text-[9px] text-slate-400 font-mono mt-0.5">
                              {row.empresa || row.cnpj}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Data Admissão */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-300">
                        {formatDateBr(row.dataAdmissao || row.periodoAquisitivoInicio)}
                      </td>

                      {/* Vencto. Férias */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-300">
                        {formatDateBr(row.venctoFerias || row.periodoAquisitivoFim)}
                      </td>

                      {/* Fer. Venc. */}
                      <td className="py-2.5 px-2 text-center font-bold border-r border-slate-800/30">
                        {feriasVencidasCount > 0 ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-extrabold">
                            {feriasVencidasCount}
                          </span>
                        ) : (
                          <span className="text-slate-500">0</span>
                        )}
                      </td>

                      {/* Fer. Pro. */}
                      <td className="py-2.5 px-2 text-center font-semibold text-blue-400 border-r border-slate-800/30">
                        {row.feriasProporcionais || '00/12'}
                      </td>

                      {/* Início Aquisitivo */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-300">
                        {formatDateBr(row.periodoAquisitivoInicio)}
                      </td>

                      {/* Fim Aquisitivo */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-300">
                        {formatDateBr(row.periodoAquisitivoFim)}
                      </td>

                      {/* Início Gozo Férias */}
                      <td className="py-2.5 px-2 text-center font-bold border-r border-slate-800/30">
                        {row.inicioGozoFeriasReport && row.inicioGozoFeriasReport !== '..../..../......' ? (
                          <span className="text-emerald-400 underline decoration-emerald-500/40">
                            {formatDateBr(row.inicioGozoFeriasReport)}
                          </span>
                        ) : row.periodoGozoInicio ? (
                          <span className="text-emerald-400">
                            {formatDateBr(row.periodoGozoInicio)}
                          </span>
                        ) : (
                          <span className="text-slate-600">..../..../......</span>
                        )}
                      </td>

                      {/* Dias Gozo */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-300">
                        {row.diasGozoReport !== undefined ? row.diasGozoReport : (row.diasGozo || '....')}
                      </td>

                      {/* Abono */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30">
                        {isAbono ? (
                          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                            {row.diasAbonoReport || 10}d
                          </span>
                        ) : (
                          <span className="text-slate-600">....</span>
                        )}
                      </td>

                      {/* 13º */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-400">
                        {row.decimoTerceiro || '....'}
                      </td>

                      {/* Dias Dir. */}
                      <td className="py-2.5 px-2 text-center font-bold text-slate-200 border-r border-slate-800/30">
                        {row.diasDireito !== undefined ? row.diasDireito : 30}
                      </td>

                      {/* Dias Goz. */}
                      <td className="py-2.5 px-2 text-center border-r border-slate-800/30 text-slate-400">
                        {row.diasGozadosReport !== undefined ? row.diasGozadosReport : 0}
                      </td>

                      {/* Dias Rest. */}
                      <td className="py-2.5 px-2 text-center font-extrabold text-emerald-400 border-r border-slate-800/30">
                        {row.diasRestantes !== undefined ? row.diasRestantes : 30}
                      </td>

                      {/* Limite p/ Gozo */}
                      <td className="py-2.5 px-2 text-center font-bold border-r border-slate-800/30">
                        <span className={`${
                          isVencida 
                            ? 'text-rose-400 font-extrabold underline' 
                            : 'text-amber-300 font-semibold'
                        }`}>
                          {formatDateBr(row.limiteParaGozoReport || row.prazoLimiteConcessao)}
                        </span>
                      </td>

                      {/* Dias Afast. / Faltas */}
                      <td className="py-2.5 px-2 text-center">
                        {hasAfastamento ? (
                          <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                            Afast: {row.diasAfastamento}
                          </span>
                        ) : hasFaltas ? (
                          <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30">
                            Faltas: {row.diasFaltas}
                          </span>
                        ) : (
                          <span className="text-slate-600">....</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className={`p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs ${
          isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
        }`}>
          <div>
            Total de empregados no relatório selecionado: <strong className="text-blue-400">{filteredData.length}</strong>
            {selectedRowIds.size > 0 && (
              <span className="ml-2 font-sans font-bold text-blue-400">
                ({selectedRowIds.size} flegados)
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>Sistema Licenciado para: <strong className="text-slate-300">SIGMA ASSESSORIA E TREINAMENTO EMPRESARIAL LTDA EPP</strong></span>
          </div>
        </div>
      </div>

      {/* Floating Action Bar when rows are flagged */}
      {selectedRowIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white border border-blue-500/50 px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-5 backdrop-blur-md animate-in fade-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
            </span>
            <span className="text-xs font-bold text-slate-100">
              <strong className="text-blue-400 text-sm font-extrabold">{selectedRowIds.size}</strong> linha(s) flegada(s)
            </span>
          </div>

          <div className="h-5 w-px bg-slate-700/80" />

          {onExplodeToDashboard && (
            <button
              onClick={onExplodeToDashboard}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all shadow-md active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Explodir para Dashboard Principal</span>
            </button>
          )}

          {onClearRowSelect && (
            <button
              onClick={onClearRowSelect}
              className="text-slate-400 hover:text-rose-400 text-xs font-semibold px-2 py-1 transition-colors"
            >
              Desmarcar Tudo
            </button>
          )}
        </div>
      )}
    </div>
  );
};
