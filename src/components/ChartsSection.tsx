import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, AreaChart, Area, CartesianGrid, LabelList 
} from 'recharts';
import { VacationRecord } from '../types';
import { 
  ShieldAlert, Sparkles, Layers, X, 
  ExternalLink, FileText, User,
  Building2, TrendingUp
} from 'lucide-react';
import { generateVacationNoticePDF } from '../utils/pdfGenerator';

interface ChartsSectionProps {
  vacations: VacationRecord[];
  theme?: 'light' | 'dark';
  onNavigateToDetailedBase?: (query: string) => void;
}

interface ExplodedModalData {
  type: 'company' | 'cltStatus';
  title: string;
  categoryValue: string;
  records: VacationRecord[];
}

// Custom Tooltip for Company Distribution Chart (Portaled directly to document.body)
const CustomCompanyTooltip = ({ active, payload, coordinate, containerRef }: any) => {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;

  let top = 0;
  let left = 0;

  if (containerRef?.current && coordinate) {
    const rect = containerRef.current.getBoundingClientRect();
    const rawX = rect.left + (coordinate.x || 0);
    const rawY = rect.top + (coordinate.y || 0);

    const tooltipWidth = 260;
    const tooltipHeight = 220;

    // Default offset to right and slightly up
    left = rawX + 15;
    top = rawY - 20;

    // Auto-flip horizontally if overflowing right screen edge
    if (left + tooltipWidth > window.innerWidth - 12) {
      left = rawX - tooltipWidth - 15;
    }
    if (left < 10) left = 10;

    // Adjust vertically if overflowing bottom or top screen edge
    if (top + tooltipHeight > window.innerHeight - 12) {
      top = window.innerHeight - tooltipHeight - 12;
    }
    if (top < 10) top = 10;
  }

  return createPortal(
    <div 
      style={{ position: 'fixed', top: `${top}px`, left: `${left}px`, zIndex: 99999 }}
      className="pointer-events-none transition-all duration-75 shadow-2xl"
    >
      <div className="p-3 rounded-xl border border-slate-700 bg-slate-900/98 text-white shadow-2xl w-64 text-xs backdrop-blur-md">
        <div className="font-extrabold text-xs text-blue-400 border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between gap-1">
          <span className="truncate">{data.company}</span>
        </div>
        <div className="space-y-1 font-sans">
          <div className="flex items-center justify-between bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
            <span className="text-[9px] text-slate-400 font-bold uppercase">CNPJ:</span>
            <span className="font-mono text-[10px] font-bold text-cyan-300">{data.cnpj}</span>
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Colaboradores Agendados:</span>
            <span className="font-black text-blue-400 text-xs">{data.count}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300">Dias Totais de Gozo:</span>
            <span className="font-bold text-emerald-400">{data.totalDays} dias</span>
          </div>

          {data.abonosCount > 0 && (
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-purple-300">Abonos Pecuniários (+10d):</span>
              <span className="font-bold text-purple-400">{data.abonosCount}</span>
            </div>
          )}

          <div className="pt-1.5 mt-1 border-t border-slate-800 grid grid-cols-2 gap-1 text-[10px]">
            <div className="text-emerald-400 font-semibold">Em Dia: {data.emDia}</div>
            <div className="text-amber-400 font-semibold">Atenção: {data.atencao}</div>
            <div className="text-orange-400 font-semibold">Crítico: {data.critico}</div>
            <div className="text-rose-400 font-bold">Vencidos: {data.vencido}</div>
          </div>
        </div>
        <div className="mt-2 pt-1 border-t border-slate-800/80 text-[10px] text-blue-400 font-bold text-center">
          💡 Clique na barra para explodir
        </div>
      </div>
    </div>,
    document.body
  );
};

