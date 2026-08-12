import React, { useState } from 'react';
import { 
  Bell, X, ShieldAlert, AlertTriangle, Send, CheckCircle2, 
  Clock, Mail, Check, Filter 
} from 'lucide-react';
import { NotificationAlert } from '../types';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: NotificationAlert[];
  onMarkRead: (alertId: string) => void;
  onSendEmail: (alert: NotificationAlert) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  alerts,
  onMarkRead,
  onSendEmail
}) => {
  const [filter, setFilter] = useState<'all' | 'unread' | 'danger'>('all');
  const [sentAlertIds, setSentAlertIds] = useState<string[]>([]);

  if (!isOpen) return null;

  let filteredAlerts = [...alerts];
  if (filter === 'unread') {
    filteredAlerts = filteredAlerts.filter(a => !a.read);
  } else if (filter === 'danger') {
    filteredAlerts = filteredAlerts.filter(a => a.level === 'danger');
  }

  function handleSendEmailClick(alert: NotificationAlert) {
    onSendEmail(alert);
    if (!sentAlertIds.includes(alert.id)) {
      setSentAlertIds(prev => [...prev, alert.id]);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-amber-400" />
            <h2 className="font-bold text-sm">Central de Alertas CLT & Notificações</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
          <span className="font-bold text-slate-600 flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1" />
            {filteredAlerts.length} alertas encontrados
          </span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === 'unread' ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              Não lidos
            </button>
            <button
              onClick={() => setFilter('danger')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                filter === 'danger' ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
              }`}
            >
              Urgentes
            </button>
          </div>
        </div>

        {/* Alert List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
              <p className="text-xs font-semibold text-slate-700">Nenhum alerta pendente!</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Todas as concessões de férias estão em dia com a CLT.</p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const isSent = sentAlertIds.includes(alert.id);
              return (
                <div 
                  key={alert.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    alert.level === 'danger' 
                      ? 'bg-rose-50/70 border-rose-200' 
                      : alert.level === 'warning'
                      ? 'bg-amber-50/70 border-amber-200'
                      : 'bg-slate-50 border-slate-200'
                  } ${alert.read ? 'opacity-65' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {alert.level === 'danger' ? (
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                      <span className="font-bold text-xs text-slate-900">{alert.employeeName}</span>
                    </div>
                    <span className="text-[10px] text-slate-500">{alert.department}</span>
                  </div>

                  <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                    {alert.message}
                  </p>

                  <div className="mt-2 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                    <span>Prazo Limite: {alert.prazoLimite}</span>
                    <span className={alert.daysToDeadline < 0 ? 'text-rose-600 font-bold' : 'text-amber-700 font-semibold'}>
                      {alert.daysToDeadline < 0 ? `Atraso: ${Math.abs(alert.daysToDeadline)}d` : `Faltam ${alert.daysToDeadline}d`}
                    </span>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                    {!alert.read ? (
                      <button
                        onClick={() => onMarkRead(alert.id)}
                        className="text-[11px] text-slate-600 hover:text-slate-900 flex items-center font-medium"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        Marcar lido
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">Lido</span>
                    )}

                    <button
                      onClick={() => handleSendEmailClick(alert)}
                      disabled={isSent}
                      className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-colors flex items-center space-x-1 ${
                        isSent 
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-blue-600 hover:bg-blue-500 text-white'
                      }`}
                    >
                      {isSent ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Notificado!</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-3.5 h-3.5" />
                          <span>Notificar Gestor</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-100 border-t border-slate-200 text-[11px] text-slate-500 text-center">
          Notificações automáticas ativas conforme normas CLT (art. 134 e 137).
        </div>

      </div>
    </div>
  );
};
