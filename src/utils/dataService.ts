import { VacationRecord, Employee, NotificationAlert, DashboardStats as StatsType, BrandSettings, DEFAULT_BRAND_SETTINGS } from '../types';
import { INITIAL_VACATIONS, INITIAL_EMPLOYEES, INITIAL_ALERTS } from '../data/mockVacations';
import { db, auth, ensureAuth } from '../lib/firebase';
import { collection, doc, getDocs, getDoc, setDoc, deleteDoc, writeBatch, onSnapshot } from 'firebase/firestore';

const STORAGE_KEYS = {
  VACATIONS: 'prever_hr_vacations',
  EMPLOYEES: 'prever_hr_employees',
  ALERTS: 'prever_hr_alerts',
  SETTINGS: 'prever_hr_settings',
  BRAND: 'prever_hr_brand_settings'
};

// Helper to remove undefined fields before Firestore operations
function cleanForFirestore<T extends Record<string, any>>(obj: T): T {
  const cleaned: Record<string, any> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      cleaned[key] = val;
    }
  }
  return cleaned as T;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const user = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid || null,
      email: user?.email || null,
      emailVerified: user?.emailVerified || null,
      isAnonymous: user?.isAnonymous || null,
      tenantId: user?.tenantId || null,
      providerInfo: user?.providerData ? user.providerData.map(p => ({ providerId: p.providerId, email: p.email })) : []
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Info:', JSON.stringify(errInfo));
  return errInfo;
}

// Helper to calculate CLT compliance status
export function calculateCLTStatus(prazoLimiteConcessaoStr: string): { cltStatus: VacationRecord['cltStatus']; daysToDeadline: number } {
  if (!prazoLimiteConcessaoStr) return { cltStatus: 'em_dia', daysToDeadline: 90 };
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const prazo = new Date(prazoLimiteConcessaoStr);
  prazo.setHours(0, 0, 0, 0);
  
  const diffTime = prazo.getTime() - today.getTime();
  const daysToDeadline = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  let cltStatus: VacationRecord['cltStatus'] = 'em_dia';
  if (daysToDeadline < 0) {
    cltStatus = 'vencido';
  } else if (daysToDeadline <= 30) {
    cltStatus = 'critico';
  } else if (daysToDeadline <= 60) {
    cltStatus = 'atencao';
  }
  
  return { cltStatus, daysToDeadline };
}

// Recalculate dashboard statistics client-side
export function calculateDashboardStats(vacations: VacationRecord[]): StatsType {
  const totalColaboradores = vacations.length;
  const feriasAtivas = vacations.filter(v => v.status === 'em_gozo').length;
  const feriasAgendadas = vacations.filter(v => v.status === 'agendada').length;

  const prazoCriticoCount = vacations.filter(v => v.cltStatus === 'critico').length;
  const prazoAtencaoCount = vacations.filter(v => v.cltStatus === 'atencao').length;
  const vencidasDobroCount = vacations.filter(v => v.cltStatus === 'vencido').length;

  const abonoCount = vacations.filter(v => v.abonoPecuniario).length;
  const totalDiasGozadosAno = vacations.reduce((acc, v) => acc + (v.diasGozo || 0), 0);

  return {
    totalColaboradores,
    feriasAtivas,
    feriasAgendadas,
    prazoCriticoCount,
    prazoAtencaoCount,
    vencidasDobroCount,
    abonoCount,
    totalDiasGozadosAno,
  };
}

