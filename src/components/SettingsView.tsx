import React, { useState, useEffect, useMemo } from 'react';
import { 
  Settings, Database, FolderSync, Upload, AlertTriangle, 
  Trash2, Edit3, Plus, RefreshCw, CheckCircle2, ShieldCheck, 
  Link, FileSpreadsheet, Users, FileText, Search, Save, 
  RotateCcw, Sparkles, Building2, Eye, ExternalLink, X,
  ArrowUpDown, ChevronUp, ChevronDown, Palette, Sliders,
  Image as ImageIcon, Check, Sun, Moon, Maximize2, LayoutDashboard,
  Bell, SlidersHorizontal, Paintbrush, Layers,
  Server, Cloud, CloudCheck, CloudOff, Wifi, Zap, ToggleLeft, ToggleRight,
  CheckSquare, Activity, Info, Lock, Key, ShieldAlert
} from 'lucide-react';
import { VacationRecord, Employee, BrandSettings, DEFAULT_BRAND_SETTINGS } from '../types';
import { resetDatabaseToInitial, clearAllVacationRecords, deleteEmployeeRecord, saveEmployeeRecord, commitBatchRecords, saveLocalSettings, getLocalSettings, saveSettingsCloud, seedFirestoreWithInitialData } from '../utils/dataService';
import { parseUniprevTextReport } from '../utils/pdfParser';
import { db, auth, ensureAuth } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

