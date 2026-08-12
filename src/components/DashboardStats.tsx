import React from 'react';
import { Users, Clock, Calendar, AlertTriangle, ShieldAlert, DollarSign } from 'lucide-react';
import { DashboardStats as StatsType } from '../types';

interface StatsProps {
  stats: StatsType;
  onFilterCLTStatus?: (status: string) => void;
  theme?: 'light' | 'dark';
}

export const DashboardStats: React.FC<StatsProps> = ({ stats, onFilterCLTStatus, theme = 'light' }) => {
  const isDark = theme === 'dark';

  const cardBg = isDark 
    ? 'bg-slate-900 border-slate-800 text-white shadow-xl' 
    : 'bg-white border-slate-200 text-slate-900 shadow-xs';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
      
      {/* 1. Total Processado / Equipe */}
      <div className={`p-5 rounded-2xl border transition-all hover:shadow-md ${cardBg}`}>
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            Total Colaboradores
          </span>
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="text-3xl font-black mt-2 tracking-tight">{stats.totalColaboradores}</div>
        <div className="text-emerald-500 text-xs font-semibold mt-1 flex items-center gap-1">
          <span>Monitorando {stats.totalRegistros} registros na consulta</span>
        </div>
      </div>

      {/* 2. Em Férias Agora */}
      <div className={`p-5 rounded-2xl border transition-all hover:shadow-md ${cardBg}`}>
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            Em Férias Agora
          </span>
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
            <Clock className="w-4 h-4 text-blue-500 animate-pulse" />
          </div>
        </div>
        <div className="text-3xl font-black mt-2 text-blue-500 tracking-tight">{stats.feriasAtivas}</div>
        <div className="text-slate-400 text-xs mt-1">
          + {stats.feriasAgendadas} programadas no calendário
        </div>
      </div>

      {/* 3. Prazos Críticos CLT */}
      <div 
        onClick={() => onFilterCLTStatus?.('critico')}
        className={`p-5 rounded-2xl border transition-all cursor-pointer hover:scale-[1.01] ${
          isDark 
            ? 'bg-gradient-to-br from-rose-950/40 to-orange-950/40 border-orange-800/80 text-white' 
            : 'bg-orange-50 border-orange-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-orange-500 text-[11px] font-bold uppercase tracking-wider">
            Prazos Críticos CLT
          </span>
          <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center border border-orange-500/20">
            <AlertTriangle className="w-4 h-4 animate-bounce" />
          </div>
        </div>
        <div className="text-3xl font-black mt-2 text-orange-500 tracking-tight">
          {stats.prazoCriticoCount + stats.vencidasDobroCount}
        </div>
        <div className="text-orange-400 text-xs font-semibold mt-1">
          Vencimento em menos de 30 dias / Vencidos
        </div>
      </div>

      {/* 4. Abonos Pecuniários */}
      <div className={`p-5 rounded-2xl border transition-all hover:shadow-md ${cardBg}`}>
        <div className="flex items-center justify-between">
          <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            Abonos Pecuniários
          </span>
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center border border-purple-500/20">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="text-3xl font-black mt-2 tracking-tight">{stats.abonoCount}</div>
        <div className="text-slate-400 text-xs mt-1">
          10 dias convertidos em abono
        </div>
      </div>

    </div>
  );
};