// Recalculate alerts client-side based on vacations
export function generateClientAlerts(vacations: VacationRecord[]): NotificationAlert[] {
  const alerts: NotificationAlert[] = [];
  
  vacations.forEach(vac => {
    const { cltStatus, daysToDeadline } = calculateCLTStatus(vac.prazoLimiteConcessao);
    
    if (cltStatus === 'vencido') {
      alerts.push({
        id: `alert-venc-${vac.id}`,
        vacationId: vac.id,
        employeeName: vac.employeeName,
        department: vac.department,
        prazoLimite: vac.prazoLimiteConcessao,
        severity: 'critico',
        level: 'danger',
        message: `ALERTA URGENTE CLT: Férias Vencidas para ${vac.employeeName}! Risco de pagamento em dobro (Art. 137 CLT).`,
        read: false,
        createdAt: new Date().toISOString()
      });
    } else if (cltStatus === 'critico') {
      alerts.push({
        id: `alert-crit-${vac.id}`,
        vacationId: vac.id,
        employeeName: vac.employeeName,
        department: vac.department,
        prazoLimite: vac.prazoLimiteConcessao,
        severity: 'critico',
        level: 'warning',
        message: `Atenção CLT: Férias de ${vac.employeeName} vencem em ${daysToDeadline} dias (${vac.prazoLimiteConcessao}).`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  });

  return alerts;
}

// ---------------------------------------------------------------------
// Storage Helpers (Local Cache)
// ---------------------------------------------------------------------

export function getLocalVacations(): VacationRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.VACATIONS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler vacations do localStorage:', e);
  }
  
  saveLocalVacations(INITIAL_VACATIONS);
  return INITIAL_VACATIONS;
}

export function saveLocalVacations(records: VacationRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.VACATIONS, JSON.stringify(records));
  } catch (e) {
    console.error('Erro ao salvar no localStorage:', e);
  }
}

export function getLocalEmployees(): Employee[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Erro ao ler employees do localStorage:', e);
  }

  saveLocalEmployees(INITIAL_EMPLOYEES);
  return INITIAL_EMPLOYEES;
}

export function saveLocalEmployees(employees: Employee[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  } catch (e) {
    console.error('Erro ao salvar no localStorage:', e);
  }
}

export function getLocalAlerts(vacations?: VacationRecord[]): NotificationAlert[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ALERTS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}

  const list = vacations || getLocalVacations();
  const generated = generateClientAlerts(list);
  const combined = generated.length > 0 ? generated : INITIAL_ALERTS;
  saveLocalAlerts(combined);
  return combined;
}

export function saveLocalAlerts(alerts: NotificationAlert[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  } catch (e) {}
}

export function getLocalSettings(): any {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  
  const def = {
    googleDriveLink: 'https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l?usp=drive_link',
    autoSyncDrive: true,
    alertThresholdCriticoDays: 30,
    alertThresholdAtencaoDays: 60,
    notifyEmailManagers: true,
    brandSettings: DEFAULT_BRAND_SETTINGS
  };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(def));
  return def;
}

export function saveLocalSettings(settings: any) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    if (settings.brandSettings) {
      localStorage.setItem(STORAGE_KEYS.BRAND, JSON.stringify(settings.brandSettings));
    }
  } catch (e) {}
}

// ---------------------------------------------------------------------
// Cloud Firestore Data Synchronization Engine
// ---------------------------------------------------------------------

export async function seedFirestoreWithInitialData(
  vacations: VacationRecord[],
  employees: Employee[],
  alerts: NotificationAlert[],
  settings: any
) {
  try {
    await ensureAuth();
    for (let i = 0; i < vacations.length; i += 400) {
      const chunk = vacations.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(vac => {
        batch.set(doc(db, 'vacations', vac.id), cleanForFirestore(vac), { merge: true });
      });
      await batch.commit();
    }

    for (let i = 0; i < employees.length; i += 400) {
      const chunk = employees.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(emp => {
        batch.set(doc(db, 'employees', emp.id), cleanForFirestore(emp), { merge: true });
      });
      await batch.commit();
    }

    if (settings) {
      await setDoc(doc(db, 'settings', 'config'), cleanForFirestore(settings), { merge: true });
    }

    console.log('Nuvem Firestore populada e sincronizada!');
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'vacations/employees/settings');
    console.warn('Sincronização em nuvem opcional falhou. Usando dados locais.');
  }
}

