import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Building2, Save, FileText, CheckSquare, AlertCircle } from 'lucide-react';
import { VacationRecord, Employee } from '../types';

interface VacationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: Partial<VacationRecord>) => void;
  vacationToEdit?: VacationRecord | null;
  employees: Employee[];
}

export const VacationFormModal: React.FC<VacationFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  vacationToEdit,
  employees,
}) => {
  const [formData, setFormData] = useState<Partial<VacationRecord>>({
    employeeName: '',
    cpf: '',
    registrationCode: '',
    department: '',
    role: '',
    periodoAquisitivoInicio: '2024-01-01',
    periodoAquisitivoFim: '2024-12-31',
    prazoLimiteConcessao: '2025-12-31',
    periodoGozoInicio: '2026-09-01',
    periodoGozoFim: '2026-09-20',
    diasGozo: 20,
    abonoPecuniario: false,
    diasAbono: 0,
    status: 'agendada',
    observacoes: '',
  });

  useEffect(() => {
    if (vacationToEdit) {
      setFormData(vacationToEdit);
    } else {
      setFormData({
        employeeName: '',
        cpf: '',
        registrationCode: '',
        department: '',
        role: '',
        periodoAquisitivoInicio: '2024-01-01',
        periodoAquisitivoFim: '2024-12-31',
        prazoLimiteConcessao: '2025-12-31',
        periodoGozoInicio: '2026-09-01',
        periodoGozoFim: '2026-09-20',
        diasGozo: 20,
        abonoPecuniario: false,
        diasAbono: 0,
        status: 'agendada',
        observacoes: '',
      });
    }
  }, [vacationToEdit, isOpen]);

  if (!isOpen) return null;

  // Auto-fill employee details when selecting from dropdown
  function handleSelectEmployee(empName: string) {
    const emp = employees.find(e => e.name === empName);
    if (emp) {
      setFormData(prev => ({
        ...prev,
        employeeId: emp.id,
        employeeName: emp.name,
        cpf: emp.cpf,
        registrationCode: emp.registrationCode,
        department: emp.department,
        role: emp.role,
        email: emp.email
      }));
    } else {
      setFormData(prev => ({ ...prev, employeeName: empName }));
    }
  }

  // Recalculate deadline and days
  function handleAquisitivoFimChange(dateStr: string) {
    const d = new Date(dateStr);
    d.setFullYear(d.getFullYear() + 1);
    const prazoStr = d.toISOString().split('T')[0];

    setFormData(prev => ({
      ...prev,
      periodoAquisitivoFim: dateStr,
      prazoLimiteConcessao: prazoStr
    }));
  }

  function handleCalculateDays(inicio: string, fim: string) {
    if (inicio && fim) {
      const d1 = new Date(inicio);
      const d2 = new Date(fim);
      const diffTime = d2.getTime() - d1.getTime();
      const days = Math.ceil(diffTime / (1000 * 3600 * 24)) + 1;
      if (days > 0) {
        setFormData(prev => ({ ...prev, diasGozo: days }));
      }
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.employeeName) {
      alert("Por favor, informe o nome do colaborador.");
      return;
    }
    onSave(formData);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-sm">
              {vacationToEdit ? 'Editar Registro de Férias' : 'Cadastrar Novo Registro de Férias'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Employee Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome do Colaborador *
              </label>
              <input
                type="text"
                list="employees-list"
                value={formData.employeeName || ''}
                onChange={(e) => handleSelectEmployee(e.target.value)}
                placeholder="Nome completo..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
              <datalist id="employees-list">
                {[...employees].sort((a, b) => (a.name || '').localeCompare(b.name || '', 'pt-BR')).map(e => (
                  <option key={e.id} value={e.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Departamento
              </label>
              <input
                type="text"
                list="departments-list"
                value={formData.department || ''}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Opcional / Selecione ou digite..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <datalist id="departments-list">
                <option value="Atendimento & Recepção" />
                <option value="Financeiro & Faturamento" />
                <option value="Operações & Logística" />
                <option value="Vendas & Comercial" />
                <option value="Necrotério & Tanatopraxia" />
                <option value="Serviços Gerais" />
                <option value="Recursos Humanos" />
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Matrícula (Código)</label>
              <input
                type="text"
                value={formData.registrationCode || ''}
                onChange={(e) => setFormData({ ...formData, registrationCode: e.target.value })}
                placeholder="18"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">CPF</label>
              <input
                type="text"
                value={formData.cpf || ''}
                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                placeholder="000.000.000-00"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">CNPJ Empresa *</label>
              <input
                type="text"
                value={formData.cnpj || '51.849.201/0001-80'}
                onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                placeholder="51.849.201/0001-80"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Empresa</label>
              <input
                type="text"
                value={formData.empresa || 'UNIPREV S/A'}
                onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                placeholder="UNIPREV S/A"
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <hr className="border-slate-100 my-2" />

          {/* Período Aquisitivo & Prazo CLT */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Aquisitivo Início</label>
              <input
                type="date"
                value={formData.periodoAquisitivoInicio || ''}
                onChange={(e) => setFormData({ ...formData, periodoAquisitivoInicio: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Aquisitivo Fim</label>
              <input
                type="date"
                value={formData.periodoAquisitivoFim || ''}
                onChange={(e) => handleAquisitivoFimChange(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-amber-700 mb-1">Prazo Limite Concessivo CLT</label>
              <input
                type="date"
                value={formData.prazoLimiteConcessao || ''}
                onChange={(e) => setFormData({ ...formData, prazoLimiteConcessao: e.target.value })}
                className="w-full px-2.5 py-1.5 text-xs border border-amber-300 bg-amber-50 text-amber-900 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none font-semibold"
              />
            </div>
          </div>

          {/* Período de Gozo */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Gozo Início</label>
              <input
                type="date"
                value={formData.periodoGozoInicio || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData(prev => ({ ...prev, periodoGozoInicio: val }));
                  if (formData.periodoGozoFim) handleCalculateDays(val, formData.periodoGozoFim);
                }}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Gozo Fim</label>
              <input
                type="date"
                value={formData.periodoGozoFim || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData(prev => ({ ...prev, periodoGozoFim: val }));
                  if (formData.periodoGozoInicio) handleCalculateDays(formData.periodoGozoInicio, val);
                }}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Dias de Gozo</label>
              <input
                type="number"
                value={formData.diasGozo || 20}
                onChange={(e) => setFormData({ ...formData, diasGozo: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold text-blue-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">Status de Gozo</label>
              <select
                value={formData.status || 'agendada'}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="agendada">Agendada</option>
                <option value="em_gozo">Em Gozo</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>
          </div>

          {/* Abono Pecuniario */}
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formData.abonoPecuniario)}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  abonoPecuniario: e.target.checked,
                  diasAbono: e.target.checked ? 10 : 0
                })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
              />
              <span>Abono Pecuniário (Venda de 10 dias de férias)</span>
            </label>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Observações</label>
            <textarea
              rows={2}
              value={formData.observacoes || ''}
              onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
              placeholder="Anotações adicionais do RH..."
              className="w-full p-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-5 py-2 rounded-lg text-xs transition-colors flex items-center space-x-1.5 shadow-sm"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Registro</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
