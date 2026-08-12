import React, { useState, useMemo } from 'react';
import { 
  FileText, Send, Edit, Trash2, ShieldAlert, AlertTriangle, 
  CheckCircle, Clock, Calendar, Sparkles, ArrowUpDown, ChevronUp, 
  ChevronDown, ChevronRight, Layers, Building2, User, Award, 
  AlertCircle, ArrowRight, ExternalLink
} from 'lucide-react';
import { VacationRecord } from '../types';
import { generateVacationNoticePDF } from '../utils/pdfGenerator';

interface VacationsTableProps {
  vacations: VacationRecord[];
  onEdit: (vacation: VacationRecord) => void;
  onDelete: (id: string) => void;
  onNotifyEmployee: (vacation: VacationRecord) => void;
  onOpenNewVacation: () => void;
  onNavigateToDetailedBase?: (query: string) => void;
  theme?: 'light' | 'dark';
}

export const VacationsTable: React.FC<VacationsTableProps> = ({
  vacations,
  onEdit,
  onDelete,
  onNotifyEmployee,
  onOpenNewVacation,
  onNavigateToDetailedBase,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';

  const [sortColumn, setSortColumn] = useState<string>('employeeName');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedIds.size === vacations.length) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(vacations.map(v => v.id)));
    }
  };

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  const sortedVacations = useMemo(() => {
    return [...vacations].sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      switch (sortColumn) {
        case 'employeeName':
          valA = a.employeeName || '';
          valB = b.employeeName || '';
          break;
        case 'department':
          valA = a.department || '';
          valB = b.department || '';
          break;
        case 'periodoGozo':
          valA = a.periodoGozoInicio || '';
          valB = b.periodoGozoInicio || '';
          break;
        case 'diasGozo':
          valA = a.diasGozo || 0;
          valB = b.diasGozo || 0;
          break;
        case 'cltStatus':
          valA = a.cltStatus || '';
          valB = b.cltStatus || '';
          break;
        case 'status':
          valA = a.status || '';
          valB = b.status || '';
          break;
        default:
          valA = a.employeeName || '';
          valB = b.employeeName || '';
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return sortDirection === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [vacations, sortColumn, sortDirection]);

  function renderSortIcon(columnKey: string) {
    if (sortColumn !== columnKey) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 opacity-60 hover:opacity-100 transition-opacity" />;
    }
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-blue-500 font-bold" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-blue-500 font-bold" />
    );
  }

  function formatDate(dStr?: string) {
    if (!dStr) return '-';
    const parts = dStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dStr;
  }

  function getCLTBadge(vacation: VacationRecord) {
    const { cltStatus, daysToDeadline } = vacation;
    
    if (cltStatus === 'vencido') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 rounded-full text-xs font-bold border border-rose-200 dark:border-rose-800">
          <ShieldAlert className="w-3.5 h-3.5 mr-1" />
          Vencido ({Math.abs(daysToDeadline)}d atraso)
        </span>
      );
    }
    
    if (cltStatus === 'critico') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-400 rounded-full text-xs font-bold border border-rose-200 dark:border-rose-800">
          <AlertTriangle className="w-3.5 h-3.5 mr-1" />
          Alerta Crítico ({daysToDeadline}d)
        </span>
      );
    }

    if (cltStatus === 'atencao') {
      return (
        <span className="inline-flex items-center px-2.5 py-1 bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 rounded-full text-xs font-bold border border-amber-200 dark:border-amber-800">
          <Clock className="w-3.5 h-3.5 mr-1" />
          Atenção ({daysToDeadline}d)
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2.5 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 rounded-full text-xs font-bold border border-emerald-200 dark:border-emerald-800">
        <CheckCircle className="w-3.5 h-3.5 mr-1" />
        Em dia ({daysToDeadline}d)
      </span>
    );
  }

  function getStatusBadge(status: VacationRecord['status']) {
    switch (status) {
      case 'em_gozo':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 rounded-full text-xs font-bold">
            Em Curso
          </span>
        );
      case 'agendada':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-400 rounded-full text-xs font-bold">
            Agendado
          </span>
        );
      case 'concluida':
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 rounded-full text-xs font-bold">
            Finalizado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 rounded-full text-xs font-bold">
            Pendente
          </span>
        );
    }
  }

  if (vacations.length === 0) {
    return (
      <div className={`rounded-2xl border p-12 text-center my-6 ${
        isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-xs'
      }`}>
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
          isDark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-400'
        }`}>
          <Calendar className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold mb-1">Nenhum registro de férias localizado</h3>
        <p className={`text-xs max-w-md mx-auto mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Tente ajustar os filtros de pesquisa ou utilize a extração automática via IA para importar avisos e recibos em PDF.
        </p>
        <button
          onClick={onOpenNewVacation}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center space-x-2 shadow-md shadow-blue-600/20"
        >
          <span>Cadastrar Novo Registro</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl border overflow-hidden my-6 transition-colors ${
      isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-xs'
    }`}>
      {/* Control Bar for Exploding / Contracting rows */}
      <div className={`px-6 py-3 border-b flex items-center justify-between ${
        isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50/80 border-slate-200'
      }`}>
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleExpandAll}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold rounded-lg border transition-all ${
              expandedIds.size > 0 
                ? 'bg-blue-600 text-white border-blue-500 shadow-xs' 
                : isDark 
                  ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700' 
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
            title="Explodir/Expandir detalhado de todas as linhas"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{expandedIds.size === vacations.length ? 'Recolher Todos' : 'Explodir Detalhados Todos'}</span>
          </button>
          <span className="text-xs text-slate-400 font-medium">
            ({expandedIds.size} de {vacations.length} linhas explodidas)
          </span>
        </div>
        <div className="text-xs text-slate-400 font-mono hidden sm:block">
          Clique no ícone ou na linha para explodir resumo consolidado
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className={`text-[11px] uppercase tracking-wider font-bold border-b ${
            isDark ? 'bg-slate-950/80 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-500 border-slate-100'
          }`}>
            <tr>
              <th className="px-4 py-3.5 text-center w-12">
                <input 
                  type="checkbox" 
                  checked={expandedIds.size === vacations.length && vacations.length > 0} 
                  onChange={toggleExpandAll}
                  className="rounded border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  title="Flegar / Explodir Todos"
                />
              </th>
              <th 
                onClick={() => handleSort('employeeName')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Colaborador"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Colaborador</span>
                  {renderSortIcon('employeeName')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('department')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Departamento"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Departamento</span>
                  {renderSortIcon('department')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('periodoGozo')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Período de Gozo"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Período de Gozo</span>
                  {renderSortIcon('periodoGozo')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('diasGozo')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Saldo / Dias"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Saldo / Dias</span>
                  {renderSortIcon('diasGozo')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('cltStatus')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Status CLT"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Status CLT</span>
                  {renderSortIcon('cltStatus')}
                </div>
              </th>
              <th 
                onClick={() => handleSort('status')}
                className="px-6 py-3.5 cursor-pointer hover:bg-slate-800/20 select-none transition-colors"
                title="Clique para ordenar por Fruição"
              >
                <div className="flex items-center space-x-1.5">
                  <span>Fruição</span>
                  {renderSortIcon('status')}
                </div>
              </th>
              <th className="px-6 py-3.5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className={`text-sm divide-y ${
            isDark ? 'divide-slate-800/80 text-slate-200' : 'divide-slate-100 text-slate-700'
          }`}>
            {sortedVacations.map((vac) => {
              const isExpanded = expandedIds.has(vac.id);

              return (
                <React.Fragment key={vac.id}>
                  <tr 
                    className={`transition-colors cursor-pointer ${
                      isExpanded
                        ? isDark ? 'bg-blue-950/40 border-l-4 border-l-blue-500' : 'bg-blue-50/80 border-l-4 border-l-blue-500'
                        : isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Checkbox / Flegar Column */}
                    <td 
                      className="px-4 py-4 text-center"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(vac.id);
                      }}
                    >
                      <button 
                        type="button" 
                        className="p-1 rounded hover:bg-slate-700/30 transition-colors"
                        title="Flegar para explodir resumo detalhado"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-blue-500 font-bold" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-400" />
                        )}
                      </button>
                    </td>

                    {/* Colaborador */}
                    <td 
                      className="px-6 py-4"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      <div className={`font-semibold flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        <span>{vac.employeeName}</span>
                        {isExpanded && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600 text-white shadow-xs">
                            Explodido
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>Código: #{vac.registrationCode}</span>
                        {vac.cpf && vac.cpf !== '000.000.000-00' && vac.cpf !== 'N/A' && vac.cpf.trim() !== '' && (
                          <>
                            <span>•</span>
                            <span>CPF: {vac.cpf}</span>
                          </>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        CNPJ: {vac.cnpj || '51.849.201/0001-80'}
                      </div>
                      {vac.sourceFileName && (
                        <div className="text-[10px] text-indigo-400 font-medium mt-1 flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-indigo-400" />
                          <span className="truncate max-w-[180px]">{vac.sourceFileName}</span>
                        </div>
                      )}
                    </td>

                    {/* Departamento */}
                    <td 
                      className="px-6 py-4"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      <div className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{vac.department || <span className="text-slate-400 font-normal text-xs">—</span>}</div>
                      <div className="text-xs text-slate-400">{vac.role || ''}</div>
                    </td>

                    {/* Período de Gozo */}
                    <td 
                      className="px-6 py-4"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      <div className={`font-medium ${isDark ? 'text-white' : 'text-slate-900'}`}>
                        {formatDate(vac.periodoGozoInicio)} - {formatDate(vac.periodoGozoFim)}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Aquisitivo: {formatDate(vac.periodoAquisitivoInicio)} a {formatDate(vac.periodoAquisitivoFim)}
                      </div>
                    </td>

                    {/* Saldo / Dias */}
                    <td 
                      className="px-6 py-4 font-mono"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      <div className={`font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{vac.diasGozo} dias</div>
                      {vac.abonoPecuniario && (
                        <div className="text-[10px] font-semibold text-purple-400 bg-purple-950/60 px-1.5 py-0.5 rounded border border-purple-800 inline-block mt-0.5">
                          Abono +{vac.diasAbono}d
                        </div>
                      )}
                    </td>

                    {/* Status CLT */}
                    <td 
                      className="px-6 py-4"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      {getCLTBadge(vac)}
                    </td>

                    {/* Status Fruição */}
                    <td 
                      className="px-6 py-4"
                      onClick={() => toggleExpand(vac.id)}
                    >
                      {getStatusBadge(vac.status)}
                    </td>

                    {/* Ações */}
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        
                        {/* Toggle Expand Button */}
                        <button
                          onClick={() => toggleExpand(vac.id)}
                          title={isExpanded ? "Recolher Linha" : "Explodir Linha Detalhada"}
                          className={`p-1.5 rounded-lg transition-colors font-bold text-xs flex items-center gap-1 ${
                            isExpanded 
                              ? 'bg-blue-600 text-white shadow-xs' 
                              : isDark 
                                ? 'text-blue-400 hover:bg-slate-800' 
                                : 'text-blue-600 hover:bg-blue-50'
                          }`}
                        >
                          <Layers className="w-4 h-4" />
                        </button>

                        {/* PDF Aviso */}
                        <button
                          onClick={() => generateVacationNoticePDF(vac)}
                          title="Gerar PDF de Aviso/Recibo"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark 
                              ? 'text-slate-400 hover:text-blue-400 hover:bg-slate-800' 
                              : 'text-slate-500 hover:text-blue-600 hover:bg-blue-50'
                          }`}
                        >
                          <FileText className="w-4 h-4" />
                        </button>

                        {/* Notificar Email */}
                        <button
                          onClick={() => onNotifyEmployee(vac)}
                          title="Notificar Gestor"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark 
                              ? 'text-slate-400 hover:text-amber-400 hover:bg-slate-800' 
                              : 'text-slate-500 hover:text-amber-600 hover:bg-amber-50'
                          }`}
                        >
                          <Send className="w-4 h-4" />
                        </button>

                        {/* Editar */}
                        <button
                          onClick={() => onEdit(vac)}
                          title="Editar"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark 
                              ? 'text-slate-400 hover:text-white hover:bg-slate-800' 
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Excluir */}
                        <button
                          onClick={() => {
                            if (confirm(`Remover registro de férias de ${vac.employeeName}?`)) {
                              onDelete(vac.id);
                            }
                          }}
                          title="Excluir"
                          className={`p-1.5 rounded-lg transition-colors ${
                            isDark 
                              ? 'text-slate-500 hover:text-rose-400 hover:bg-slate-800' 
                              : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>
                    </td>
                  </tr>

                  {/* Expanded Sub-Row (Explodido & Resumo Consolidado) */}
                  {isExpanded && (
                    <tr className={isDark ? 'bg-slate-950/90' : 'bg-slate-100/90'}>
                      <td colSpan={8} className="p-5 border-y border-blue-500/30">
                        <div className={`p-5 rounded-2xl border shadow-inner ${
                          isDark ? 'bg-slate-900/95 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
                        }`}>
                          {/* Expanded Header */}
                          <div className="flex flex-wrap items-center justify-between pb-4 mb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
                            <div className="flex items-center space-x-3">
                              <div className="p-2.5 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/20">
                                <Layers className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="text-xs font-bold text-blue-500 uppercase tracking-widest">
                                  Resumo Consolidado Detalhado
                                </div>
                                <h4 className="text-base font-extrabold flex items-center gap-2">
                                  <span>{vac.employeeName}</span>
                                  <span className="text-xs font-mono text-slate-400">
                                    (Matrícula #{vac.registrationCode})
                                  </span>
                                </h4>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {getCLTBadge(vac)}
                              {getStatusBadge(vac.status)}
                            </div>
                          </div>

                          {/* 4 Cards Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                            
                            {/* Card 1: Vínculo Empregatício */}
                            <div className={`p-4 rounded-xl border ${
                              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center gap-2 text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">
                                <User className="w-4 h-4" />
                                <span>Dados Cadastrais</span>
                              </div>
                              <div className="space-y-1.5 text-xs">
                                <div><span className="text-slate-400">CPF:</span> <strong className="font-mono">{vac.cpf || ''}</strong></div>
                                <div><span className="text-slate-400">Empresa/CNPJ:</span> <strong className="font-mono">{vac.empresa ? `${vac.empresa}${vac.cnpj ? ` - ${vac.cnpj}` : ''}` : (vac.cnpj || '')}</strong></div>
                                <div><span className="text-slate-400">Departamento:</span> <strong>{vac.department || ''}</strong></div>
                                <div><span className="text-slate-400">Cargo/Função:</span> <strong>{vac.role || ''}</strong></div>
                                <div><span className="text-slate-400">Data Admissão:</span> <strong className="text-blue-400">{formatDate(vac.dataAdmissao) || ''}</strong></div>
                              </div>
                            </div>

                            {/* Card 2: Período Aquisitivo & Direito */}
                            <div className={`p-4 rounded-xl border ${
                              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center gap-2 text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2">
                                <Calendar className="w-4 h-4" />
                                <span>Período Aquisitivo</span>
                              </div>
                              <div className="space-y-1.5 text-xs">
                                <div><span className="text-slate-400">Início Aquisitivo:</span> <strong>{formatDate(vac.periodoAquisitivoInicio)}</strong></div>
                                <div><span className="text-slate-400">Fim Aquisitivo:</span> <strong>{formatDate(vac.periodoAquisitivoFim)}</strong></div>
                                <div><span className="text-slate-400">Vencimento Direito:</span> <strong className="text-amber-400">{formatDate(vac.venctoFerias || vac.periodoAquisitivoFim)}</strong></div>
                                <div><span className="text-slate-400">Dias de Direito:</span> <strong className="font-mono">{vac.diasDireito || 30} dias</strong></div>
                                <div><span className="text-slate-400">Falta/Afastamento:</span> <strong>{vac.diasFaltas || 0}d faltas / {vac.diasAfastamento || 0}d afast.</strong></div>
                              </div>
                            </div>

                            {/* Card 3: Concessão & Parâmetros */}
                            <div className={`p-4 rounded-xl border ${
                              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center gap-2 text-xs font-bold text-purple-500 uppercase tracking-wider mb-2">
                                <Award className="w-4 h-4" />
                                <span>Programação de Gozo</span>
                              </div>
                              <div className="space-y-1.5 text-xs">
                                <div><span className="text-slate-400">Início do Gozo:</span> <strong className="text-emerald-400">{formatDate(vac.periodoGozoInicio) || ''}</strong></div>
                                <div><span className="text-slate-400">Fim do Gozo:</span> <strong className="text-emerald-400">{formatDate(vac.periodoGozoFim) || ''}</strong></div>
                                <div><span className="text-slate-400">Dias em Gozo:</span> <strong className="font-mono text-blue-400">{vac.diasGozo ? `${vac.diasGozo} dias` : ''}</strong></div>
                                <div><span className="text-slate-400">Abono Pecuniário:</span> <strong>{vac.abonoPecuniario && vac.diasAbono ? `SIM (+${vac.diasAbono} dias)` : ''}</strong></div>
                                <div><span className="text-slate-400">Adiantamento 13º:</span> <strong>{vac.decimoTerceiro && vac.decimoTerceiro !== '....' ? vac.decimoTerceiro : ''}</strong></div>
                              </div>
                            </div>

                            {/* Card 4: Compliance CLT & Riscos */}
                            <div className={`p-4 rounded-xl border ${
                              isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                            }`}>
                              <div className="flex items-center gap-2 text-xs font-bold text-rose-500 uppercase tracking-wider mb-2">
                                <AlertCircle className="w-4 h-4" />
                                <span>Regra Limite CLT (Art. 134/137)</span>
                              </div>
                              <div className="space-y-1.5 text-xs">
                                <div><span className="text-slate-400">Prazo Concessão:</span> <strong className="text-rose-400 font-mono">{formatDate(vac.prazoLimiteConcessao || vac.limiteParaGozoReport)}</strong></div>
                                <div><span className="text-slate-400">Dias até Expiração:</span> <strong className="font-mono">{vac.daysToDeadline} dias</strong></div>
                                <div>
                                  <span className="text-slate-400">Risco Pagamento Dobro:</span>{' '}
                                  <span className={`font-bold ${
                                    vac.cltStatus === 'vencido' 
                                      ? 'text-rose-500' 
                                      : vac.cltStatus === 'critico' 
                                        ? 'text-orange-400' 
                                        : 'text-emerald-400'
                                  }`}>
                                    {vac.cltStatus === 'vencido' ? 'SUJEITO À DOBRA' : vac.cltStatus === 'critico' ? 'ALERTA MÁXIMO' : 'DENTRO DO PRAZO'}
                                  </span>
                                </div>
                                {vac.notes && (
                                  <div className="text-[11px] text-slate-400 italic mt-1 line-clamp-2">
                                    Obs: "{vac.notes}"
                                  </div>
                                )}
                              </div>
                            </div>

                          </div>

                          {/* Action Footer in Expanded Row */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                            <div className="text-slate-400 flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                              <span>Fonte: {vac.sourceFileName || 'Lançamento Manual de Recursos Humanos'}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {onNavigateToDetailedBase && (
                                <button
                                  onClick={() => onNavigateToDetailedBase(vac.employeeName)}
                                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-xs"
                                  title="Ir para Base Detalhada e ver todos os dados imputados"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Ir para Base Detalhada (Dados Imputados)</span>
                                </button>
                              )}
                              <button
                                onClick={() => generateVacationNoticePDF(vac)}
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-all flex items-center gap-1.5"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span>Gerar Recibo/Aviso PDF</span>
                              </button>
                              <button
                                onClick={() => onNotifyEmployee(vac)}
                                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-all flex items-center gap-1.5"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>Enviar Alerta por E-mail</span>
                              </button>
                              <button
                                onClick={() => onEdit(vac)}
                                className={`px-3 py-1.5 font-bold rounded-lg transition-all border flex items-center gap-1.5 ${
                                  isDark ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                                }`}
                              >
                                <Edit className="w-3.5 h-3.5" />
                                <span>Editar</span>
                              </button>
                            </div>
                          </div>

                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