export async function fetchAllData() {
  let vacations: VacationRecord[] = [];
  let employees: Employee[] = [];
  let alerts: NotificationAlert[] = [];
  let settings: any = getLocalSettings();

  let fetchedFromCloud = false;

  // 1. Primary: Fetch directly from Cloud Firestore
  try {
    await ensureAuth();
    const [vacSnap, empSnap, setSnap] = await Promise.all([
      getDocs(collection(db, 'vacations')).catch(() => null),
      getDocs(collection(db, 'employees')).catch(() => null),
      getDoc(doc(db, 'settings', 'config')).catch(() => null)
    ]);

    if (vacSnap && !vacSnap.empty) {
      vacations = vacSnap.docs.map(d => d.data() as VacationRecord);
      fetchedFromCloud = true;
    }

    if (empSnap && !empSnap.empty) {
      employees = empSnap.docs.map(d => d.data() as Employee);
    }

    if (setSnap && setSnap.exists()) {
      settings = setSnap.data();
    }
  } catch (e) {
    console.warn('Conexão Firestore indisponível, recorrendo aos dados locais:', e);
  }

  // 2. If Firestore was empty (e.g. first deploy on Netlify), seed cloud with initial dataset
  if (!fetchedFromCloud || vacations.length === 0) {
    const localVac = getLocalVacations();
    vacations = (localVac && localVac.length > 0) ? localVac : INITIAL_VACATIONS;
    employees = (employees.length > 0) ? employees : INITIAL_EMPLOYEES;

    // Background push to Cloud Firestore
    seedFirestoreWithInitialData(vacations, employees, INITIAL_ALERTS, settings).catch(() => null);
  }

  if (employees.length === 0) {
    employees = getLocalEmployees();
  }

  alerts = generateClientAlerts(vacations);

  // Sync to local storage cache
  saveLocalVacations(vacations);
  saveLocalEmployees(employees);
  saveLocalAlerts(alerts);
  saveLocalSettings(settings);

  const stats = calculateDashboardStats(vacations);

  return { vacations, employees, alerts, stats, settings };
}