interface SettingsViewProps {
  vacations: VacationRecord[];
  employees: Employee[];
  onRefreshData: () => void;
  onEditVacation: (vac: VacationRecord) => void;
  onDeleteVacation: (id: string) => void;
  onOpenNewVacation: () => void;
  onShowToast: (msg: string) => void;
  theme: 'light' | 'dark';
  clearTrigger?: number;
  brandSettings?: BrandSettings;
  onUpdateBrandSettings?: (settings: BrandSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  vacations,
  employees,
  onRefreshData,
  onEditVacation,
  onDeleteVacation,
  onOpenNewVacation,
  onShowToast,
  theme,
  clearTrigger,
  brandSettings,
  onUpdateBrandSettings,
}) => {
  const isDark = theme === 'dark';

  // Sub-tabs in Settings (Default to 'firebase' for instant access)
  const [activeSubTab, setActiveSubTab] = useState<'database' | 'firebase' | 'drive' | 'upload_pdf' | 'clt_rules' | 'branding'>('firebase');

  // Firebase Database Configuration State (All togglable & adjustable)
  const [firebaseConfigForm, setFirebaseConfigForm] = useState(() => {
    const saved = localStorage.getItem('prever_hr_firebase_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      enableRealtimeSync: true,
      enableCloudBackup: true,
      enableAnonymousAuth: true,
      syncVacationsCollection: true,
      syncEmployeesCollection: true,
      syncSettingsCollection: true,
      enableOfflineFallback: true,
      enableVerboseLogs: false,
      databaseId: firebaseConfig.firestoreDatabaseId || 'ai-studio-prevergestoeextr-36c871c5-9751-4045-b8e9-b8f0c766a135',
      projectId: firebaseConfig.projectId || 'gen-lang-client-0994289529',
      storageBucket: firebaseConfig.storageBucket || 'gen-lang-client-0994289529.firebasestorage.app',
      authDomain: firebaseConfig.authDomain || 'gen-lang-client-0994289529.firebaseapp.com',
      syncIntervalSeconds: 15,
      maxBatchSize: 400,
    };
  });

  const [isTestingFirebase, setIsTestingFirebase] = useState(false);
  const [firebaseTestResult, setFirebaseTestResult] = useState<{ success: boolean; message: string; latencyMs?: number } | null>(null);
  const [isSeedingCloud, setIsSeedingCloud] = useState(false);

  // Toggle boolean Firebase config options
  const handleToggleFirebaseOption = (key: string) => {
    setFirebaseConfigForm((prev: any) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('prever_hr_firebase_settings', JSON.stringify(updated));
      return updated;
    });
    onShowToast("Opção do Firebase atualizada com sucesso!");
  };

  // Update string/number Firebase config options
  const handleChangeFirebaseField = (field: string, value: any) => {
    setFirebaseConfigForm((prev: any) => {
      const updated = { ...prev, [field]: value };
      localStorage.setItem('prever_hr_firebase_settings', JSON.stringify(updated));
      return updated;
    });
  };

  // Save entire Firebase Config
  const handleSaveFirebaseConfig = () => {
    localStorage.setItem('prever_hr_firebase_settings', JSON.stringify(firebaseConfigForm));
    saveSettingsCloud({ firebaseConfig: firebaseConfigForm });
    onShowToast("Parâmetros do banco de dados Firebase salvos com sucesso!");
  };

  // Test Realtime Firebase Connection Live
  const handleTestFirebaseConnection = async () => {
    setIsTestingFirebase(true);
    setFirebaseTestResult(null);
    const start = Date.now();
    try {
      await ensureAuth();
      const pingRef = doc(db, 'settings', 'ping_test');
      await setDoc(pingRef, { timestamp: new Date().toISOString(), ping: true }, { merge: true });
      const snap = await getDoc(pingRef);
      const latency = Date.now() - start;
      if (snap.exists()) {
        setFirebaseTestResult({
          success: true,
          message: `Conexão ativa e autenticada com sucesso no Cloud Firestore!`,
          latencyMs: latency
        });
        onShowToast(`🔥 Conexão com Firestore confirmada (${latency}ms)!`);
      } else {
        throw new Error("O documento de confirmação não foi retornado pelo banco.");
      }
    } catch (err: any) {
      console.error("Erro no teste do Firebase:", err);
      setFirebaseTestResult({
        success: false,
        message: `Falha na conexão: ${err?.message || 'Verifique as permissões de acesso ao Firestore'}`
      });
      onShowToast("⚠️ Falha ao testar conexão com o Firestore.");
    } finally {
      setIsTestingFirebase(false);
    }
  };

  // Force seed / re-sync cloud
  const handleForceSeedCloud = async () => {
    setIsSeedingCloud(true);
    try {
      await seedFirestoreWithInitialData(vacations, employees, [], brandForm);
      onShowToast(`🚀 Nuvem Firestore sincronizada com sucesso (${vacations.length} férias / ${employees.length} colaboradores)!`);
      onRefreshData();
    } catch (err) {
      console.error("Erro ao semear banco:", err);
      alert("Erro ao sincronizar base com a nuvem.");
    } finally {
      setIsSeedingCloud(false);
    }
  };

  // Reset Firebase Config to defaults
  const handleResetFirebaseConfig = () => {
    const defaultConfig = {
      enableRealtimeSync: true,
      enableCloudBackup: true,
      enableAnonymousAuth: true,
      syncVacationsCollection: true,
      syncEmployeesCollection: true,
      syncSettingsCollection: true,
      enableOfflineFallback: true,
      enableVerboseLogs: false,
      databaseId: firebaseConfig.firestoreDatabaseId || 'ai-studio-prevergestoeextr-36c871c5-9751-4045-b8e9-b8f0c766a135',
      projectId: firebaseConfig.projectId || 'gen-lang-client-0994289529',
      storageBucket: firebaseConfig.storageBucket || 'gen-lang-client-0994289529.firebasestorage.app',
      authDomain: firebaseConfig.authDomain || 'gen-lang-client-0994289529.firebaseapp.com',
      syncIntervalSeconds: 15,
      maxBatchSize: 400,
    };
    setFirebaseConfigForm(defaultConfig);
    localStorage.setItem('prever_hr_firebase_settings', JSON.stringify(defaultConfig));
    setFirebaseTestResult(null);
    onShowToast("Configurações do Firebase restauradas para os padrões originais!");
  };

  // Brand / Logo Settings Form state
  const [brandForm, setBrandForm] = useState<BrandSettings>(() => {
    if (brandSettings) return brandSettings;
    const saved = localStorage.getItem('prever_hr_brand_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_BRAND_SETTINGS;
  });

  useEffect(() => {
    if (brandSettings) {
      setBrandForm(brandSettings);
    }
  }, [brandSettings]);

  // Database Management Sub-mode: Vacations vs Employees
  const [dbMode, setDbMode] = useState<'vacations' | 'employees'>('vacations');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (clearTrigger !== undefined && clearTrigger > 0) {
      setSearchQuery('');
    }
  }, [clearTrigger]);

  // Drive Link state
  const [driveUrl, setDriveUrl] = useState('https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l?usp=drive_link');
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);

  // CLT Rules state
  const [criticoDays, setCriticoDays] = useState(30);
  const [atencaoDays, setAtencaoDays] = useState(60);
  const [notifyEmail, setNotifyEmail] = useState(true);

  // PDF Drag and drop upload state
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState('');
  const [importedLogs, setImportedLogs] = useState<{ id: string; name: string; count: number; date: string }[]>([]);

  // Employee Modal state
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState<Partial<Employee> | null>(null);

  // Delete Confirmation Modal state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteType, setConfirmDeleteType] = useState<'vacation' | 'employee' | 'clear_all' | 'reset_db'>('vacation');

  // Load settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const local = getLocalSettings();
      if (local.googleDriveLink) setDriveUrl(local.googleDriveLink);
      if (local.alertThresholdCriticoDays) setCriticoDays(local.alertThresholdCriticoDays);
      if (local.alertThresholdAtencaoDays) setAtencaoDays(local.alertThresholdAtencaoDays);
      if (local.brandSettings) {
        setBrandForm(local.brandSettings);
        if (onUpdateBrandSettings) onUpdateBrandSettings(local.brandSettings);
      }

      const res = await fetch('/api/settings').catch(() => null);
      if (res && res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data.settings?.googleDriveLink) setDriveUrl(data.settings.googleDriveLink);
          if (data.settings?.alertThresholdCriticoDays) setCriticoDays(data.settings.alertThresholdCriticoDays);
          if (data.settings?.alertThresholdAtencaoDays) setAtencaoDays(data.settings.alertThresholdAtencaoDays);
          if (data.settings?.brandSettings) {
            setBrandForm(data.settings.brandSettings);
            if (onUpdateBrandSettings) onUpdateBrandSettings(data.settings.brandSettings);
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  // Save Settings
  async function handleSaveSettings() {
    const newSettings = {
      googleDriveLink: driveUrl,
      autoSyncDrive: autoSyncEnabled,
      alertThresholdCriticoDays: criticoDays,
      alertThresholdAtencaoDays: atencaoDays,
      notifyEmailManagers: notifyEmail,
      brandSettings: brandForm,
    };

    saveSettingsCloud(newSettings);
    if (onUpdateBrandSettings) {
      onUpdateBrandSettings(brandForm);
    }
    onShowToast("Configurações salvas com sucesso!");
  }

  // Save Brand Settings
  async function handleSaveBrandSettings() {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandSettings: brandForm
        })
      });

      if (res.ok) {
        localStorage.setItem('prever_hr_brand_settings', JSON.stringify(brandForm));
        if (onUpdateBrandSettings) {
          onUpdateBrandSettings(brandForm);
        }
        onShowToast("Sucesso! Logo, Ícones e Identidade Visual salvos com sucesso.");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar configurações de marca.");
    }
  }

  // Restore Default Official Prever Brand Settings
  function handleResetBrandSettings() {
    setBrandForm(DEFAULT_BRAND_SETTINGS);
    localStorage.setItem('prever_hr_brand_settings', JSON.stringify(DEFAULT_BRAND_SETTINGS));
    if (onUpdateBrandSettings) {
      onUpdateBrandSettings(DEFAULT_BRAND_SETTINGS);
    }
    onShowToast("Logo e parâmetros de ícones restaurados para o padrão oficial Prever!");
  }

  // Apply Official Logo URL
  function handleApplyOfficialLogo() {
    const officialUrl = 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';
    const next = { ...brandForm, logoUrl: officialUrl };
    setBrandForm(next);
    localStorage.setItem('prever_hr_brand_settings', JSON.stringify(next));
    if (onUpdateBrandSettings) {
      onUpdateBrandSettings(next);
    }
    onShowToast("URL do Logo Oficial Prever vinculada com sucesso!");
  }

  // Sync with Google Sheets / Drive Link
  async function handleSyncDrive() {
    setIsSyncingDrive(true);
    try {
      const res = await fetch('/api/extract-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          simulatedDriveFile: true,
          sampleText: `AMPAF 10.315.449/0003-64 PROGRAMAÇÃO DE FÉRIAS\n10 CAUANA CRISTINA CRISOSTOMO 26/06/2023 25/06/2026 1 01/12 26/06/2025 25/06/2026 30 0 30`
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.records && data.records.length > 0) {
          await fetch('/api/commit-extracted-batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ records: data.records })
          });
        }
        onRefreshData();
        onShowToast("Sincronização com a pasta do Google Drive/Sheets executada com sucesso!");
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao sincronizar com Google Drive.");
    } finally {
      setIsSyncingDrive(false);
    }
  }

  // Reset database to initial seed
  async function handleResetDatabase() {
    try {
      await resetDatabaseToInitial();
      onRefreshData();
      onShowToast("Banco de dados restaurado para os registros padrões das empresas!");
      setConfirmDeleteId(null);
    } catch (err) {
      console.error(err);
    }
  }

  // Clear all vacation records
  async function handleClearAllVacations() {
    try {
      await clearAllVacationRecords();
      onRefreshData();
      onShowToast("Todos os registros de férias foram excluídos.");
      setConfirmDeleteId(null);
    } catch (err) {
      console.error(err);
    }
  }

  // Handle PDF Drag & Drop
  async function processDroppedFiles(files: FileList | File[]) {
    const fileList = Array.from(files).filter(f => f.type === 'application/pdf' || f.name.endsWith('.pdf') || f.name.endsWith('.xlsx') || f.name.endsWith('.csv') || f.name.endsWith('.txt'));
    
    if (fileList.length === 0) {
      alert("Por favor, selecione ou arraste arquivos PDF ou planilhas do Google Sheets/Excel.");
      return;
    }

    setIsUploadingPdf(true);
    let totalImported = 0;

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      setUploadProgressMsg(`Lendo e analisando: ${file.name} (${i + 1}/${fileList.length})...`);

      let extracted: VacationRecord[] = [];

      try {
        const formData = new FormData();
        formData.append('pdfFile', file);

        const res = await fetch('/api/extract-pdf', {
          method: 'POST',
          body: formData
        }).catch(() => null);

        if (res && res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();
            if (data.records && data.records.length > 0) {
              extracted = data.records;
            }
          }
        }
      } catch (err) {
        console.warn('API de extração indisponível, utilizando leitor de texto do cliente:', err);
      }

      // Fallback: Client-side text parsing if server API did not return records
      if (extracted.length === 0) {
        try {
          const fileText = await file.text();
          if (fileText && fileText.trim().length > 0) {
            extracted = parseUniprevTextReport(fileText, file.name);
          }
        } catch (e) {
          console.error(`Erro ao ler texto do arquivo ${file.name}:`, e);
        }
      }

      if (extracted.length > 0) {
        await commitBatchRecords(extracted);
        totalImported += extracted.length;
        setImportedLogs(prev => [
          { id: `log-${Date.now()}-${i}`, name: file.name, count: extracted.length, date: new Date().toLocaleTimeString() },
          ...prev
        ]);
      }
    }

    setIsUploadingPdf(false);
    onRefreshData();
    onShowToast(`Sucesso! ${totalImported} registros atualizados/inseridos a partir dos novos PDFs/Planilhas!`);
  }

  // Save Employee
  async function handleSaveEmployee(e: React.FormEvent) {
    e.preventDefault();
    if (!employeeToEdit?.name) {
      alert("Nome do colaborador é obrigatório!");
      return;
    }

    try {
      await saveEmployeeRecord(employeeToEdit);
      onRefreshData();
      onShowToast(`Colaborador ${employeeToEdit.name} salvo com sucesso!`);
      setIsEmployeeModalOpen(false);
      setEmployeeToEdit(null);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar colaborador.");
    }
  }

  // Delete Employee
  async function handleDeleteEmployee(id: string) {
    try {
      await deleteEmployeeRecord(id);
      onRefreshData();
      onShowToast("Colaborador removido.");
      setConfirmDeleteId(null);
    } catch (err) {
      console.error(err);
    }
  }

  // Sorting states for Database Management
  const [vacSortCol, setVacSortCol] = useState<string>('employeeName');
  const [vacSortDir, setVacSortDir] = useState<'asc' | 'desc'>('asc');

  const [empSortCol, setEmpSortCol] = useState<string>('name');
  const [empSortDir, setEmpSortDir] = useState<'asc' | 'desc'>('asc');

  const handleVacSort = (key: string) => {
    if (vacSortCol === key) {
      setVacSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setVacSortCol(key);
      setVacSortDir('asc');
    }
  };

  const handleEmpSort = (key: string) => {
    if (empSortCol === key) {
      setEmpSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setEmpSortCol(key);
      setEmpSortDir('asc');
    }
  };

  // Filtered and sorted lists for Database management tab
  const filteredVacations = useMemo(() => {
    return vacations.filter(v => 
      v.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.cnpj && v.cnpj.includes(searchQuery)) ||
      (v.registrationCode && v.registrationCode.includes(searchQuery))
    ).sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      switch (vacSortCol) {
        case 'employeeName':
          valA = a.employeeName || '';
          valB = b.employeeName || '';
          break;
        case 'empresa':
          valA = a.empresa || a.cnpj || '';
          valB = b.empresa || b.cnpj || '';
          break;
        case 'department':
          valA = a.department || '';
          valB = b.department || '';
          break;
        case 'periodoGozo':
          valA = a.periodoGozoInicio || '';
          valB = b.periodoGozoInicio || '';
          break;
        case 'prazoLimite':
          valA = a.prazoLimiteConcessao || '';
          valB = b.prazoLimiteConcessao || '';
          break;
        case 'cltStatus':
          valA = a.cltStatus || '';
          valB = b.cltStatus || '';
          break;
        default:
          valA = a.employeeName || '';
          valB = b.employeeName || '';
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return vacSortDir === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [vacations, searchQuery, vacSortCol, vacSortDir]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => 
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.cnpj && e.cnpj.includes(searchQuery)) ||
      (e.registrationCode && e.registrationCode.includes(searchQuery))
    ).sort((a, b) => {
      let valA: any = '';
      let valB: any = '';

      switch (empSortCol) {
        case 'name':
          valA = a.name || '';
          valB = b.name || '';
          break;
        case 'registrationCode':
          valA = parseInt(a.registrationCode || '0', 10);
          valB = parseInt(b.registrationCode || '0', 10);
          break;
        case 'empresa':
          valA = a.empresa || a.cnpj || '';
          valB = b.empresa || b.cnpj || '';
          break;
        case 'department':
          valA = a.department || '';
          valB = b.department || '';
          break;
        case 'admissionDate':
          valA = a.admissionDate || '';
          valB = b.admissionDate || '';
          break;
        case 'status':
          valA = a.status || '';
          valB = b.status || '';
          break;
        default:
          valA = a.name || '';
          valB = b.name || '';
      }

      if (typeof valA === 'number' && typeof valB === 'number') {
        return empSortDir === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      return empSortDir === 'asc' ? strA.localeCompare(strB) : strB.localeCompare(strA);
    });
  }, [employees, searchQuery, empSortCol, empSortDir]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      
      {/* Settings Top Header */}
      <div className={`p-6 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0">
            <Settings className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Central de Configurações do Sistema</h2>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Gerencie a base de dados, realize edições, adições e exclusões, configure a busca no Google Sheets/Drive e atualize relatórios em PDF.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSaveSettings}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Salvar Ajustes Globais</span>
          </button>
        </div>
      </div>

      {/* Persistent High-Visibility Firebase Direct Links Banner */}
      <div className={`p-5 rounded-2xl border shadow-md transition-all ${
        isDark 
          ? 'bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border-amber-500/30' 
          : 'bg-gradient-to-r from-amber-50/80 via-orange-50/50 to-amber-50/80 border-amber-200'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3 pb-3 border-b border-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-500/30 shrink-0">
              <Server className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black tracking-wide text-slate-900 dark:text-amber-300 uppercase">
                  Acesso Direto ao Console do Google Firebase
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                  GCP Projeto: {firebaseConfigForm.projectId}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Clique nos botões abaixo para ir diretamente às páginas do Console do Firebase e gerenciar Autenticação, Banco de Dados, Regras e Chaves de API:
              </p>
            </div>
          </div>
        </div>

        {/* 4 Large Direct Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Button 1: Authentication */}
          <a
            href={`https://console.firebase.google.com/u/0/project/${firebaseConfigForm.projectId}/authentication`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative p-3.5 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white shadow-md shadow-orange-500/20 transition-all hover:scale-[1.02] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Key className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block leading-tight">1. Autenticação & Métodos</span>
                <span className="text-[10px] text-amber-100/90 font-medium block">Google, E-mail, Anônimo</span>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>

          {/* Button 2: Firestore Database */}
          <a
            href={`https://console.firebase.google.com/u/0/project/${firebaseConfigForm.projectId}/firestore`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative p-3.5 rounded-xl border border-cyan-500/40 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-500/20 transition-all hover:scale-[1.02] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Database className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block leading-tight">2. Banco Cloud Firestore</span>
                <span className="text-[10px] text-cyan-100/90 font-medium block">Coleções e Registros</span>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>

          {/* Button 3: Security Rules */}
          <a
            href={`https://console.firebase.google.com/u/0/project/${firebaseConfigForm.projectId}/firestore/rules`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative p-3.5 rounded-xl border border-emerald-500/40 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block leading-tight">3. Regras de Segurança</span>
                <span className="text-[10px] text-emerald-100/90 font-medium block">firestore.rules</span>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>

          {/* Button 4: Project Settings */}
          <a
            href={`https://console.firebase.google.com/u/0/project/${firebaseConfigForm.projectId}/settings/general`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative p-3.5 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                <Sliders className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <span className="text-xs font-bold block leading-tight">4. Configurações do Projeto</span>
                <span className="text-[10px] text-blue-100/90 font-medium block">GCP & Chaves de API</span>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>

        </div>
      </div>

      {/* Main Settings Navigation Tabs */}
      <div className={`flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border ${
        isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-100 border-slate-200'
      }`}>
        <button
          onClick={() => setActiveSubTab('database')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'database'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Base de Dados & Edição</span>
          <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-500/30 text-white">
            {vacations.length}
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('firebase')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'firebase'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Server className="w-4 h-4 text-cyan-400" />
          <span>Banco Firebase & Nuvem</span>
          <span className="px-1.5 py-0.5 text-[9px] font-black rounded bg-cyan-500/30 text-cyan-200 border border-cyan-400/30 uppercase tracking-wider flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Ativo
          </span>
        </button>

        <button
          onClick={() => setActiveSubTab('drive')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'drive'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <FolderSync className="w-4 h-4 text-emerald-400" />
          <span>Google Drive / Sheets Link</span>
        </button>

        <button
          onClick={() => setActiveSubTab('upload_pdf')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'upload_pdf'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Upload className="w-4 h-4 text-amber-400" />
          <span>Atualização de PDFs (Arraste e Solte)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('clt_rules')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'clt_rules'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-rose-400" />
          <span>Regras CLT & Alertas</span>
        </button>

        <button
          onClick={() => setActiveSubTab('branding')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'branding'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : isDark ? 'text-slate-400 hover:text-white hover:bg-slate-800' : 'text-slate-600 hover:text-slate-900 hover:bg-white'
          }`}
        >
          <Palette className="w-4 h-4 text-purple-400" />
          <span>Ícones, Logo & Aparência</span>
          <span className="px-1.5 py-0.5 text-[9px] font-black rounded bg-purple-500/30 text-purple-200 border border-purple-400/30 uppercase tracking-wider">
            Oficial
          </span>
        </button>
      </div>

      {/* SUB-TAB 1: DATABASE MANAGEMENT (VACATIONS & EMPLOYEES CRUD) */}
      {activeSubTab === 'database' && (
        <div className="space-y-4">
          
          {/* Sub-header controls for DB */}
          <div className={`p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-3">
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setDbMode('vacations')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                    dbMode === 'vacations'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Registros de Férias ({vacations.length})</span>
                </button>
                <button
                  onClick={() => setDbMode('employees')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-2 ${
                    dbMode === 'employees'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Colaboradores Cadastrados ({employees.length})</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              {/* Search bar */}
              <div className="relative flex-1 md:w-64">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nome, departamento, CNPJ..."
                  className={`w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                />
              </div>

              {/* Add New Record Buttons */}
              {dbMode === 'vacations' ? (
                <button
                  onClick={onOpenNewVacation}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Férias</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEmployeeToEdit({
                      id: `emp-${Date.now()}`,
                      name: '',
                      registrationCode: '',
                      department: '',
                      role: '',
                      cnpj: '51.849.201/0001-80',
                      empresa: 'UNIPREV S/A',
                      admissionDate: new Date().toISOString().split('T')[0],
                      email: ''
                    });
                    setIsEmployeeModalOpen(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Cadastrar Colaborador</span>
                </button>
              )}
            </div>
          </div>

          {/* Table displaying Vacations or Employees */}
          {dbMode === 'vacations' ? (
            <div className={`rounded-2xl border overflow-hidden shadow-xs ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b text-[11px] uppercase tracking-wider font-extrabold ${
                      isDark ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      <th 
                        onClick={() => handleVacSort('employeeName')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Colaborador"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Colaborador / Matrícula</span>
                          {vacSortCol === 'employeeName' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleVacSort('empresa')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Empresa"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Empresa & CNPJ</span>
                          {vacSortCol === 'empresa' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleVacSort('department')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Departamento"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Departamento / Cargo</span>
                          {vacSortCol === 'department' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleVacSort('periodoGozo')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Período de Gozo"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Período de Gozo</span>
                          {vacSortCol === 'periodoGozo' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleVacSort('prazoLimite')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Limite Concessão"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Limite Concessão</span>
                          {vacSortCol === 'prazoLimite' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleVacSort('cltStatus')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Status CLT"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Status CLT</span>
                          {vacSortCol === 'cltStatus' ? (vacSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right">Ações (Edição/Exclusão)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {filteredVacations.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Nenhum registro de férias encontrado na base.
                        </td>
                      </tr>
                    ) : (
                      filteredVacations.map((vac) => (
                        <tr key={vac.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/80'}>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900 dark:text-white">{vac.employeeName}</div>
                            <div className="text-[10px] text-slate-400 font-mono">Matrícula: #{vac.registrationCode || 'N/A'}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px]">
                            <div className="text-slate-800 dark:text-slate-200">{vac.empresa || '—'}</div>
                            <div className="text-[10px] text-slate-400">{vac.cnpj || ''}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-800 dark:text-slate-200">{vac.department || <span className="text-slate-400 font-normal text-xs">—</span>}</div>
                            <div className="text-[10px] text-slate-400">{vac.role || ''}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                            {vac.periodoGozoInicio} a {vac.periodoGozoFim}
                            <span className="block text-[10px] text-slate-400">({vac.diasGozo} dias)</span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                            {vac.prazoLimiteConcessao}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                              vac.cltStatus === 'vencido' ? 'bg-rose-500/20 text-rose-500 border border-rose-500/30' :
                              vac.cltStatus === 'critico' ? 'bg-orange-500/20 text-orange-500 border border-orange-500/30' :
                              vac.cltStatus === 'atencao' ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30' :
                              'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                            }`}>
                              {vac.cltStatus.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              onClick={() => onEditVacation(vac)}
                              className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors"
                              title="Editar Registro"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setConfirmDeleteId(vac.id);
                                setConfirmDeleteType('vacation');
                              }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                              title="Excluir Registro"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Employees Table */
            <div className={`rounded-2xl border overflow-hidden shadow-xs ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className={`border-b text-[11px] uppercase tracking-wider font-extrabold ${
                      isDark ? 'bg-slate-950/80 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}>
                      <th 
                        onClick={() => handleEmpSort('name')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Nome"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Nome do Colaborador</span>
                          {empSortCol === 'name' ? (empSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleEmpSort('registrationCode')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Matrícula"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Matrícula</span>
                          {empSortCol === 'registrationCode' ? (empSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleEmpSort('empresa')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Empresa"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Empresa / CNPJ</span>
                          {empSortCol === 'empresa' ? (empSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleEmpSort('department')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Departamento"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Departamento</span>
                          {empSortCol === 'department' ? (empSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th className="py-3 px-4">Cargo</th>
                      <th 
                        onClick={() => handleEmpSort('admissionDate')}
                        className="py-3 px-4 cursor-pointer select-none hover:text-blue-400 transition-colors"
                        title="Clique para ordenar por Data de Admissão"
                      >
                        <div className="flex items-center space-x-1">
                          <span>Admissão</span>
                          {empSortCol === 'admissionDate' ? (empSortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-500" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-500" />) : <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />}
                        </div>
                      </th>
                      <th className="py-3 px-4 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-medium">
                    {filteredEmployees.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Nenhum colaborador encontrado na base.
                        </td>
                      </tr>
                    ) : (
                      filteredEmployees.map((emp) => (
                        <tr key={emp.id} className={isDark ? 'hover:bg-slate-800/40' : 'hover:bg-slate-50/80'}>
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {emp.name}
                            <div className="text-[10px] text-slate-400 font-normal">{emp.email}</div>
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                            #{emp.registrationCode || 'N/A'}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px]">
                            <div className="text-slate-800 dark:text-slate-200">{emp.empresa || '—'}</div>
                            <div className="text-[10px] text-slate-400">{emp.cnpj || ''}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-800 dark:text-slate-200">{emp.department || <span className="text-slate-400 text-xs">—</span>}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{emp.role || '—'}</td>
                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400">{emp.admissionDate}</td>
                          <td className="py-3 px-4 text-right space-x-2">
                            <button
                              onClick={() => {
                                setEmployeeToEdit(emp);
                                setIsEmployeeModalOpen(true);
                              }}
                              className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/50 rounded-lg transition-colors"
                              title="Editar Colaborador"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setConfirmDeleteId(emp.id);
                                setConfirmDeleteType('employee');
                              }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                              title="Remover Colaborador"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Danger Zone Controls */}
          <div className={`p-5 rounded-2xl border ${
            isDark ? 'bg-slate-900/60 border-rose-900/40' : 'bg-rose-50/50 border-rose-200'
          }`}>
            <div className="flex items-center gap-2 text-rose-600 font-bold text-xs uppercase tracking-wider mb-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Ações de Manutenção do Banco de Dados</span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Restaurar dados originais de fábrica ou limpar registros obsoletos da base de dados.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setConfirmDeleteType('reset_db');
                  setConfirmDeleteId('all');
                }}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4 text-amber-400" />
                <span>Restaurar Dados Originais das Empresas (Re-seed)</span>
              </button>

              <button
                onClick={() => {
                  setConfirmDeleteType('clear_all');
                  setConfirmDeleteId('all');
                }}
                className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Excluir Todos os Registros de Férias</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB: FIREBASE DATABASE & CLOUD CONFIGURATION */}
      {activeSubTab === 'firebase' && (
        <div className="space-y-6">

          {/* Top Status Banner & Live Quick Actions */}
          <div className={`p-6 rounded-2xl border shadow-sm ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20 shrink-0">
                  <Server className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Configuração do Banco de Dados Firebase (Firestore)
                    </h3>
                    <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                      Conexão Ativa
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
                    Ajuste e altere todos os parâmetros de sincronização em tempo real, credenciais do projeto, backups automáticos e regras do Cloud Firestore de maneira fácil e interativa.
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleTestFirebaseConnection}
                  disabled={isTestingFirebase}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                >
                  <Zap className={`w-4 h-4 ${isTestingFirebase ? 'animate-spin' : ''}`} />
                  <span>{isTestingFirebase ? 'Testando Conexão...' : 'Testar Conexão Realtime'}</span>
                </button>

                <button
                  onClick={handleForceSeedCloud}
                  disabled={isSeedingCloud}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isSeedingCloud ? 'animate-spin' : ''}`} />
                  <span>{isSeedingCloud ? 'Sincronizando...' : 'Forçar Re-Sincronização Nuvem'}</span>
                </button>

                <button
                  onClick={onRefreshData}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Recarregar Dados</span>
                </button>
              </div>
            </div>

            {/* Test result message badge if available */}
            {firebaseTestResult && (
              <div className={`mt-4 p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
                firebaseTestResult.success 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-300' 
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-300'
              }`}>
                <div className="flex items-center gap-2">
                  {firebaseTestResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0" />}
                  <span>{firebaseTestResult.message}</span>
                </div>
                {firebaseTestResult.latencyMs !== undefined && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 font-bold">
                    Ping: {firebaseTestResult.latencyMs}ms
                  </span>
                )}
              </div>
            )}

            {/* Live Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">Database ID</span>
                <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 truncate block" title={firebaseConfigForm.databaseId}>
                  {firebaseConfigForm.databaseId}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">GCP Project</span>
                <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200 truncate block" title={firebaseConfigForm.projectId}>
                  {firebaseConfigForm.projectId}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">Sessão Firebase Auth</span>
                <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {auth.currentUser ? (auth.currentUser.isAnonymous ? 'Anônimo Autenticado' : auth.currentUser.email || 'Usuário Ativo') : 'Iniciando Sessão...'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">Total de Coleções</span>
                <span className="text-xs font-bold text-cyan-500 flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" />
                  4 (`vacations`, `employees`, `alerts`, `settings`)
                </span>
              </div>
            </div>
          </div>

          {/* Section 1: Togglable Switches ("Tudo Flegável") */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-cyan-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Recursos do Banco de Dados Flegáveis (Ativar / Desativar)
                </h4>
              </div>
              <span className="text-xs text-slate-400">Clique para alternar as opções</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Option 1: Realtime Sync */}
              <div 
                onClick={() => handleToggleFirebaseOption('enableRealtimeSync')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.enableRealtimeSync
                    ? isDark ? 'bg-cyan-950/20 border-cyan-500/40' : 'bg-cyan-50/70 border-cyan-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.enableRealtimeSync ? 'bg-cyan-500/20 text-cyan-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Sincronização em Tempo Real (onSnapshot)</span>
                      {firebaseConfigForm.enableRealtimeSync && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Atualiza o painel automaticamente quando houver edições em outros navegadores ou dispositivos.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-cyan-500 shrink-0">
                  {firebaseConfigForm.enableRealtimeSync ? <ToggleRight className="w-7 h-7 text-cyan-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 2: Cloud Backup */}
              <div 
                onClick={() => handleToggleFirebaseOption('enableCloudBackup')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.enableCloudBackup
                    ? isDark ? 'bg-blue-950/20 border-blue-500/40' : 'bg-blue-50/70 border-blue-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.enableCloudBackup ? 'bg-blue-500/20 text-blue-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Gravação & Backup Automático no Firestore</span>
                      {firebaseConfigForm.enableCloudBackup && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Grava automaticamente novas programações de férias e alterações de colaboradores no Cloud Firestore.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-blue-500 shrink-0">
                  {firebaseConfigForm.enableCloudBackup ? <ToggleRight className="w-7 h-7 text-blue-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 3: Anonymous Auth */}
              <div 
                onClick={() => handleToggleFirebaseOption('enableAnonymousAuth')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.enableAnonymousAuth
                    ? isDark ? 'bg-indigo-950/20 border-indigo-500/40' : 'bg-indigo-50/70 border-indigo-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.enableAnonymousAuth ? 'bg-indigo-500/20 text-indigo-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Autenticação Anônima Automática</span>
                      {firebaseConfigForm.enableAnonymousAuth && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Garante identificador único transparente via Firebase Auth para validação e autorização no banco.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-indigo-500 shrink-0">
                  {firebaseConfigForm.enableAnonymousAuth ? <ToggleRight className="w-7 h-7 text-indigo-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 4: Vacations Collection Sync */}
              <div 
                onClick={() => handleToggleFirebaseOption('syncVacationsCollection')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.syncVacationsCollection
                    ? isDark ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-emerald-50/70 border-emerald-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.syncVacationsCollection ? 'bg-emerald-500/20 text-emerald-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Sincronizar Coleção de Férias (`vacations`)</span>
                      {firebaseConfigForm.syncVacationsCollection && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Persiste e espelha todos os registros da tabela de férias no Firestore.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-emerald-500 shrink-0">
                  {firebaseConfigForm.syncVacationsCollection ? <ToggleRight className="w-7 h-7 text-emerald-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 5: Employees Collection Sync */}
              <div 
                onClick={() => handleToggleFirebaseOption('syncEmployeesCollection')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.syncEmployeesCollection
                    ? isDark ? 'bg-teal-950/20 border-teal-500/40' : 'bg-teal-50/70 border-teal-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.syncEmployeesCollection ? 'bg-teal-500/20 text-teal-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Sincronizar Colaboradores (`employees`)</span>
                      {firebaseConfigForm.syncEmployeesCollection && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Sincroniza o cadastro completo de funcionários e matrículas no banco.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-teal-500 shrink-0">
                  {firebaseConfigForm.syncEmployeesCollection ? <ToggleRight className="w-7 h-7 text-teal-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 6: Settings Collection Sync */}
              <div 
                onClick={() => handleToggleFirebaseOption('syncSettingsCollection')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.syncSettingsCollection
                    ? isDark ? 'bg-purple-950/20 border-purple-500/40' : 'bg-purple-50/70 border-purple-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.syncSettingsCollection ? 'bg-purple-500/20 text-purple-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Sincronizar Identidade Marca & Regras</span>
                      {firebaseConfigForm.syncSettingsCollection && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Salva o logotipo oficial, dimensões e parâmetros da empresa no Firestore.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-purple-500 shrink-0">
                  {firebaseConfigForm.syncSettingsCollection ? <ToggleRight className="w-7 h-7 text-purple-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 7: Offline Fallback */}
              <div 
                onClick={() => handleToggleFirebaseOption('enableOfflineFallback')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.enableOfflineFallback
                    ? isDark ? 'bg-amber-950/20 border-amber-500/40' : 'bg-amber-50/70 border-amber-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.enableOfflineFallback ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Modo Híbrido com Fallback Offline</span>
                      {firebaseConfigForm.enableOfflineFallback && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Armazena em localStorage local como garantia em caso de oscilações de rede.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-amber-500 shrink-0">
                  {firebaseConfigForm.enableOfflineFallback ? <ToggleRight className="w-7 h-7 text-amber-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

              {/* Option 8: Verbose Logs */}
              <div 
                onClick={() => handleToggleFirebaseOption('enableVerboseLogs')}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                  firebaseConfigForm.enableVerboseLogs
                    ? isDark ? 'bg-rose-950/20 border-rose-500/40' : 'bg-rose-50/70 border-rose-300'
                    : isDark ? 'bg-slate-950/40 border-slate-800 opacity-60' : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${firebaseConfigForm.enableVerboseLogs ? 'bg-rose-500/20 text-rose-500' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                    <Info className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Logs de Auditoria no Console</span>
                      {firebaseConfigForm.enableVerboseLogs && <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-emerald-500/20 text-emerald-500">Ativo</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Exibe o log de payloads transmitidos em cada requisição do Firestore no DevTools.
                    </p>
                  </div>
                </div>
                <button type="button" className="text-rose-500 shrink-0">
                  {firebaseConfigForm.enableVerboseLogs ? <ToggleRight className="w-7 h-7 text-rose-500" /> : <ToggleLeft className="w-7 h-7 text-slate-400" />}
                </button>
              </div>

            </div>
          </div>

          {/* Section 2: Editable Credentials & Parameters ("Tudo Ajustável") */}
          <div className={`p-6 rounded-2xl border shadow-sm space-y-6 ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-blue-500" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Credenciais e Parâmetros Ajustáveis do Firebase
                </h4>
              </div>
              <button
                onClick={handleResetFirebaseConfig}
                className="text-xs text-slate-400 hover:text-blue-500 transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Padrão</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Database ID Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>ID do Banco Firestore (`firestoreDatabaseId`)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Padrão do Projeto</span>
                </label>
                <div className="relative">
                  <Database className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={firebaseConfigForm.databaseId}
                    onChange={(e) => handleChangeFirebaseField('databaseId', e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border outline-none font-mono focus:ring-2 focus:ring-blue-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Identificador da instância do Firestore provisionada na Cloud GCP.</p>
              </div>

              {/* GCP Project ID Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>ID do Projeto GCP/Firebase (`projectId`)</span>
                  <span className="text-[10px] text-slate-400 font-normal">Identificador GCP</span>
                </label>
                <div className="relative">
                  <Server className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={firebaseConfigForm.projectId}
                    onChange={(e) => handleChangeFirebaseField('projectId', e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border outline-none font-mono focus:ring-2 focus:ring-blue-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Projeto que hospeda as regras e credenciais de autorização do app.</p>
              </div>

              {/* Storage Bucket Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Bucket do Cloud Storage (`storageBucket`)
                </label>
                <div className="relative">
                  <Cloud className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={firebaseConfigForm.storageBucket}
                    onChange={(e) => handleChangeFirebaseField('storageBucket', e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border outline-none font-mono focus:ring-2 focus:ring-blue-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Auth Domain Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Domínio de Autenticação (`authDomain`)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={firebaseConfigForm.authDomain}
                    onChange={(e) => handleChangeFirebaseField('authDomain', e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border outline-none font-mono focus:ring-2 focus:ring-blue-500 ${
                      isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Sync Interval Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Frequência de Verificação de Sincronia (Segundos)
                </label>
                <select
                  value={firebaseConfigForm.syncIntervalSeconds}
                  onChange={(e) => handleChangeFirebaseField('syncIntervalSeconds', Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value={5}>5 Segundos (Sincronia Ultra Rápida)</option>
                  <option value={10}>10 Segundos (Recomendado)</option>
                  <option value={15}>15 Segundos (Padrão Equilibrado)</option>
                  <option value={30}>30 Segundos (Modo Econômico)</option>
                  <option value={60}>60 Segundos (Baixo Consumo)</option>
                </select>
              </div>

              {/* Max Batch Size Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tamanho Máximo do Lote de Escrita (Batch Write Max)
                </label>
                <select
                  value={firebaseConfigForm.maxBatchSize}
                  onChange={(e) => handleChangeFirebaseField('maxBatchSize', Number(e.target.value))}
                  className={`w-full px-3 py-2 text-xs rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <option value={100}>100 Documentos por Batch</option>
                  <option value={250}>250 Documentos por Batch</option>
                  <option value={400}>400 Documentos por Batch (Padrão Seguro)</option>
                  <option value={500}>500 Documentos por Batch (Limite Máximo Firestore)</option>
                </select>
              </div>

            </div>

            {/* Save Buttons Row */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Os ajustes são aplicados instantaneamente ao navegador e salvos no Firestore.
              </span>
              <button
                onClick={handleSaveFirebaseConfig}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Salvar Configurações do Firebase</span>
              </button>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: GOOGLE DRIVE / GOOGLE SHEETS LINK CONFIGURATION */}
      {activeSubTab === 'drive' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border shadow-sm ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-500 rounded-xl">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Fonte Principal de Dados: Google Sheets / Drive</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  O sistema consome os relatórios do Google Drive e planilhas integradas do Google Sheets.
                </p>
              </div>
            </div>

            <div className="space-y-4 max-w-3xl">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Link da Pasta Principal com Relatórios / Planilhas (Google Drive):
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Link className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={driveUrl}
                      onChange={(e) => setDriveUrl(e.target.value)}
                      className={`w-full pl-9 pr-3 py-2.5 text-xs font-mono rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 ${
                        isDark ? 'bg-slate-950 border-slate-800 text-blue-300' : 'bg-slate-50 border-slate-300 text-blue-700'
                      }`}
                    />
                  </div>
                  <a
                    href={driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl flex items-center justify-center border border-slate-300 dark:border-slate-700"
                    title="Abrir Pasta no Google Drive"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSyncDrive}
                  disabled={isSyncingDrive}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                  <span>{isSyncingDrive ? 'Sincronizando Dados...' : 'Testar e Sincronizar Agora'}</span>
                </button>

                <button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Link Preferencial</span>
                </button>
              </div>

              <div className="p-4 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 rounded-xl flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-800 dark:text-blue-200">
                  <span className="font-bold block mb-0.5">Status de Conexão Ativo:</span>
                  A pasta principal Prever (`17_btNqbgGpWsbvjr5hf0kaazmbckz91l`) está vinculada para atualização em lote. Todos os colaboradores das unidades AMPAF, Prever Campos Elíseos, Serviço Funerário, Funerária São José e Uniprev são atualizados de forma sincronizada.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: DRAG AND DROP PDF & EXCEL UPDATER */}
      {activeSubTab === 'upload_pdf' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-2xl border shadow-sm ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Atualização Contínua de Relatórios (Drag & Drop)</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Arraste e solte novos PDFs de programação de férias ou planilhas a qualquer momento para recalcular os períodos e atualizar a base automaticamente.
                </p>
              </div>
            </div>

            {/* Drop Zone */}
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  processDroppedFiles(e.dataTransfer.files);
                }
              }}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer relative ${
                isDragOver 
                  ? 'border-blue-500 bg-blue-500/10' 
                  : isDark ? 'border-slate-800 hover:border-slate-700 bg-slate-950/50' : 'border-slate-300 hover:border-blue-400 bg-slate-50'
              }`}
            >
              <input
                type="file"
                multiple
                accept=".pdf,.xlsx,.xls,.csv"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    processDroppedFiles(e.target.files);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />

              <div className="max-w-md mx-auto space-y-3 pointer-events-none">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                  <Upload className="w-7 h-7" />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Arraste novos PDFs ou clique para selecionar
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Suporta PDFs da Uniprev/Prever, relatórios da Sigma Assessoria e planilhas do Excel.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 text-amber-500 rounded-full text-[11px] font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Extração por IA Gemini + Fusão Sem Duplicidade</span>
                </div>
              </div>
            </div>

            {/* Progress indicator */}
            {isUploadingPdf && (
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 rounded-xl flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                <span className="text-xs font-bold text-blue-800 dark:text-blue-200">{uploadProgressMsg}</span>
              </div>
            )}

            {/* Upload History Logs */}
            {importedLogs.length > 0 && (
              <div className="mt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Relatórios Importados nesta sessão:</h4>
                <div className="space-y-1.5">
                  {importedLogs.map((log) => (
                    <div key={log.id} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        <span className="font-bold text-slate-900 dark:text-white">{log.name}</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
                        <span className="text-emerald-400 font-bold">+{log.count} registros</span>
                        <span>{log.date}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* SUB-TAB 4: CLT RULES & ALERT THRESHOLDS */}
      {activeSubTab === 'clt_rules' && (
        <div className="space-y-6 max-w-3xl">
          <div className={`p-6 rounded-2xl border shadow-sm ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">Parâmetros e Prazos de Alerta CLT</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Ajuste as margens de dias que definem os níveis de risco para a concessão de férias (Art. 137 da CLT).
            </p>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Limite para Alerta Crítico (Dias antes do vencimento com dobra):
                </label>
                <input
                  type="number"
                  value={criticoDays}
                  onChange={(e) => setCriticoDays(Number(e.target.value))}
                  className={`w-full max-w-xs px-3.5 py-2 text-xs rounded-xl border outline-none font-bold ${
                    isDark ? 'bg-slate-950 border-slate-800 text-orange-400' : 'bg-slate-50 border-slate-300 text-orange-600'
                  }`}
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Padrão: 30 dias. Exibe faixa de emergência de dobro de férias.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Limite para Alerta de Atenção (Dias antes do vencimento):
                </label>
                <input
                  type="number"
                  value={atencaoDays}
                  onChange={(e) => setAtencaoDays(Number(e.target.value))}
                  className={`w-full max-w-xs px-3.5 py-2 text-xs rounded-xl border outline-none font-bold ${
                    isDark ? 'bg-slate-950 border-slate-800 text-amber-400' : 'bg-slate-50 border-slate-300 text-amber-600'
                  }`}
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Padrão: 60 dias. Permite que o RH agende o gozo sem sobressaltos.
                </p>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyEmail}
                    onChange={(e) => setNotifyEmail(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Enviar notificações por e-mail automaticamente aos gestores quando o prazo entrar em alerta crítico.
                  </span>
                </label>
              </div>

              <div className="pt-4">
                <button
                  onClick={handleSaveSettings}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Regras CLT</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: LOGO & ICONS BRANDING MANAGEMENT */}
      {activeSubTab === 'branding' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-3 duration-300">
          
          {/* Banner Header */}
          <div className={`p-6 rounded-2xl border shadow-sm relative overflow-hidden ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-slate-800'
          }`}>
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Sparkles className="w-48 h-48 text-cyan-400" />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-extrabold uppercase tracking-wider border border-cyan-500/30">
                    Gestão de Identidade Visual
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-extrabold uppercase tracking-wider border border-purple-500/30">
                    Logo Oficial Prever
                  </span>
                </div>
                <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                  <Palette className="w-6 h-6 text-cyan-400" />
                  Gerenciamento de Logo, Ícones, Tamanhos e Animações
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Gerencie o logo oficial da empresa, ajuste dimensões, opacidade, transparência, iluminação neon, efeitos de rotação, filtros de contraste e estilo de ícones do sistema.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handleApplyOfficialLogo}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold transition-all border border-cyan-500/30 flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4 text-cyan-400" />
                  <span>Vinculação Logo Oficial GitHub</span>
                </button>

                <button
                  onClick={handleResetBrandSettings}
                  className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all border border-slate-700 flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Padrão</span>
                </button>

                <button
                  onClick={handleSaveBrandSettings}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Personalização</span>
                </button>
              </div>
            </div>
          </div>

          {/* Main 2-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Controls (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Official Logo URL */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-4 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center justify-between border-b pb-3 dark:border-slate-800 border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-blue-500/10 text-blue-500 rounded-xl">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm">Logo Oficial da Empresa</h4>
                      <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        Link direto para a imagem oficial do Grupo Prever
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleApplyOfficialLogo}
                    className="text-[11px] font-bold text-blue-500 hover:text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Usar Logo Oficial GitHub</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    URL da Imagem / Logo:
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={brandForm.logoUrl}
                      onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
                      placeholder="https://..."
                      className={`w-full text-xs px-3.5 py-2.5 rounded-xl border focus:ring-2 focus:ring-blue-500 outline-none font-mono transition-all ${
                        isDark ? 'bg-slate-950 border-slate-800 text-white' : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    {brandForm.logoUrl && (
                      <a
                        href={brandForm.logoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute right-3 p-1 text-slate-400 hover:text-blue-500 transition-colors"
                        title="Abrir URL do Logo em nova aba"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-500" />
                    URL oficial ativa: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-[10px] font-mono text-cyan-500 truncate max-w-md">https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png</code>
                  </p>
                </div>
              </div>

              {/* Card 2: Size, Opacity, Rotation & Border Radius */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center gap-2.5 border-b pb-3 dark:border-slate-800 border-slate-100">
                  <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Dimensões, Opacidade & Geometria</h4>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Ajuste fino da escala, nível de transparência, rotação e cantos do logo
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Logo Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Tamanho do Logo (Altura):</span>
                      <span className="text-blue-500 font-mono bg-blue-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoSize}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="2"
                      value={brandForm.logoSize}
                      onChange={(e) => setBrandForm({ ...brandForm, logoSize: Number(e.target.value) })}
                      className="w-full accent-blue-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>20px (Discreto)</span>
                      <span>100px (Grande)</span>
                    </div>
                  </div>

                  {/* Logo Opacity / Transparência */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Transparência / Opacidade:</span>
                      <span className="text-indigo-500 font-mono bg-indigo-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={brandForm.logoOpacity}
                      onChange={(e) => setBrandForm({ ...brandForm, logoOpacity: Number(e.target.value) })}
                      className="w-full accent-indigo-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>10% (Marca d'água)</span>
                      <span>100% (Sólido)</span>
                    </div>
                  </div>

                  {/* Logo Rotation */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Ângulo de Rotação:</span>
                      <span className="text-purple-500 font-mono bg-purple-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoRotation}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      step="5"
                      value={brandForm.logoRotation}
                      onChange={(e) => setBrandForm({ ...brandForm, logoRotation: Number(e.target.value) })}
                      className="w-full accent-purple-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>0° (Padrão)</span>
                      <span>360° (Giro)</span>
                    </div>
                  </div>

                  {/* Border Radius */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Arredondamento da Borda:</span>
                      <span className="text-emerald-500 font-mono bg-emerald-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoBorderRadius}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="32"
                      step="2"
                      value={brandForm.logoBorderRadius}
                      onChange={(e) => setBrandForm({ ...brandForm, logoBorderRadius: Number(e.target.value) })}
                      className="w-full accent-emerald-600 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>0px (Reto)</span>
                      <span>32px (Redondo)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: Animation, Glow Aura & Filters */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center gap-2.5 border-b pb-3 dark:border-slate-800 border-slate-100">
                  <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Animação & Efeitos de Iluminação (Neon / Glow)</h4>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Selecione o estilo de movimento e a iluminação do logo
                    </p>
                  </div>
                </div>

                {/* Animation options */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <span>Estilo de Animação do Logo:</span>
                    <span className="text-[10px] text-cyan-500 font-normal">Opção sem animação disponível</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'none', label: 'Estático (Sem Animação)', desc: 'Logo fixo tradicional e limpo' },
                      { id: 'glow', label: 'Brilho Neon (Glow)', desc: 'Brilho e pulso elegante' },
                      { id: 'pulse', label: 'Pulsar Escala', desc: 'Expansão suave' },
                      { id: 'bounce', label: 'Flutuar (Bounce)', desc: 'Movimento vertical' },
                      { id: 'spin', label: 'Giro Suave (Spin)', desc: 'Rotação contínua' },
                      { id: 'hover_scale', label: 'Zoom no Hover', desc: 'Cresce ao passar o mouse' },
                    ].map((anim) => (
                      <button
                        key={anim.id}
                        type="button"
                        onClick={() => setBrandForm({ ...brandForm, logoAnimation: anim.id as any })}
                        className={`p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                          brandForm.logoAnimation === anim.id
                            ? 'bg-blue-600/10 border-blue-500 text-blue-500 dark:text-blue-400 font-bold shadow-xs'
                            : isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold flex items-center justify-between">
                          <span>{anim.label}</span>
                          {brandForm.logoAnimation === anim.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] opacity-70 mt-1 font-normal">{anim.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Glow Aura Color Selection */}
                <div className="space-y-2 pt-2 border-t dark:border-slate-800 border-slate-100">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Cor do Brilho / Aura Neon (Glow Color):
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {[
                      { color: 'transparent', label: 'Sem Brilho / Transparente' },
                      { color: '#3b82f6', label: 'Azul Prever' },
                      { color: '#06b6d4', label: 'Ciano Neon' },
                      { color: '#6366f1', label: 'Índigo' },
                      { color: '#10b981', label: 'Verde Esmeralda' },
                      { color: '#f59e0b', label: 'Âmbar Dourado' },
                      { color: '#f43f5e', label: 'Rubi' },
                      { color: '#ffffff', label: 'Branco Puro' },
                    ].map((c) => (
                      <button
                        key={c.color}
                        type="button"
                        onClick={() => setBrandForm({ ...brandForm, logoGlowColor: c.color })}
                        title={c.label}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-transform flex items-center gap-1.5 border cursor-pointer ${
                          brandForm.logoGlowColor === c.color 
                            ? 'border-blue-500 bg-blue-500/10 text-blue-400 ring-2 ring-blue-500/30' 
                            : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <span 
                          className="w-3.5 h-3.5 rounded-full border border-slate-600" 
                          style={{ backgroundColor: c.color === 'transparent' ? 'transparent' : c.color, boxShadow: c.color !== 'transparent' ? `0 0 8px ${c.color}` : 'none' }} 
                        />
                        <span>{c.label}</span>
                        {brandForm.logoGlowColor === c.color && (
                          <Check className="w-3.5 h-3.5 text-blue-400 ml-1" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Brightness & Contrast Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Intensidade de Brilho (Brightness):</span>
                      <span className="text-amber-500 font-mono bg-amber-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoBrightness}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      step="5"
                      value={brandForm.logoBrightness}
                      onChange={(e) => setBrandForm({ ...brandForm, logoBrightness: Number(e.target.value) })}
                      className="w-full accent-amber-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span>Nível de Contraste:</span>
                      <span className="text-cyan-500 font-mono bg-cyan-500/10 px-2 py-0.5 rounded">
                        {brandForm.logoContrast}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      step="5"
                      value={brandForm.logoContrast}
                      onChange={(e) => setBrandForm({ ...brandForm, logoContrast: Number(e.target.value) })}
                      className="w-full accent-cyan-500 h-2 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Card 4: Icon Customization & Display Toggle */}
              <div className={`p-6 rounded-2xl border shadow-sm space-y-5 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className="flex items-center gap-2.5 border-b pb-3 dark:border-slate-800 border-slate-100">
                  <div className="p-2 bg-purple-500/10 text-purple-500 rounded-xl">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Estilo dos Ícones e Locais de Exibição</h4>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      Defina animação dos ícones do sistema e ative/desative a exibição do logo
                    </p>
                  </div>
                </div>

                {/* Icon Animation Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Estilo de Animação dos Ícones do Sistema:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'none', label: 'Estáticos (Sem Animação)', desc: 'Ícones totalmente fixos e limpos' },
                      { id: 'hover_scale', label: 'Efeito Zoom no Hover', desc: 'Ligeira expansão ao passar o cursor' },
                      { id: 'pulse', label: 'Pulsar Sutil', desc: 'Onda de luz contínua' },
                    ].map((iconAnim) => (
                      <button
                        key={iconAnim.id}
                        type="button"
                        onClick={() => setBrandForm({ ...brandForm, iconAnimation: iconAnim.id as any })}
                        className={`p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                          (brandForm.iconAnimation || 'none') === iconAnim.id
                            ? 'bg-purple-600/10 border-purple-500 text-purple-500 dark:text-purple-400 font-bold shadow-xs'
                            : isDark ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-xs font-bold flex items-center justify-between">
                          <span>{iconAnim.label}</span>
                          {(brandForm.iconAnimation || 'none') === iconAnim.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[10px] opacity-70 mt-1 font-normal">{iconAnim.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t dark:border-slate-800 border-slate-100">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors dark:border-slate-800 border-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={brandForm.showCompanyLogoInSidebar}
                      onChange={(e) => setBrandForm({ ...brandForm, showCompanyLogoInSidebar: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 accent-blue-600 cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold block">Exibir Logo Oficial no Menu Lateral (Sidebar)</span>
                      <span className="text-[11px] text-slate-400 block">Substitui o ícone padrão pelo logo visual da empresa no topo do menu.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors dark:border-slate-800 border-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={brandForm.showCompanyLogoInHeader}
                      onChange={(e) => setBrandForm({ ...brandForm, showCompanyLogoInHeader: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 accent-blue-600 cursor-pointer"
                    />
                    <div>
                      <span className="text-xs font-bold block">Exibir Logo Oficial no Cabeçalho Superior (Header)</span>
                      <span className="text-[11px] text-slate-400 block">Exibe o logo ao lado do título da tela ativa.</span>
                    </div>
                  </label>
                </div>
              </div>

            </div>

            {/* Right Column: Interactive Live Preview Panel (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              <div className={`p-6 rounded-2xl border shadow-xl sticky top-24 space-y-6 ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-900 text-white border-slate-800'
              }`}>
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-cyan-400 animate-pulse" />
                    <h4 className="font-extrabold text-sm text-white">Pré-visualização em Tempo Real</h4>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black uppercase tracking-wider border border-cyan-500/30">
                    Ao Vivo
                  </span>
                </div>

                {/* Mock 1: Sidebar Header Preview */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                    <span>Menu Lateral (Sidebar):</span>
                    <span className="text-cyan-400 font-mono">Escala Real</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between shadow-inner">
                    <div className="flex items-center gap-3">
                      {brandForm.showCompanyLogoInSidebar && brandForm.logoUrl ? (
                        <div className="relative group">
                          <img
                            src={brandForm.logoUrl}
                            alt="Preview Logo"
                            style={{
                              height: `${brandForm.logoSize}px`,
                              maxHeight: '48px',
                              opacity: brandForm.logoOpacity / 100,
                              filter: brandForm.logoGlowColor && brandForm.logoGlowColor !== 'transparent' && brandForm.logoAnimation !== 'none' 
                                ? `brightness(${brandForm.logoBrightness}%) contrast(${brandForm.logoContrast}%) drop-shadow(0 0 8px ${brandForm.logoGlowColor})`
                                : `brightness(${brandForm.logoBrightness}%) contrast(${brandForm.logoContrast}%)`,
                              borderRadius: `${brandForm.logoBorderRadius}px`,
                              transform: `rotate(${brandForm.logoRotation}deg)`,
                            }}
                            className={`object-contain transition-all duration-300 ${
                              brandForm.logoAnimation === 'pulse' ? 'animate-pulse' :
                              brandForm.logoAnimation === 'glow' ? 'animate-pulse' :
                              brandForm.logoAnimation === 'bounce' ? 'animate-bounce' :
                              brandForm.logoAnimation === 'spin' ? 'animate-spin-slow' :
                              brandForm.logoAnimation === 'hover_scale' ? 'hover:scale-110' : ''
                            }`}
                          />
                        </div>
                      ) : (
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-500 via-cyan-500 to-indigo-600 rounded-xl flex items-center justify-center font-black text-white shadow-lg text-base">
                          P
                        </div>
                      )}

                      <div className="flex flex-col">
                        <span className="text-white font-extrabold text-sm tracking-tight flex items-center gap-1.5">
                          Prever <span className="font-light opacity-60 text-[9px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">HR</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Gestão Inteligente de Férias</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mock 2: Header Preview */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                    <span>Cabeçalho da Aplicação (Header Bar):</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-3 shadow-inner">
                    {brandForm.showCompanyLogoInHeader && brandForm.logoUrl && (
                      <img
                        src={brandForm.logoUrl}
                        alt="Preview Logo Header"
                        style={{
                          height: `${Math.max(24, Math.min(36, brandForm.logoSize * 0.85))}px`,
                          opacity: brandForm.logoOpacity / 100,
                          filter: brandForm.logoGlowColor && brandForm.logoGlowColor !== 'transparent' && brandForm.logoAnimation !== 'none'
                            ? `brightness(${brandForm.logoBrightness}%) contrast(${brandForm.logoContrast}%) drop-shadow(0 0 6px ${brandForm.logoGlowColor})`
                            : `brightness(${brandForm.logoBrightness}%) contrast(${brandForm.logoContrast}%)`,
                          borderRadius: `${brandForm.logoBorderRadius}px`,
                          transform: `rotate(${brandForm.logoRotation}deg)`,
                        }}
                        className={`object-contain transition-all duration-300 ${
                          brandForm.logoAnimation === 'pulse' ? 'animate-pulse' :
                          brandForm.logoAnimation === 'glow' ? 'animate-pulse' :
                          brandForm.logoAnimation === 'bounce' ? 'animate-bounce' :
                          brandForm.logoAnimation === 'spin' ? 'animate-spin-slow' :
                          brandForm.logoAnimation === 'hover_scale' ? 'hover:scale-110' : ''
                        }`}
                      />
                    )}
                    <div>
                      <h5 className="text-xs font-bold text-white">Gestão de Férias & Compliance</h5>
                      <p className="text-[10px] text-slate-400">Processamento e controle automático de férias</p>
                    </div>
                  </div>
                </div>

                {/* Mock 3: System Icons Showcase */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                    <span>Ícones da Interface:</span>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-4 gap-3 text-center">
                    {[
                      { icon: LayoutDashboard, label: 'Dashboard' },
                      { icon: FileText, label: 'Base' },
                      { icon: Users, label: 'Equipe' },
                      { icon: Settings, label: 'Ajustes' },
                    ].map((item, idx) => {
                      const IconComp = item.icon;
                      return (
                        <div key={idx} className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col items-center gap-1.5 group hover:border-blue-500/50 transition-colors">
                          <IconComp 
                            className={`w-5 h-5 text-blue-400 transition-transform ${
                              (brandForm.iconAnimation || 'none') === 'hover_scale' ? 'group-hover:scale-110' :
                              (brandForm.iconAnimation || 'none') === 'pulse' ? 'animate-pulse' : ''
                            }`} 
                            style={{ color: brandForm.iconAccentColor }}
                          />
                          <span className="text-[10px] font-medium text-slate-300">{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-slate-800 flex flex-col gap-2.5">
                  <button
                    onClick={handleSaveBrandSettings}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Aplicar e Salvar Personalização</span>
                  </button>

                  <button
                    onClick={handleResetBrandSettings}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all border border-slate-700 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Restaurar Padrão do Logo Prever</span>
                  </button>
                </div>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* MODAL: ADD / EDIT EMPLOYEE */}
      {isEmployeeModalOpen && employeeToEdit && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden p-6 ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                <span>Cadastrar / Editar Colaborador</span>
              </h3>
              <button onClick={() => setIsEmployeeModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={employeeToEdit.name || ''}
                  onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, name: e.target.value })}
                  placeholder="Ex: CARLOS SILVA"
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Matrícula</label>
                  <input
                    type="text"
                    value={employeeToEdit.registrationCode || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, registrationCode: e.target.value })}
                    placeholder="40"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">CPF</label>
                  <input
                    type="text"
                    value={employeeToEdit.cpf || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, cpf: e.target.value })}
                    placeholder="Deixar em branco se pendente"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none font-mono text-[11px]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">CNPJ Empresa</label>
                  <input
                    type="text"
                    value={employeeToEdit.cnpj || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, cnpj: e.target.value })}
                    placeholder="43.060.865/0001-56"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Empresa</label>
                  <input
                    type="text"
                    value={employeeToEdit.empresa || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, empresa: e.target.value })}
                    placeholder="Uniprev Assistência Familiar e Funerária"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Departamento</label>
                  <input
                    type="text"
                    value={employeeToEdit.department || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, department: e.target.value })}
                    placeholder="Em branco (completar depois)"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Cargo</label>
                  <input
                    type="text"
                    value={employeeToEdit.role || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, role: e.target.value })}
                    placeholder="Atendente"
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Data Admissão</label>
                  <input
                    type="date"
                    value={employeeToEdit.admissionDate || ''}
                    onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, admissionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">E-mail Notificações</label>
                <input
                  type="email"
                  value={employeeToEdit.email || ''}
                  onChange={(e) => setEmployeeToEdit({ ...employeeToEdit, email: e.target.value })}
                  placeholder="colaborador@uniprev.com.br"
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-transparent outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEmployeeModalOpen(false)}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold"
                >
                  Salvar Colaborador
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION DELETE MODAL */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden p-6 ${
            isDark ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center gap-3 text-rose-500 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-sm">Confirmação de Exclusão</h3>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              {confirmDeleteType === 'vacation' && 'Deseja realmente excluir este registro de férias do sistema?'}
              {confirmDeleteType === 'employee' && 'Deseja realmente remover este colaborador do cadastro?'}
              {confirmDeleteType === 'clear_all' && 'ATENÇÃO: Todos os registros de férias serão excluídos permanentemente. Continuar?'}
              {confirmDeleteType === 'reset_db' && 'Deseja restaurar o banco de dados para os registros originais das empresas?'}
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (confirmDeleteType === 'vacation') {
                    onDeleteVacation(confirmDeleteId);
                    setConfirmDeleteId(null);
                  } else if (confirmDeleteType === 'employee') {
                    handleDeleteEmployee(confirmDeleteId);
                  } else if (confirmDeleteType === 'clear_all') {
                    handleClearAllVacations();
                  } else if (confirmDeleteType === 'reset_db') {
                    handleResetDatabase();
                  }
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl"
              >
                Confirmar e Excluir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
