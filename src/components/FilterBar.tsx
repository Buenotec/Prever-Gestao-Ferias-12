import React, { useMemo } from 'react';
import { Search, Filter, RotateCcw, Download } from 'lucide-react';
import { FilterState, Employee } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onChangeFilter: (key: keyof FilterState, value: string) => void;
  onResetFilters: () => void;
  employees: Employee[];
  departments: string[];
  onExportPDF: () => void;
  totalFilteredRecords: number;
  theme?: 'light' | 'dark';
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChangeFilter,
  onResetFilters,
  employees,
  departments,
  onExportPDF,
  totalFilteredRecords,
  theme = 'light',
}) => {
  const isDark = theme === 'dark';

  // Sort employees A to Z
  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR'));
  }, [employees]);

  // Sort departments A to Z
  const sortedDepartments = useMemo(() => {
    return [...departments].sort((a, b) => (a || '').localeCompare(b || '', 'pt-BR'));
  }, [departments]);

  // Unique Empresas (Sorted A-Z)
  const sortedEmpresas = useMemo(() => {
    const list = Array.from(new Set(employees.map(e => e.empresa).filter(Boolean) as string[]));
    return list.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [employees]);

  // Unique CNPJs with Empresa name mapping (Sorted A-Z)
  const sortedCnpjs = useMemo(() => {
    const map = new Map<string, string>();
    employees.forEach(e => {
      if (e.cnpj && !map.has(e.cnpj)) {
        map.set(e.cnpj, e.empresa || '');
      }
    });
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'));
  }, [employees]);

  return (
    <div className={`rounded-2xl border p-5 my-6 transition-colors ${
      isDark 
        ? 'bg-slate-900 border-slate-800 text-white' 
        : 'bg-white border-slate-200 text-slate-900 shadow-xs'
    }`}>
      
      {/* Header Row */}
      <div className={`flex flex-col md:flex-row md:items-center justify-between pb-4 border-b gap-3 mb-4 ${
        isDark ? 'border-slate-800' : 'border-slate-100'
      }`}>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-bold">Filtros e Pesquisa de Férias</h3>
          <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
            isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
          }`}>
            {totalFilteredRecords} registros
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onResetFilters}
            className={`text-xs px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 font-semibold ${
              isDark 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Limpar Filtros</span>
          </button>

          <button
            onClick={onExportPDF}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 border ${
              isDark 
                ? 'bg-blue-950/60 hover:bg-blue-900 text-blue-300 border-blue-800' 
                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200 shadow-2xs'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Relatórios PDF</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid - 2 Rows of 4 items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Row 1 - Item 1: Search */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Buscar</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => onChangeFilter('searchQuery', e.target.value)}
              placeholder="Nome, CPF, Matrícula..."
              className={`w-full pl-8 pr-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
                isDark 
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-blue-500' 
                  : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500'
              }`}
            />
          </div>
        </div>

        {/* Row 1 - Item 2: Empresa */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Empresa</label>
          <select
            value={filters.empresa}
            onChange={(e) => onChangeFilter('empresa', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todas as Empresas</option>
            {sortedEmpresas.map((emp) => (
              <option key={emp} value={emp}>
                {emp}
              </option>
            ))}
          </select>
        </div>

        {/* Row 1 - Item 3: CNPJ */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">CNPJ</label>
          <select
            value={filters.cnpj}
            onChange={(e) => onChangeFilter('cnpj', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all font-mono ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todos os CNPJs</option>
            {sortedCnpjs.map(([cnpj, empresa]) => (
              <option key={cnpj} value={cnpj}>
                {cnpj} {empresa ? `(${empresa.slice(0, 15)}...)` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Row 1 - Item 4: Colaborador */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Colaborador</label>
          <select
            value={filters.colaborador}
            onChange={(e) => onChangeFilter('colaborador', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todos</option>
            {sortedEmployees.map((emp) => (
              <option key={emp.id} value={emp.name}>
                {emp.name}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2 - Item 5: Departamento */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Departamento</label>
          <select
            value={filters.departamento}
            onChange={(e) => onChangeFilter('departamento', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todos</option>
            {sortedDepartments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2 - Item 6: Fruição */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Fruição</label>
          <select
            value={filters.status}
            onChange={(e) => onChangeFilter('status', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todos os Status</option>
            <option value="em_gozo">Em Gozo</option>
            <option value="agendada">Agendada</option>
            <option value="concluida">Concluída</option>
          </select>
        </div>

        {/* Row 2 - Item 7: Prazo CLT */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Prazo CLT</label>
          <select
            value={filters.cltStatus}
            onChange={(e) => onChangeFilter('cltStatus', e.target.value)}
            className={`w-full px-2.5 py-2 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <option value="">Todos os Prazos</option>
            <option value="em_dia">Em Dia (&gt;60d)</option>
            <option value="atencao">Atenção (30-60d)</option>
            <option value="critico">Crítico (&lt;30d)</option>
            <option value="vencido">Vencido (Dobro CLT)</option>
          </select>
        </div>

        {/* Row 2 - Item 8: Periodo inicio */}
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">A partir de</label>
          <input
            type="date"
            value={filters.dateStart}
            onChange={(e) => onChangeFilter('dateStart', e.target.value)}
            className={`w-full px-2 py-1.5 text-xs border rounded-xl outline-none transition-all ${
              isDark 
                ? 'bg-slate-950 border-slate-800 text-white' 
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          />
        </div>

      </div>
    </div>
  );
};
