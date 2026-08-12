export interface Employee {
  id: string;
  name: string;
  cpf?: string;
  cnpj?: string;
  empresa?: string;
  registrationCode: string; // Matrícula
  department: string;
  role: string;
  admissionDate: string;
  email: string;
}

export type VacationStatus = 'agendada' | 'em_gozo' | 'concluida' | 'gozada' | 'pendente' | 'cancelada';

export type CLTStatus = 'em_dia' | 'atencao' | 'critico' | 'vencido';

export interface VacationRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  cpf: string;
  cnpj?: string;
  empresa?: string;
  registrationCode: string;
  department: string;
  role: string;
  email?: string;
  
  // Período Aquisitivo
  periodoAquisitivoInicio: string; // YYYY-MM-DD
  periodoAquisitivoFim: string; // YYYY-MM-DD
  
  // Prazo Limite Concessivo (art. 134/137 CLT - 12 meses após fim do aquisitivo)
  prazoLimiteConcessao: string; // YYYY-MM-DD
  
  // Período de Gozo
  periodoGozoInicio: string; // YYYY-MM-DD
  periodoGozoFim: string; // YYYY-MM-DD
  diasGozo: number;
  
  // Abono Pecuniário (venda de férias - 10 dias)
  abonoPecuniario: boolean;
  diasAbono: number;
  
  status: VacationStatus;
  cltStatus: CLTStatus;
  daysToDeadline: number; // calculated days remaining until prazoLimiteConcessao
  
  // Campos oficiais do relatório de Programação de Férias (Sigma Assessoria)
  dataAdmissao?: string;
  venctoFerias?: string;
  feriasVencidas?: number; // 0, 1, 2, 3...
  feriasProporcionais?: string; // e.g. "04/12", "06/12"
  inicioGozoFeriasReport?: string; // "..../..../......" ou "DD/MM/YYYY"
  diasGozoReport?: number;
  diasAbonoReport?: number;
  decimoTerceiro?: string;
  diasDireito?: number;
  diasGozadosReport?: number;
  diasRestantes?: number;
  limiteParaGozoReport?: string;
  diasAfastamento?: number | string;
  diasFaltas?: number | string;
  dataBaseReport?: string;
  
  observacoes?: string;
  sourceFileName?: string;
  sourcePdfUrl?: string;
  googleDriveLink?: string;
  extractedAt?: string;
}

export interface ExtractionLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
}

export interface ExtractionResult {
  success: boolean;
  fileName: string;
  extractedData?: Partial<VacationRecord>;
  rawText?: string;
  logs: ExtractionLog[];
  driveFolderUrl?: string;
}

export interface FilterState {
  searchQuery: string;
  colaborador: string;
  departamento: string;
  cnpj: string;
  empresa: string;
  status: string;
  cltStatus: string;
  dateStart: string;
  dateEnd: string;
}

export interface NotificationAlert {
  id: string;
  vacationId: string;
  employeeName: string;
  department: string;
  message: string;
  level?: 'info' | 'warning' | 'danger';
  severity?: 'critico' | 'atencao' | 'normal';
  daysToDeadline?: number;
  date?: string;
  read: boolean;
  prazoLimite: string;
  createdAt?: string;
}

export type AppTab = 'home' | 'kpis_executivos' | 'farol_ferias' | 'dashboard' | 'detailed_base' | 'reports' | 'settings';

export interface BrandSettings {
  logoUrl: string;
  logoSize: number;
  logoOpacity: number;
  logoAnimation: 'none' | 'pulse' | 'glow' | 'bounce' | 'spin' | 'float' | 'hover_scale';
  logoGlowColor: string;
  logoBrightness: number;
  logoContrast: number;
  logoRotation: number;
  logoBorderRadius: number;
  iconAccentColor: string;
  iconSizeScale: number;
  iconAnimation?: 'none' | 'hover_scale' | 'pulse';
  showCompanyLogoInSidebar: boolean;
  showCompanyLogoInHeader: boolean;
}

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  logoUrl: 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png',
  logoSize: 36,
  logoOpacity: 100,
  logoAnimation: 'none',
  logoGlowColor: 'transparent',
  logoBrightness: 100,
  logoContrast: 100,
  logoRotation: 0,
  logoBorderRadius: 8,
  iconAccentColor: '#3b82f6',
  iconSizeScale: 100,
  iconAnimation: 'none',
  showCompanyLogoInSidebar: true,
  showCompanyLogoInHeader: true,
};

export interface DashboardStats {
  totalColaboradores: number;
  totalRegistros?: number;
  feriasAtivas: number; // Em gozo no momento
  feriasAgendadas: number;
  prazoCriticoCount: number; // < 30 dias para vencer
  prazoAtencaoCount: number; // < 60 dias para vencer
  vencidasDobroCount: number; // Ultrapassou o prazo
  abonoCount: number;
  totalDiasGozadosAno: number;
}
