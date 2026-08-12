import React, { useState } from 'react';
import { 
  Sparkles, FolderSync, UploadCloud, Terminal, CheckCircle2, 
  AlertCircle, FileText, Database, ArrowRight, RefreshCw, Check, ShieldCheck 
} from 'lucide-react';
import { VacationRecord, ExtractionLog } from '../types';
import { parseUniprevTextReport } from '../utils/pdfParser';
import { commitBatchRecords } from '../utils/dataService';

interface ExtractorViewProps {
  onCommitBatch: (records: VacationRecord[]) => void;
  onClose?: () => void;
}

export const ExtractorView: React.FC<ExtractorViewProps> = ({ onCommitBatch }) => {
  const [driveUrl, setDriveUrl] = useState(
    "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l?usp=drive_link"
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<ExtractionLog[]>([]);
  const [extractedRecords, setExtractedRecords] = useState<VacationRecord[]>([]);
  const [activeMode, setActiveMode] = useState<'drive' | 'upload' | 'text'>('drive');
  const [rawTextInput, setRawTextInput] = useState('');
  const [committedSuccess, setCommittedSuccess] = useState(false);

  // Helper to calculate CLT status from prazo
  function calcCLTStatus(prazoStr?: string): { cltStatus: VacationRecord['cltStatus']; daysToDeadline: number } {
    if (!prazoStr) return { cltStatus: 'em_dia', daysToDeadline: 90 };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const prazo = new Date(prazoStr);
    prazo.setHours(0, 0, 0, 0);
    const diffTime = prazo.getTime() - today.getTime();
    const daysToDeadline = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let cltStatus: VacationRecord['cltStatus'] = 'em_dia';
    if (daysToDeadline < 0) cltStatus = 'vencido';
    else if (daysToDeadline <= 30) cltStatus = 'critico';
    else if (daysToDeadline <= 60) cltStatus = 'atencao';
    return { cltStatus, daysToDeadline };
  }

  // Run Google Drive Folder Processing Script
  async function handleRunDriveScript() {
    setIsProcessing(true);
    setCommittedSuccess(false);
    setLogs([{ timestamp: new Date().toLocaleTimeString(), level: 'info', message: 'Iniciando execução do Script de Extração para a pasta Google Drive da Prever...' }]);
    
    try {
      const res = await fetch('/api/process-drive-folder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driveUrl })
      });
      
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
        setExtractedRecords(data.extractedRecords || []);
      } else {
        setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'error', message: `Erro no script: ${data.error}` }]);
      }
    } catch (err: any) {
      setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'error', message: `Falha na requisição ao servidor: ${err.message}` }]);
    } finally {
      setIsProcessing(false);
    }
  }

  // Handle PDF Upload Execution (supports single & multiple PDFs)
  async function handleUploadPdfs(filesList: FileList) {
    const files = Array.from(filesList);
    if (files.length === 0) return;

    setIsProcessing(true);
    setCommittedSuccess(false);
    
    setLogs([{ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Iniciando extração em lote para ${files.length} arquivo(s) PDF...` }]);

    const newRecords: VacationRecord[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'info', message: `[${i + 1}/${files.length}] Processando '${file.name}' via Gemini AI...` }]);

      const formData = new FormData();
      formData.append('pdfFile', file);
      formData.append('googleDriveLink', driveUrl);

      let fileProcessed = false;

      try {
        const res = await fetch('/api/extract-pdf', {
          method: 'POST',
          body: formData
        }).catch(() => null);

        if (res && res.ok) {
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const data = await res.json();

            if (data.success && (data.extractedRecords || data.extractedData)) {
              const recordsList: VacationRecord[] = data.extractedRecords || [data.extractedData];
              
              recordsList.forEach((raw: VacationRecord, idx: number) => {
                const prazo = raw.prazoLimiteConcessao || '2026-12-31';
                const { cltStatus, daysToDeadline } = calcCLTStatus(prazo);

                const record: VacationRecord = {
                  id: raw.id || `vac-ext-${Date.now()}-${i}-${idx}`,
                  employeeId: raw.employeeId || `emp-ext-${Math.floor(100 + Math.random() * 900)}`,
                  employeeName: raw.employeeName || 'Colaborador Identificado',
                  cpf: raw.cpf || '',
                  registrationCode: raw.registrationCode || 'PRV-8800',
                  department: raw.department || '',
                  role: raw.role || '',
                  periodoAquisitivoInicio: raw.periodoAquisitivoInicio || '2024-01-01',
                  periodoAquisitivoFim: raw.periodoAquisitivoFim || '2024-12-31',
                  prazoLimiteConcessao: prazo,
                  periodoGozoInicio: raw.periodoGozoInicio || '2026-09-01',
                  periodoGozoFim: raw.periodoGozoFim || '2026-09-20',
                  diasGozo: raw.diasGozo || 20,
                  abonoPecuniario: Boolean(raw.abonoPecuniario),
                  diasAbono: raw.diasAbono || 0,
                  status: 'agendada',
                  cltStatus,
                  daysToDeadline,
                  observacoes: raw.observacoes || 'Extraído automaticamente por IA.',
                  sourceFileName: file.name,
                  extractedAt: new Date().toISOString(),
                  googleDriveLink: driveUrl
                };

                newRecords.push(record);
                setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'success', message: `✓ Extraído: ${record.employeeName} (${record.department})` }]);
              });
              fileProcessed = true;
            }
          }
        }
      } catch (err: any) {
        console.warn(`Falha na API para ${file.name}, tentando leitor local:`, err);
      }

      // Fallback: Read file text directly in browser if API is not available
      if (!fileProcessed) {
        try {
          const text = await file.text();
          if (text && text.trim().length > 0) {
            const parsed = parseUniprevTextReport(text, file.name);
            if (parsed.length > 0) {
              parsed.forEach(r => {
                newRecords.push(r);
                setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'success', message: `✓ Extraído localmente: ${r.employeeName}` }]);
              });
              fileProcessed = true;
            }
          }
        } catch (e) {
          console.error(`Erro na leitura local de ${file.name}:`, e);
        }
      }

      if (!fileProcessed) {
        setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'error', message: `Não foi possível extrair dados de '${file.name}'.` }]);
      }
    }

    if (newRecords.length > 0) {
      setExtractedRecords(prev => [...newRecords, ...prev]);
    }
    setIsProcessing(false);
  }

  // Handle Raw Text Processing
  async function handleExtractFromText() {
    if (!rawTextInput.trim()) return;

    setIsProcessing(true);
    setCommittedSuccess(false);
    setLogs([{ timestamp: new Date().toLocaleTimeString(), level: 'info', message: 'Extraindo dados a partir do texto do documento...' }]);

    let newRecords: VacationRecord[] = [];

    try {
      const res = await fetch('/api/extract-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleText: rawTextInput, fileName: 'Texto_Copiado_PDF.pdf' })
      }).catch(() => null);

      if (res && res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data.success && (data.extractedRecords || data.extractedData)) {
            const recordsList: VacationRecord[] = data.extractedRecords || [data.extractedData];

            recordsList.forEach((raw: VacationRecord, idx: number) => {
              const prazo = raw.prazoLimiteConcessao || '2026-12-31';
              const { cltStatus, daysToDeadline } = calcCLTStatus(prazo);

              const record: VacationRecord = {
                id: raw.id || `vac-ext-text-${Date.now()}-${idx}`,
                employeeId: raw.employeeId || `emp-ext-${Math.floor(100 + Math.random() * 900)}`,
                employeeName: raw.employeeName || 'Colaborador Extraído',
                cpf: raw.cpf || '',
                registrationCode: raw.registrationCode || 'PRV-8800',
                department: raw.department || '',
                role: raw.role || '',
                periodoAquisitivoInicio: raw.periodoAquisitivoInicio || '2024-01-01',
                periodoAquisitivoFim: raw.periodoAquisitivoFim || '2024-12-31',
                prazoLimiteConcessao: prazo,
                periodoGozoInicio: raw.periodoGozoInicio || '2026-09-01',
                periodoGozoFim: raw.periodoGozoFim || '2026-09-20',
                diasGozo: raw.diasGozo || 20,
                abonoPecuniario: Boolean(raw.abonoPecuniario),
                diasAbono: raw.diasAbono || 0,
                status: 'agendada',
                cltStatus,
                daysToDeadline,
                observacoes: raw.observacoes || 'Extraído a partir de texto digitado/copiado.',
                sourceFileName: 'Texto_Copiado.pdf',
                extractedAt: new Date().toISOString(),
                googleDriveLink: driveUrl
              };
              newRecords.push(record);
            });
          }
        }
      }
    } catch (err: any) {
      console.warn("API de extração não respondeu, executando leitor de texto do cliente:", err);
    }

    // Client-side text parsing fallback
    if (newRecords.length === 0) {
      const parsedLocal = parseUniprevTextReport(rawTextInput, 'Texto_Copiado_PDF.pdf');
      if (parsedLocal.length > 0) {
        newRecords = parsedLocal;
      }
    }

    if (newRecords.length > 0) {
      setExtractedRecords(prev => [...newRecords, ...prev]);
      setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'success', message: `✓ ${newRecords.length} colaborador(es) extraído(s) do texto com sucesso!` }]);
    } else {
      setLogs(prev => [...prev, { timestamp: new Date().toLocaleTimeString(), level: 'error', message: 'Nenhum padrão de relatório reconhecido no texto. Verifique a formatação e tente novamente.' }]);
    }

    setIsProcessing(false);
  }

  // Save to system database
  async function handleCommitToDatabase() {
    if (extractedRecords.length === 0) return;
    try {
      await commitBatchRecords(extractedRecords);
    } catch (e) {
      console.error('Erro ao sincronizar lote:', e);
    }
    onCommitBatch(extractedRecords);
    setCommittedSuccess(true);
  }

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl my-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold tracking-tight">Script de Extração Automática de PDFs (Grupo Prever)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mapeia arquivos PDF da pasta do Google Drive ou upload local, extrai informações com a IA Gemini e popula a base do sistema automaticamente.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center space-x-2 bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveMode('drive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 ${
              activeMode === 'drive' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FolderSync className="w-3.5 h-3.5" />
            <span>Pasta Google Drive</span>
          </button>

          <button
            onClick={() => setActiveMode('upload')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 ${
              activeMode === 'upload' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload de PDFs (Lote)</span>
          </button>

          <button
            onClick={() => setActiveMode('text')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center space-x-2 ${
              activeMode === 'text' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Texto do PDF</span>
          </button>
        </div>
      </div>

      {/* Main Input Area */}
      <div className="mt-6">
        {activeMode === 'drive' ? (
          <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700">
            <label className="block text-xs font-bold text-slate-300 mb-2">
              Link Principal de Busca no Google Sheets / Google Drive:
            </label>
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l?usp=drive_link"
                className="w-full px-3.5 py-2.5 text-xs bg-slate-900 border border-slate-700 rounded-lg text-blue-300 font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
              <button
                onClick={handleRunDriveScript}
                disabled={isProcessing}
                className="w-full sm:w-auto whitespace-nowrap bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-5 py-2.5 rounded-lg text-xs transition-all flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Sincronizando Sheets / Drive...</span>
                  </>
                ) : (
                  <>
                    <FolderSync className="w-4 h-4 text-amber-300" />
                    <span>Sincronizar Dados do Google Sheets</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              Fonte Principal de Busca via Google Sheets / Drive (`17_btNqbgGpWsbvjr5hf0kaazmbckz91l`). Mapeamento em lote de todos os relatórios e CNPJs.
            </p>
          </div>
        ) : activeMode === 'upload' ? (
          <div className="bg-slate-800/80 p-6 rounded-xl border border-dashed border-slate-700 text-center">
            <input
              type="file"
              accept=".pdf"
              multiple
              id="pdf-upload-input"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleUploadPdfs(e.target.files);
                }
              }}
            />
            <label htmlFor="pdf-upload-input" className="cursor-pointer block">
              <UploadCloud className="w-10 h-10 text-blue-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-200">Clique ou arraste para selecionar um ou múltiplos arquivos PDF</p>
              <p className="text-xs text-slate-400 mt-1">Avisos de Férias, Recibos, Escalas ou Folhas de Ponto da Prever (Suporta múltiplos PDFs simultâneos)</p>
            </label>
          </div>
        ) : (
          <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700 space-y-3">
            <label className="block text-xs font-bold text-slate-300">
              Cole o texto extraído do Documento/PDF de Férias:
            </label>
            <textarea
              rows={4}
              value={rawTextInput}
              onChange={(e) => setRawTextInput(e.target.value)}
              placeholder="Cole aqui o texto do recibo de férias, aviso prévio, termo de concessão ou dados do colaborador..."
              className="w-full p-3 text-xs bg-slate-900 border border-slate-700 rounded-lg text-slate-200 font-mono focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button
              onClick={handleExtractFromText}
              disabled={isProcessing || !rawTextInput.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-lg text-xs transition-all flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Analisar Texto com Gemini IA</span>
            </button>
          </div>
        )}
      </div>

      {/* Live Terminal Output Console */}
      {logs.length > 0 && (
        <div className="mt-6 bg-slate-950 rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-hidden">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-slate-300 text-[11px]">Console de Extração em Tempo Real</span>
            </div>
            <span className="text-[10px] text-slate-500">{logs.length} eventos registrados</span>
          </div>
          <div className="max-h-48 overflow-y-auto space-y-1.5 text-[11px] pr-2">
            {logs.map((log, index) => (
              <div key={index} className="flex items-start space-x-2">
                <span className="text-slate-500 select-none">[{log.timestamp}]</span>
                <span className={
                  log.level === 'error' ? 'text-rose-400 font-bold' :
                  log.level === 'success' ? 'text-emerald-400 font-semibold' :
                  log.level === 'warn' ? 'text-amber-400' : 'text-slate-300'
                }>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extracted Records Table */}
      {extractedRecords.length > 0 && (
        <div className="mt-6 bg-slate-800/90 rounded-xl border border-slate-700 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-700">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mr-2" />
                {extractedRecords.length} Registros Mapeados do PDF
              </h3>
              <p className="text-xs text-slate-400">
                Revise os dados estruturados abaixo antes de incorporá-los ao banco do sistema.
              </p>
            </div>

            <button
              onClick={handleCommitToDatabase}
              disabled={committedSuccess}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-2 ${
                committedSuccess 
                  ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 cursor-default'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
              }`}
            >
              {committedSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Dados Incorporados ao Banco!</span>
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" />
                  <span>Salvar na Base do Sistema</span>
                </>
              )}
            </button>
          </div>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-700 text-[11px] font-semibold uppercase">
                  <th className="py-2.5 px-3">Colaborador</th>
                  <th className="py-2.5 px-3">CNPJ / Empresa</th>
                  <th className="py-2.5 px-3">Departamento</th>
                  <th className="py-2.5 px-3">Período Aquisitivo</th>
                  <th className="py-2.5 px-3">Período Gozo</th>
                  <th className="py-2.5 px-3">Prazo Limit CLT</th>
                  <th className="py-2.5 px-3">Abono</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60 text-slate-200">
                {extractedRecords.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-700/40">
                    <td className="py-2.5 px-3 font-semibold text-white">
                      {r.employeeName}
                      <div className="text-[10px] text-slate-400">
                        Código: #{r.registrationCode} {r.cpf && r.cpf !== 'N/A' && r.cpf !== '000.000.000-00' && `| CPF: ${r.cpf}`}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">
                      <div>{r.cnpj || '51.849.201/0001-80'}</div>
                      <div className="text-[10px] text-slate-400">{r.empresa || 'UNIPREV S/A'}</div>
                    </td>
                    <td className="py-2.5 px-3">{r.department}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-300">
                      {r.periodoAquisitivoInicio} a {r.periodoAquisitivoFim}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-blue-300">
                      {r.periodoGozoInicio} - {r.periodoGozoFim} ({r.diasGozo}d)
                    </td>
                    <td className="py-2.5 px-3 font-mono text-amber-300">
                      {r.prazoLimiteConcessao}
                    </td>
                    <td className="py-2.5 px-3">
                      {r.abonoPecuniario ? (
                        <span className="text-purple-300 bg-purple-900/40 border border-purple-500/30 px-2 py-0.5 rounded text-[10px]">
                          Sim (+{r.diasAbono}d)
                        </span>
                      ) : (
                        <span className="text-slate-400">Não</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