export async function saveVacationRecord(record: Partial<VacationRecord>): Promise<VacationRecord[]> {
  const current = getLocalVacations();
  let updated: VacationRecord[];
  let fullRecord: VacationRecord;

  const { cltStatus, daysToDeadline } = calculateCLTStatus(record.prazoLimiteConcessao || '2026-12-31');

  if (record.id) {
    const existing = current.find(v => v.id === record.id) || {};
    fullRecord = { ...existing, ...record, cltStatus, daysToDeadline } as VacationRecord;
    updated = current.map(v => v.id === record.id ? fullRecord : v);
  } else {
    const newId = `vac-cloud-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    fullRecord = {
      id: newId,
      employeeId: record.employeeId || `emp-local-${Math.floor(Math.random() * 1000)}`,
      employeeName: record.employeeName || 'Colaborador',
      cpf: record.cpf || '',
      cnpj: record.cnpj || '43.060.865/0001-56',
      empresa: record.empresa || 'Uniprev Assistência Familiar',
      registrationCode: record.registrationCode || '',
      department: record.department || 'Geral',
      role: record.role || '',
      periodoAquisitivoInicio: record.periodoAquisitivoInicio || '2025-01-01',
      periodoAquisitivoFim: record.periodoAquisitivoFim || '2025-12-31',
      prazoLimiteConcessao: record.prazoLimiteConcessao || '2027-06-30',
      periodoGozoInicio: record.periodoGozoInicio || '2026-09-01',
      periodoGozoFim: record.periodoGozoFim || '2026-09-20',
      diasGozo: record.diasGozo || 30,
      abonoPecuniario: Boolean(record.abonoPecuniario),
      diasAbono: record.diasAbono || 0,
      status: record.status || 'agendada',
      cltStatus,
      daysToDeadline,
      observacoes: record.observacoes || 'Cadastrado manualmente via sistema.',
      sourceFileName: record.sourceFileName || 'Sistema Prever HR',
      extractedAt: new Date().toISOString()
    };
    updated = [fullRecord, ...current];
  }

  saveLocalVacations(updated);

  // 1. Save to Cloud Firestore
  try {
    await setDoc(doc(db, 'vacations', fullRecord.id), cleanForFirestore(fullRecord), { merge: true });
  } catch (err) {
    console.error('Erro ao salvar registro no Firestore:', err);
  }

  // 2. Backup endpoint call if running Express backend
  try {
    await fetch('/api/vacations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fullRecord)
    }).catch(() => null);
  } catch (e) {}

  return updated;
}

export async function deleteVacationRecord(id: string): Promise<VacationRecord[]> {
  const current = getLocalVacations();
  const updated = current.filter(v => v.id !== id);
  saveLocalVacations(updated);

  try {
    await deleteDoc(doc(db, 'vacations', id));
  } catch (err) {
    console.error('Erro ao excluir no Firestore:', err);
  }

  try {
    await fetch(`/api/vacations/${id}`, { method: 'DELETE' }).catch(() => null);
  } catch (e) {}

  return updated;
}

export async function commitBatchRecords(newRecords: VacationRecord[]): Promise<VacationRecord[]> {
  const current = getLocalVacations();
  const existingIds = new Set(current.map(v => v.id));
  const uniqueNew = newRecords.filter(r => !existingIds.has(r.id));
  
  const updated = [...uniqueNew, ...current];
  saveLocalVacations(updated);

  // Save batch to Cloud Firestore
  try {
    for (let i = 0; i < uniqueNew.length; i += 400) {
      const chunk = uniqueNew.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(rec => {
        batch.set(doc(db, 'vacations', rec.id), cleanForFirestore(rec), { merge: true });
      });
      await batch.commit();
    }
  } catch (err) {
    console.error('Erro ao salvar lote no Firestore:', err);
  }

  try {
    await fetch('/api/commit-extracted-batch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records: newRecords })
    }).catch(() => null);
  } catch (e) {}

  return updated;
}

export async function resetDatabaseToInitial(): Promise<VacationRecord[]> {
  saveLocalVacations(INITIAL_VACATIONS);
  saveLocalEmployees(INITIAL_EMPLOYEES);
  saveLocalAlerts(INITIAL_ALERTS);

  await seedFirestoreWithInitialData(INITIAL_VACATIONS, INITIAL_EMPLOYEES, INITIAL_ALERTS, getLocalSettings());

  try {
    await fetch('/api/settings/reset-database', { method: 'POST' }).catch(() => null);
  } catch (e) {}

  return INITIAL_VACATIONS;
}

export async function clearAllVacationRecords(): Promise<VacationRecord[]> {
  saveLocalVacations([]);

  try {
    const snap = await getDocs(collection(db, 'vacations'));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const chunk = snap.docs.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(d => batch.delete(d.ref));
      await batch.commit();
    }
  } catch (err) {
    console.error('Erro ao limpar férias no Firestore:', err);
  }

  try {
    await fetch('/api/vacations-clear-all', { method: 'DELETE' }).catch(() => null);
  } catch (e) {}

  return [];
}

export async function deleteEmployeeRecord(id: string): Promise<Employee[]> {
  const current = getLocalEmployees();
  const updated = current.filter(e => e.id !== id);
  saveLocalEmployees(updated);

  try {
    await deleteDoc(doc(db, 'employees', id));
  } catch (err) {
    console.error('Erro ao excluir funcionário no Firestore:', err);
  }

  try {
    await fetch(`/api/employees/${id}`, { method: 'DELETE' }).catch(() => null);
  } catch (e) {}

  return updated;
}

export async function saveEmployeeRecord(employee: Employee): Promise<Employee[]> {
  const current = getLocalEmployees();
  const existingIdx = current.findIndex(e => e.id === employee.id);
  let updated: Employee[];

  if (existingIdx >= 0) {
    updated = current.map(e => e.id === employee.id ? employee : e);
  } else {
    updated = [employee, ...current];
  }

  saveLocalEmployees(updated);

  try {
    await setDoc(doc(db, 'employees', employee.id), cleanForFirestore(employee), { merge: true });
  } catch (err) {
    console.error('Erro ao salvar funcionário no Firestore:', err);
  }

  try {
    await fetch('/api/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employee)
    }).catch(() => null);
  } catch (e) {}

  return updated;
}

export async function saveSettingsCloud(settings: any) {
  saveLocalSettings(settings);

  try {
    await setDoc(doc(db, 'settings', 'config'), cleanForFirestore(settings), { merge: true });
  } catch (err) {
    console.error('Erro ao salvar configurações no Firestore:', err);
  }

  try {
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    }).catch(() => null);
  } catch (e) {}
}

export function subscribeToRealtimeData(onUpdate: (data: { vacations: VacationRecord[]; employees: Employee[] }) => void) {
  try {
    const unsub = onSnapshot(collection(db, 'vacations'), (snapshot) => {
      if (!snapshot.empty) {
        const vacations = snapshot.docs.map(d => d.data() as VacationRecord);
        saveLocalVacations(vacations);
        const employees = getLocalEmployees();
        onUpdate({ vacations, employees });
      }
    }, (err) => {
      console.warn('Realtime listener error:', err);
    });

    return unsub;
  } catch (e) {
    return () => {};
  }
}