// Custom Tooltip for Annual Schedule Timeline Chart (Portaled directly to document.body)
const CustomTimelineTooltip = ({ active, payload, coordinate, containerRef }: any) => {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;

  let top = 0;
  let left = 0;

  if (containerRef?.current && coordinate) {
    const rect = containerRef.current.getBoundingClientRect();
    const rawX = rect.left + (coordinate.x || 0);
    const rawY = rect.top + (coordinate.y || 0);

    const tooltipWidth = 250;
    const tooltipHeight = 180;

    left = rawX + 15;
    top = rawY - 20;

    if (left + tooltipWidth > window.innerWidth - 12) {
      left = rawX - tooltipWidth - 15;
    }
    if (left < 10) left = 10;

    if (top + tooltipHeight > window.innerHeight - 12) {
      top = window.innerHeight - tooltipHeight - 12;
    }
    if (top < 10) top = 10;
  }

  return createPortal(
    <div 
      style={{ position: 'fixed', top: `${top}px`, left: `${left}px`, zIndex: 99999 }}
      className="pointer-events-none transition-all duration-75 shadow-2xl"
    >
      <div className="p-3 rounded-xl border border-slate-700 bg-slate-900/98 text-white shadow-2xl w-60 text-xs backdrop-blur-md">
        <div className="font-extrabold text-xs text-emerald-400 border-b border-slate-800 pb-1 mb-1.5 flex items-center justify-between">
          <span>Mês de {data.mesFull}</span>
          <span className="text-[10px] text-slate-400 font-mono">Escala Anual</span>
        </div>
        <div className="space-y-1 font-sans">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Colaboradores em Gozo:</span>
            <span className="font-black text-emerald-400 text-xs">{data.colaboradores}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300">Volume Total Afastamento:</span>
            <span className="font-bold text-cyan-300">{data.diasTotais} dias</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300">Abonos Pecuniários (+10d):</span>
            <span className="font-bold text-purple-400">{data.abonos}</span>
          </div>

          {data.vencidosCriticos > 0 && (
            <div className="flex items-center justify-between bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800 text-rose-300 text-[10px]">
              <span>Férias Críticas / Vencidas:</span>
              <span className="font-black text-rose-400">{data.vencidosCriticos}</span>
            </div>
          )}

          {data.topDept && (
            <div className="pt-1 border-t border-slate-800 text-[10px] text-slate-400 truncate">
              🏢 Dep. Mais Impactado: <span className="text-slate-200 font-semibold">{data.topDept}</span>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

// Custom Tooltip for Pie/Donut Chart
const CustomPieTooltip = ({ active, payload, coordinate, containerRef }: any) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0];

  let top = 0;
  let left = 0;

  if (containerRef?.current && coordinate) {
    const rect = containerRef.current.getBoundingClientRect();
    const rawX = rect.left + (coordinate.x || 0);
    const rawY = rect.top + (coordinate.y || 0);

    const tooltipWidth = 220;
    const tooltipHeight = 110;

    left = rawX + 15;
    top = rawY - 20;

    if (left + tooltipWidth > window.innerWidth - 12) {
      left = rawX - tooltipWidth - 15;
    }
    if (left < 10) left = 10;

    if (top + tooltipHeight > window.innerHeight - 12) {
      top = window.innerHeight - tooltipHeight - 12;
    }
    if (top < 10) top = 10;
  }

  return createPortal(
    <div 
      style={{ position: 'fixed', top: `${top}px`, left: `${left}px`, zIndex: 99999 }}
      className="pointer-events-none transition-all duration-75 shadow-2xl"
    >
      <div className="p-2.5 rounded-xl border border-slate-700 bg-slate-900/98 text-white shadow-2xl w-56 text-xs backdrop-blur-md">
        <div className="font-bold text-amber-400">{item.name}</div>
        <div className="text-slate-200 font-extrabold mt-0.5">{item.value} colaboradores</div>
        <div className="text-[10px] text-slate-400 mt-1 pt-1 border-t border-slate-800">💡 Clique para explodir e filtrar</div>
      </div>
    </div>,
    document.body
  );
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({ 
  vacations, 
  theme = 'light',
  onNavigateToDetailedBase 
}) => {
  const isDark = theme === 'dark';
  const [explodedModal, setExplodedModal] = useState<ExplodedModalData | null>(null);

  const companyChartRef = useRef<HTMLDivElement>(null);
  const pieChartRef = useRef<HTMLDivElement>(null);
  const timelineChartRef = useRef<HTMLDivElement>(null);

  // 1. Company Breakdown Data with CNPJ & Compliance Metrics
  const companyMap: Record<string, { 
    count: number; 
    cnpj: string; 
    emDia: number; 
    atencao: number; 
    critico: number; 
    vencido: number;
    totalDays: number;
    abonosCount: number;
  }> = {};

  vacations.forEach(v => {
    const comp = v.empresa || 'Empresa Não Informada';
    const cnpj = v.cnpj || 'CNPJ Não Informado';
    
    if (!companyMap[comp]) {
      companyMap[comp] = {
        count: 0,
        cnpj: cnpj,
        emDia: 0,
        atencao: 0,
        critico: 0,
        vencido: 0,
        totalDays: 0,
        abonosCount: 0
      };
    }
    companyMap[comp].count += 1;
    if (v.cnpj && v.cnpj !== 'CNPJ Não Informado') companyMap[comp].cnpj = v.cnpj;
    companyMap[comp].totalDays += (v.diasGozo || 30);
    if (v.abonoPecuniario) companyMap[comp].abonosCount += 1;

    if (v.cltStatus === 'vencido') companyMap[comp].vencido += 1;
    else if (v.cltStatus === 'critico') companyMap[comp].critico += 1;
    else if (v.cltStatus === 'atencao') companyMap[comp].atencao += 1;
    else companyMap[comp].emDia += 1;
  });

  const companyData = Object.keys(companyMap).map(comp => ({
    company: comp,
    cnpj: companyMap[comp].cnpj,
    count: companyMap[comp].count,
    emDia: companyMap[comp].emDia,
    atencao: companyMap[comp].atencao,
    critico: companyMap[comp].critico,
    vencido: companyMap[comp].vencido,
    totalDays: companyMap[comp].totalDays,
    abonosCount: companyMap[comp].abonosCount
  })).sort((a, b) => b.count - a.count);

  const companyChartHeight = Math.max(260, companyData.length * 40);

  // 2. CLT Risk Matrix Data
  const riskCounts = {
    em_dia: vacations.filter(v => v.cltStatus === 'em_dia').length,
    atencao: vacations.filter(v => v.cltStatus === 'atencao').length,
    critico: vacations.filter(v => v.cltStatus === 'critico').length,
    vencido: vacations.filter(v => v.cltStatus === 'vencido').length,
  };

  const totalVacations = vacations.length || 1;
  const complianceRate = Math.round(((riskCounts.em_dia + riskCounts.atencao) / totalVacations) * 100);

  const riskData = [
    { name: 'Em dia (>60d)', key: 'em_dia', value: riskCounts.em_dia, color: '#10b981' },
    { name: 'Atenção (30-60d)', key: 'atencao', value: riskCounts.atencao, color: '#f59e0b' },
    { name: 'Crítico (<30d)', key: 'critico', value: riskCounts.critico, color: '#f97316' },
    { name: 'Vencido (Dobro CLT)', key: 'vencido', value: riskCounts.vencido, color: '#f43f5e' },
  ].filter(d => d.value > 0);

  // Explode Handlers
  const handleExplodeCompany = (companyName: string) => {
    const filtered = vacations.filter(v => (v.empresa || 'Empresa Não Informada').toLowerCase() === companyName.toLowerCase());
    setExplodedModal({
      type: 'company',
      title: `Empresa: ${companyName}`,
      categoryValue: companyName,
      records: filtered
    });
  };

  const handleExplodeCLT = (riskKeyOrName: string) => {
    let key = riskKeyOrName;
    if (riskKeyOrName.includes('Em dia') || riskKeyOrName === 'em_dia') key = 'em_dia';
    else if (riskKeyOrName.includes('Atenção') || riskKeyOrName === 'atencao') key = 'atencao';
    else if (riskKeyOrName.includes('Crítico') || riskKeyOrName === 'critico') key = 'critico';
    else if (riskKeyOrName.includes('Vencido') || riskKeyOrName === 'vencido') key = 'vencido';

    const filtered = vacations.filter(v => v.cltStatus === key);
    const labelMap: Record<string, string> = {
      em_dia: 'Em dia (>60d)',
      atencao: 'Atenção (30-60d)',
      critico: 'Crítico (<30d)',
      vencido: 'Vencido (Sujeito a Dobro CLT)'
    };

    setExplodedModal({
      type: 'cltStatus',
      title: `Compliance CLT: ${labelMap[key] || key}`,
      categoryValue: key,
      records: filtered
    });
  };

  // Date formatter
  const formatDate = (dateStr?: string) => {
    if (!dateStr || dateStr === '..../..../......') return 'N/A';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
  };

  // 3. Monthly Vacation Timeline - Advanced Multi-Metric Aggregation
  const monthNamesFull = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const monthShorts = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  const parseMonthFromDateStr = (dateStr?: string): number | null => {
    if (!dateStr || dateStr.includes('....') || dateStr.trim().length === 0) return null;
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const m = parseInt(parts[1], 10);
        if (!isNaN(m) && m >= 1 && m <= 12) return m - 1;
      }
    }
    if (dateStr.includes('-')) {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          const m = parseInt(parts[1], 10);
          if (!isNaN(m) && m >= 1 && m <= 12) return m - 1;
        } else {
          const m = parseInt(parts[1], 10);
          if (!isNaN(m) && m >= 1 && m <= 12) return m - 1;
        }
      }
    }
    return null;
  };

  interface MonthAggregator {
    colaboradores: number;
    diasTotais: number;
    abonos: number;
    vencidosCriticos: number;
    departments: Record<string, number>;
  }

  const monthlyAgg: MonthAggregator[] = Array.from({ length: 12 }, () => ({
    colaboradores: 0,
    diasTotais: 0,
    abonos: 0,
    vencidosCriticos: 0,
    departments: {}
  }));

  vacations.forEach(v => {
    let mIdx = parseMonthFromDateStr(v.periodoGozoInicio) ??
               parseMonthFromDateStr(v.inicioGozoFeriasReport) ??
               parseMonthFromDateStr(v.prazoLimiteConcessao);

    if (mIdx === null || mIdx < 0 || mIdx > 11) {
      mIdx = 0;
    }

    const agg = monthlyAgg[mIdx];
    agg.colaboradores += 1;
    agg.diasTotais += (v.diasGozo || 30);
    if (v.abonoPecuniario) agg.abonos += 1;
    if (v.cltStatus === 'vencido' || v.cltStatus === 'critico') agg.vencidosCriticos += 1;

    const dept = v.department || v.empresa || 'Operacional';
    agg.departments[dept] = (agg.departments[dept] || 0) + 1;
  });

  const timelineData = monthlyAgg.map((agg, idx) => {
    let topDept = '';
    let maxDeptCount = 0;
    Object.keys(agg.departments).forEach(d => {
      if (agg.departments[d] > maxDeptCount) {
        maxDeptCount = agg.departments[d];
        topDept = d;
      }
    });

    return {
      mes: monthShorts[idx],
      mesFull: monthNamesFull[idx],
      colaboradores: agg.colaboradores,
      diasTotais: agg.diasTotais,
      abonos: agg.abonos,
      vencidosCriticos: agg.vencidosCriticos,
      topDept
    };
  });

  const maxMonthValue = Math.max(...timelineData.map(t => t.colaboradores), 1);
  const peakMonthData = timelineData.reduce((prev, curr) => (curr.colaboradores > prev.colaboradores ? curr : prev), timelineData[0]);
  const lowestMonthData = timelineData.reduce((prev, curr) => (curr.colaboradores < prev.colaboradores ? curr : prev), timelineData[0]);
  const totalDaysYear = timelineData.reduce((acc, t) => acc + t.diasTotais, 0);

  // Card theme helper
  const cardBg = isDark 
    ? 'bg-slate-900 border-slate-800 text-white shadow-xl' 
    : 'bg-white border-slate-200 text-slate-900 shadow-xs';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 my-6">
      
      {/* Chart 1: Company Distribution */}
      <div className={`p-6 rounded-2xl border transition-all hover:border-blue-500/30 flex flex-col ${cardBg}`}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl border border-blue-500/20">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Férias por Empresa & CNPJ
              </h3>
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                Distribuição Por CNPJ ({companyData.length} Unidades)
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold px-2 py-1 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
            Clique p/ Detalhes
          </span>
        </div>

        {/* Scrollable Container for All Companies */}
        <div ref={companyChartRef} className="max-h-[320px] overflow-y-auto pr-1 overflow-x-hidden custom-scrollbar">
          <div style={{ height: `${companyChartHeight}px`, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyData} layout="vertical" margin={{ top: 5, right: 60, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id="blueBarGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#1d4ed8" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="cyanBarGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <XAxis type="number" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis 
                  dataKey="company" 
                  type="category" 
                  tick={{ fontSize: 10, fill: isDark ? '#e2e8f0' : '#334155', fontWeight: 600 }} 
                  width={180} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip 
                  content={<CustomCompanyTooltip containerRef={companyChartRef} />}
                  cursor={{ fill: isDark ? 'rgba(59, 130, 246, 0.12)' : 'rgba(59, 130, 246, 0.06)' }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[0, 6, 6, 0]} 
                  barSize={22}
                  className="cursor-pointer"
                  onClick={(entry) => handleExplodeCompany(entry.company)}
                >
                  {companyData.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index % 2 === 0 ? 'url(#blueBarGrad)' : 'url(#cyanBarGrad)'} 
                      className="transition-opacity hover:opacity-80"
                    />
                  ))}
                  <LabelList 
                    dataKey="count" 
                    position="right" 
                    fill={isDark ? "#38bdf8" : "#0284c7"} 
                    fontSize={11} 
                    fontWeight={800} 
                    formatter={(val: any) => `${val}`} 
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Chart 2: CLT Risk Compliance Donut */}
      <div className={`p-6 rounded-2xl border transition-all hover:border-amber-500/30 flex flex-col ${cardBg}`}>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Compliance CLT & Riscos
              </h3>
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                Índice de Conformidade Legal
              </p>
            </div>
          </div>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
            complianceRate >= 80 
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' 
              : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border-amber-200 dark:border-amber-800'
          }`}>
            {complianceRate}% Regulares
          </span>
        </div>

        <div ref={pieChartRef} className="h-56 w-full relative flex items-center justify-center">
          {/* Donut Center Metric Overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-4">
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {totalVacations}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Registros
            </span>
          </div>

          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={riskData}
                cx="50%"
                cy="48%"
                innerRadius={54}
                outerRadius={78}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
                className="cursor-pointer"
                onClick={(entry) => handleExplodeCLT(String(entry.name))}
              >
                {riskData.map((entry, index) => (
                  <Cell key={`cell-risk-${index}`} fill={entry.color} className="hover:opacity-80 transition-opacity" />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip containerRef={pieChartRef} />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Clickable Quick Risk Badges for Exploding */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {riskData.map((r) => (
            <button
              key={r.name}
              onClick={() => handleExplodeCLT(r.key)}
              className="px-2 py-1 rounded-lg text-[10px] font-bold border transition-all hover:scale-105 flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: `${r.color}15`, color: r.color, borderColor: `${r.color}40` }}
              title={`Clique para explodir detalhado do grupo ${r.name}`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }}></span>
              <span>{r.name}: {r.value}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Chart 3: Monthly Schedule Timeline (Escala Anual) */}
      <div className={`p-6 rounded-2xl border transition-all hover:border-emerald-500/30 flex flex-col justify-between ${cardBg}`}>
        <div>
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Escala Anual de Gozo
                </h3>
                <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
                  Projeção Mensal de Ausências
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Máx: {maxMonthValue} / mês
            </span>
          </div>

          {/* Quick Insights Summary Header Badges */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className={`p-2 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-[9px] font-bold text-slate-400 uppercase">Pico do Ano (Maior Ausência)</div>
              <div className="text-xs font-black text-emerald-500 mt-0.5 flex items-center justify-between">
                <span>{peakMonthData.mesFull}</span>
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">{peakMonthData.colaboradores} colab.</span>
              </div>
            </div>
            <div className={`p-2 rounded-xl border ${isDark ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="text-[9px] font-bold text-slate-400 uppercase">Menor Carga (Janela Livre)</div>
              <div className="text-xs font-black text-cyan-500 mt-0.5 flex items-center justify-between">
                <span>{lowestMonthData.mesFull}</span>
                <span className="text-[11px] font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">{lowestMonthData.colaboradores} colab.</span>
              </div>
            </div>
          </div>
        </div>

        <div ref={timelineChartRef} className="h-48 w-full mt-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.65} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#f1f5f9'} />
              <XAxis dataKey="mes" tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? '#94a3b8' : '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip 
                content={<CustomTimelineTooltip containerRef={timelineChartRef} />}
              />
              <Area 
                type="monotone" 
                dataKey="colaboradores" 
                stroke="#10b981" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#emeraldAreaGrad)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>📅 Total no Ano: <strong className="text-slate-200 dark:text-slate-100 font-mono">{totalDaysYear} dias</strong></span>
          <span>👥 Média: <strong className="text-emerald-400 font-mono">{(vacations.length / 12).toFixed(1)} colab./mês</strong></span>
        </div>
      </div>

      {/* Exploded Modal Overlay */}
      {explodedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
          <div className={`w-full max-w-5xl my-8 rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[90vh] ${
            isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            
            {/* Modal Header */}
            <div className={`p-6 border-b flex items-center justify-between ${
              isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-600 text-white rounded-xl shadow-md">
                  <Layers className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 font-extrabold text-[10px] uppercase tracking-wider">
                      Explosão de Dados do Gráfico
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      ({explodedModal.records.length} registros flegados)
                    </span>
                  </div>
                  <h3 className="text-lg font-black tracking-tight mt-0.5">
                    {explodedModal.title}
                  </h3>
                </div>
              </div>

              <button
                onClick={() => setExplodedModal(null)}
                className={`p-2 rounded-xl transition-colors ${
                  isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-white' : 'hover:bg-slate-200 text-slate-600'
                }`}
                title="Fechar"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* Consolidated Metrics Summary */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  <span>Resumo Consolidado do Grupo</span>
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Total Colaboradores</div>
                    <div className="text-2xl font-black text-blue-500 mt-1">{explodedModal.records.length}</div>
                  </div>
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Dias de Gozo Somados</div>
                    <div className="text-2xl font-black text-emerald-500 mt-1">
                      {explodedModal.records.reduce((acc, r) => acc + (r.diasGozo || 0), 0)} <span className="text-xs font-normal text-slate-400">dias</span>
                    </div>
                  </div>
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Abonos Pecuniários (+10d)</div>
                    <div className="text-2xl font-black text-purple-400 mt-1">
                      {explodedModal.records.filter(r => r.abonoPecuniario).length}
                    </div>
                  </div>
                  <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Risco / Alertas CLT</div>
                    <div className="text-2xl font-black text-rose-400 mt-1">
                      {explodedModal.records.filter(r => r.cltStatus === 'vencido' || r.cltStatus === 'critico').length}
                    </div>
                  </div>
                </div>
              </div>

              {/* Detalhamento dos Dados (Table) */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-emerald-400" />
                  <span>Detalhamento dos Dados de Lançamento</span>
                </h4>

                <div className={`rounded-xl border overflow-x-auto ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className={`uppercase text-[10px] font-bold border-b ${
                      isDark ? 'bg-slate-950 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}>
                      <tr>
                        <th className="p-3">Colaborador / Matrícula</th>
                        <th className="p-3">CNPJ / Empresa</th>
                        <th className="p-3">Departamento / Cargo</th>
                        <th className="p-3">Período de Gozo</th>
                        <th className="p-3">Dias</th>
                        <th className="p-3">Status CLT</th>
                        <th className="p-3 text-right">PDF</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
                      {explodedModal.records.map((vac) => (
                        <tr key={vac.id} className={isDark ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'}>
                          <td className="p-3">
                            <div className="font-bold text-slate-100">{vac.employeeName}</div>
                            <div className="text-[10px] text-slate-400">Matrícula #{vac.registrationCode}</div>
                          </td>
                          <td className="p-3 font-mono text-[11px]">
                            {vac.empresa || 'Empresa'}<br/>
                            <span className="text-slate-400">{vac.cnpj || '51.849.201/0001-80'}</span>
                          </td>
                          <td className="p-3">
                            <div className="font-semibold">{vac.department}</div>
                            <div className="text-[10px] text-slate-400">{vac.role}</div>
                          </td>
                          <td className="p-3 font-mono">
                            {formatDate(vac.periodoGozoInicio)} - {formatDate(vac.periodoGozoFim)}
                          </td>
                          <td className="p-3 font-bold font-mono">
                            {vac.diasGozo}d
                            {vac.abonoPecuniario && <span className="text-[9px] text-purple-400 block">+10d Abono</span>}
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              vac.cltStatus === 'vencido' 
                                ? 'bg-rose-950 text-rose-400 border border-rose-800' 
                                : vac.cltStatus === 'critico' 
                                  ? 'bg-orange-950 text-orange-400 border border-orange-800' 
                                  : vac.cltStatus === 'atencao'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-800'
                                    : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            }`}>
                              {vac.cltStatus.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3 text-right">
                            <button
                              onClick={() => generateVacationNoticePDF(vac)}
                              className="p-1.5 bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white rounded-lg transition-colors cursor-pointer"
                              title="Gerar PDF de Recibo"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className={`p-4 border-t flex flex-wrap items-center justify-between gap-3 ${
              isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <button
                onClick={() => setExplodedModal(null)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isDark 
                    ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700' 
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                Fechar / Voltar ao Dashboard
              </button>

              {onNavigateToDetailedBase && (
                <button
                  onClick={() => {
                    const query = explodedModal.categoryValue;
                    setExplodedModal(null);
                    onNavigateToDetailedBase(query);
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Ir para Base Detalhada (Dados Imputados)</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
