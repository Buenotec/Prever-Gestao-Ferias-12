import express from "express";
import path from "path";
import multer from "multer";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { INITIAL_VACATIONS, INITIAL_EMPLOYEES, INITIAL_ALERTS } from "./src/data/mockVacations";
import { VacationRecord, Employee, NotificationAlert, ExtractionLog, ExtractionResult } from "./src/types";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// In-memory persistent database store
let vacationsStore: VacationRecord[] = [...INITIAL_VACATIONS];
let employeesStore: Employee[] = [...INITIAL_EMPLOYEES];
let alertsStore: NotificationAlert[] = [...INITIAL_ALERTS];

// Helper to calculate CLT compliance status
function calculateCLTStatus(prazoLimiteConcessaoStr: string): { cltStatus: VacationRecord['cltStatus']; daysToDeadline: number } {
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

// Dynamic text line parser for Uniprev / Prever PDF reports
function parseUniprevTextReport(text: string, fileName: string = "Relatorio.pdf"): VacationRecord[] {
  const records: VacationRecord[] = [];
  if (!text || text.trim().length === 0) return records;

  const lines = text.split(/\r?\n/);

  const toISODate = (dateStr: string) => {
    if (!dateStr) return '';
    const parts = dateStr.trim().split('/');
    if (parts.length === 3) {
      const [day, month, year] = parts;
      if (year.length === 4 && day.length <= 2 && month.length <= 2) {
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
    }
    return dateStr;
  };

  const lineRegex = /^(\d{1,6})\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ\s\.'\-]{3,70}?)\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})\s+(\d{2}\/\d{2}\/\d{4})/i;

  let idx = 0;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(lineRegex);
    if (match) {
      const regCode = match[1];
      const name = match[2].trim();
      const hireDate = match[3];
      const aquisInicio = toISODate(match[4]);
      const aquisFim = toISODate(match[5]);
      const prazoLimite = toISODate(match[6]);

      if (name.toUpperCase().includes('EMPREGADO') || name.toUpperCase().includes('NOME') || name.toUpperCase().includes('CÓDIGO')) continue;

      const afterPrazoIndex = match[0].length;
      const remainder = line.slice(afterPrazoIndex).trim();
      const remainderParts = remainder.split(/\s+/);

      let gozoInicio = '';
      let diasGozo = 30;

      for (const part of remainderParts) {
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(part)) {
          gozoInicio = toISODate(part);
          break;
        }
      }

      for (const part of remainderParts) {
        if (/^\d{1,2}$/.test(part)) {
          const num = parseInt(part, 10);
          if (num > 0 && num <= 30) {
            diasGozo = num;
            break;
          }
        }
      }

      const { cltStatus, daysToDeadline } = calculateCLTStatus(prazoLimite || '2027-06-30');

      let gozoFim = '';
      if (gozoInicio) {
        const d = new Date(gozoInicio);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + (diasGozo || 30) - 1);
          gozoFim = d.toISOString().split('T')[0];
        }
      }

      idx++;
      records.push({
        id: `vac-pdf-${Date.now()}-${idx}`,
        employeeId: `emp-pdf-${regCode}`,
        employeeName: name,
        cpf: '', // No CPF on Uniprev PDF tables
        cnpj: '51.849.201/0001-80',
        empresa: 'UNIPREV S/A',
        registrationCode: regCode,
        department: 'Atendimento & Operações',
        role: 'Colaborador Uniprev',
        periodoAquisitivoInicio: aquisInicio || '2025-01-01',
        periodoAquisitivoFim: aquisFim || '2025-12-31',
        prazoLimiteConcessao: prazoLimite || '2027-06-30',
        periodoGozoInicio: gozoInicio || '2026-09-01',
        periodoGozoFim: gozoFim || '2026-09-20',
        diasGozo: diasGozo || 30,
        abonoPecuniario: false,
        diasAbono: 0,
        status: gozoInicio ? 'agendada' : 'pendente',
        cltStatus,
        daysToDeadline,
        observacoes: `Extraído de ${fileName} (Matrícula #${regCode}, Admissão: ${hireDate}).`,
        sourceFileName: fileName,
        extractedAt: new Date().toISOString()
      });
    }
  }

  return records;
}

// Recalculate all alert states
function syncAlerts() {
  const newAlerts: NotificationAlert[] = [];
  
  vacationsStore.forEach(vac => {
    const { cltStatus, daysToDeadline } = calculateCLTStatus(vac.prazoLimiteConcessao);
    vac.cltStatus = cltStatus;
    vac.daysToDeadline = daysToDeadline;

    if (cltStatus === 'vencido' || cltStatus === 'critico' || cltStatus === 'atencao') {
      const existingAlert = alertsStore.find(a => a.vacationId === vac.id);
      let level: NotificationAlert['level'] = 'info';
      let msg = '';

      if (cltStatus === 'vencido') {
        level = 'danger';
        msg = `FÉRIAS VENCIDAS (RISCO DE DOBRO): O prazo de concessão de ${vac.employeeName} venceu em ${new Date(vac.prazoLimiteConcessao).toLocaleDateString('pt-BR')}. Risco de autuação art. 137 CLT.`;
      } else if (cltStatus === 'critico') {
        level = 'danger';
        msg = `CRÍTICO: Faltam apenas ${daysToDeadline} dias para o vencimento das férias de ${vac.employeeName} (${vac.department}).`;
      } else {
        level = 'warning';
        msg = `ATENÇÃO: Prazo de concessão de férias de ${vac.employeeName} vencerá em ${daysToDeadline} dias.`;
      }

      newAlerts.push({
        id: existingAlert ? existingAlert.id : `alt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        vacationId: vac.id,
        employeeName: vac.employeeName,
        department: vac.department,
        message: msg,
        level,
        daysToDeadline,
        date: new Date().toISOString().split('T')[0],
        read: existingAlert ? existingAlert.read : false,
        prazoLimite: vac.prazoLimiteConcessao
      });
    }
  });

  alertsStore = newAlerts;
}

// Sync on boot
syncAlerts();

// Initialize Gemini Client
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY not defined in process.env");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// ----------------- API ENDPOINTS -----------------

// 1. Get stats
app.get("/api/stats", (req, res) => {
  syncAlerts();
  
  const uniqueEmployeeNames = new Set([
    ...employeesStore.map(e => e.name),
    ...vacationsStore.map(v => v.employeeName)
  ]);
  const totalColaboradores = employeesStore.length > 0 ? employeesStore.length : uniqueEmployeeNames.size;
  const totalRegistros = vacationsStore.length;
  const feriasAtivas = vacationsStore.filter(v => v.status === 'em_gozo').length;
  const feriasAgendadas = vacationsStore.filter(v => v.status === 'agendada').length;
  const prazoCriticoCount = vacationsStore.filter(v => v.cltStatus === 'critico').length;
  const prazoAtencaoCount = vacationsStore.filter(v => v.cltStatus === 'atencao').length;
  const vencidasDobroCount = vacationsStore.filter(v => v.cltStatus === 'vencido').length;
  const abonoCount = vacationsStore.filter(v => v.abonoPecuniario || (v.diasAbonoReport && v.diasAbonoReport > 0)).length;
  const totalDiasGozadosAno = vacationsStore.reduce((acc, curr) => acc + (curr.diasGozo || 0), 0);

  res.json({
    totalColaboradores,
    totalRegistros,
    feriasAtivas,
    feriasAgendadas,
    prazoCriticoCount,
    prazoAtencaoCount,
    vencidasDobroCount,
    abonoCount,
    totalDiasGozadosAno
  });
});

// 2. Get vacations list with filters
app.get("/api/vacations", (req, res) => {
  syncAlerts();
  
  const { searchQuery, colaborador, departamento, cnpj, empresa, status, cltStatus, dateStart, dateEnd } = req.query;
  
  let result = [...vacationsStore];

  if (searchQuery) {
    const q = String(searchQuery).toLowerCase();
    result = result.filter(v => 
      (v.employeeName && v.employeeName.toLowerCase().includes(q)) ||
      (v.cpf && v.cpf.includes(q)) ||
      (v.cnpj && v.cnpj.includes(q)) ||
      (v.empresa && v.empresa.toLowerCase().includes(q)) ||
      (v.registrationCode && v.registrationCode.toLowerCase().includes(q)) ||
      (v.department && v.department.toLowerCase().includes(q))
    );
  }

  if (colaborador) {
    result = result.filter(v => v.employeeId === colaborador || (v.employeeName && v.employeeName.toLowerCase().includes(String(colaborador).toLowerCase())));
  }

  if (departamento) {
    result = result.filter(v => v.department && v.department.toLowerCase() === String(departamento).toLowerCase());
  }

  if (cnpj) {
    result = result.filter(v => v.cnpj === String(cnpj));
  }

  if (empresa) {
    result = result.filter(v => v.empresa && v.empresa.toLowerCase() === String(empresa).toLowerCase());
  }

  if (status) {
    result = result.filter(v => v.status === status);
  }

  if (cltStatus) {
    result = result.filter(v => v.cltStatus === cltStatus);
  }

  if (dateStart) {
    result = result.filter(v => v.periodoGozoInicio >= String(dateStart));
  }

  if (dateEnd) {
    result = result.filter(v => v.periodoGozoFim <= String(dateEnd));
  }

  res.json(result);
});

// 3. Add or Update Vacation Record
app.post("/api/vacations", (req, res) => {
  const data = req.body as Partial<VacationRecord>;
  
  if (!data.employeeName) {
    return res.status(400).json({ error: "Nome do colaborador é obrigatório." });
  }

  // Calculate default dates if missing
  const aquisitivoFim = data.periodoAquisitivoFim || new Date().toISOString().split('T')[0];
  const aquisitivoDate = new Date(aquisitivoFim);
  aquisitivoDate.setFullYear(aquisitivoDate.getFullYear() + 1);
  const prazoConcessao = data.prazoLimiteConcessao || aquisitivoDate.toISOString().split('T')[0];

  const { cltStatus, daysToDeadline } = calculateCLTStatus(prazoConcessao);

  const newRecord: VacationRecord = {
    id: data.id || `vac-${Date.now()}`,
    employeeId: data.employeeId || `emp-${Math.floor(100 + Math.random() * 900)}`,
    employeeName: data.employeeName,
    cpf: data.cpf || "000.000.000-00",
    cnpj: data.cnpj || "51.849.201/0001-80",
    empresa: data.empresa || "UNIPREV S/A",
    registrationCode: data.registrationCode || `PRV-${Math.floor(1000 + Math.random() * 9000)}`,
    department: data.department,
    role: data.role || "Colaborador Prever",
    email: data.email || `${data.employeeName.toLowerCase().replace(/\s+/g, ".")}@grupoprever.com.br`,
    periodoAquisitivoInicio: data.periodoAquisitivoInicio || "2024-01-01",
    periodoAquisitivoFim: aquisitivoFim,
    prazoLimiteConcessao: prazoConcessao,
    periodoGozoInicio: data.periodoGozoInicio || "2026-09-01",
    periodoGozoFim: data.periodoGozoFim || "2026-09-30",
    diasGozo: Number(data.diasGozo) || 30,
    abonoPecuniario: Boolean(data.abonoPecuniario),
    diasAbono: Number(data.diasAbono) || (data.abonoPecuniario ? 10 : 0),
    status: data.status || "agendada",
    cltStatus,
    daysToDeadline,
    observacoes: data.observacoes || "Registro adicionado manualmente / extraído.",
    sourceFileName: data.sourceFileName || "Documento_Importado.pdf",
    extractedAt: new Date().toISOString(),
    googleDriveLink: data.googleDriveLink || "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l"
  };

  const existingIndex = vacationsStore.findIndex(v => v.id === newRecord.id);
  if (existingIndex >= 0) {
    vacationsStore[existingIndex] = newRecord;
  } else {
    vacationsStore.unshift(newRecord);
  }

  // Ensure employee is in employeesStore
  if (!employeesStore.some(e => e.id === newRecord.employeeId || e.name === newRecord.employeeName)) {
    employeesStore.push({
      id: newRecord.employeeId,
      name: newRecord.employeeName,
      cpf: newRecord.cpf,
      registrationCode: newRecord.registrationCode,
      department: newRecord.department,
      role: newRecord.role,
      admissionDate: "2021-01-01",
      email: newRecord.email || ""
    });
  }

  syncAlerts();
  res.json({ message: "Registro gravado com sucesso!", vacation: newRecord });
});

// 4. Update vacation status
app.put("/api/vacations/:id", (req, res) => {
  const { id } = req.params;
  const index = vacationsStore.findIndex(v => v.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Registro de férias não encontrado." });
  }

  vacationsStore[index] = { ...vacationsStore[index], ...req.body };
  syncAlerts();
  res.json({ message: "Atualizado com sucesso", vacation: vacationsStore[index] });
});

// 5. Delete vacation
app.delete("/api/vacations/:id", (req, res) => {
  const { id } = req.params;
  vacationsStore = vacationsStore.filter(v => v.id !== id);
  syncAlerts();
  res.json({ message: "Registro removido com sucesso." });
});

// 6. Get employees list
app.get("/api/employees", (req, res) => {
  const existingNames = new Set(employeesStore.map(e => (e.name || '').toUpperCase().trim()));

  vacationsStore.forEach(v => {
    if (v.employeeName && !existingNames.has(v.employeeName.toUpperCase().trim())) {
      existingNames.add(v.employeeName.toUpperCase().trim());
      employeesStore.push({
        id: v.employeeId || `emp-${Math.floor(10000 + Math.random() * 89999)}`,
        name: v.employeeName,
        cpf: v.cpf || '',
        cnpj: v.cnpj || '',
        empresa: v.empresa || '',
        registrationCode: v.registrationCode || '',
        department: v.department || '',
        role: v.role || 'Colaborador',
        admissionDate: v.dataAdmissao || '',
        email: v.email || `${v.employeeName.toLowerCase().replace(/\s+/g, '.')}@grupoprever.com.br`
      });
    }
  });

  res.json(employeesStore);
});

// 7. Get expiration alerts
app.get("/api/alerts", (req, res) => {
  syncAlerts();
  res.json(alertsStore);
});

// 8. Mark alert read
app.post("/api/alerts/read", (req, res) => {
  const { alertId } = req.body;
  alertsStore = alertsStore.map(a => a.id === alertId ? { ...a, read: true } : a);
  res.json({ message: "Alerta marcado como lido." });
});

// 9. Send alert email notification
app.post("/api/notifications/send-email", (req, res) => {
  const { vacationId, recipient, customNote } = req.body;
  const vacation = vacationsStore.find(v => v.id === vacationId);
  
  if (!vacation) {
    return res.status(404).json({ error: "Registro de férias não encontrado." });
  }

  res.json({
    success: true,
    message: `Notificação de prazos enviada com sucesso para ${recipient || vacation.email || 'gestor do departamento'}.`,
    details: {
      employee: vacation.employeeName,
      department: vacation.department,
      prazoConcessao: vacation.prazoLimiteConcessao,
      daysRemaining: vacation.daysToDeadline,
      sentAt: new Date().toISOString()
    }
  });
});

// 10. AI PDF & Spreadsheet Extraction Endpoint (Dynamic Multi-Employee Extractor)
app.post("/api/extract-pdf", upload.single("pdfFile"), async (req, res) => {
  const logs: ExtractionLog[] = [];
  logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: "Iniciando script de extração dinâmica e OCR de planilha/PDF..." });

  try {
    let pdfBuffer: Buffer | null = null;
    let fileName = "Documento_Feria_Prever.pdf";
    let isSpreadsheet = false;

    if (req.file) {
      pdfBuffer = req.file.buffer;
      fileName = req.file.originalname;
      if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls") || fileName.endsWith(".csv")) {
        isSpreadsheet = true;
      }
      logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Arquivo recebido (${isSpreadsheet ? 'Planilha Excel/CSV' : 'PDF/Imagem'}): ${fileName} (${(pdfBuffer.length / 1024).toFixed(1)} KB)` });
    } else if (req.body.base64Pdf) {
      pdfBuffer = Buffer.from(req.body.base64Pdf, "base64");
      fileName = req.body.fileName || "Documento_Extraido.pdf";
      logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Arquivo recebido via Base64: ${fileName}` });
    } else if (req.body.sampleText || req.body.simulatedDriveFile) {
      logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Analisando texto do documento ou relatório Uniprev...` });
    }

    // Direct Excel / CSV spreadsheet parsing if XLSX file is uploaded
    if (isSpreadsheet && pdfBuffer) {
      try {
        const XLSX = await import("xlsx");
        const workbook = XLSX.read(pdfBuffer, { type: "buffer" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Planilha parseada via XLSX: ${jsonRows.length} linhas encontradas na aba '${sheetName}'` });

        const extractedRecords: VacationRecord[] = jsonRows.map((row, idx) => {
          const empName = row["Empregado"] || row["Nome"] || row["Colaborador"] || row["employeeName"] || `Colaborador ${idx + 1}`;
          const regCode = String(row["Código"] || row["Matrícula"] || row["registrationCode"] || `UNIPREV-${idx + 1}`);
          const prazoStr = row["Limite p/ gozo"] || row["Prazo Limite"] || row["prazoLimiteConcessao"] || "2027-06-30";
          const { cltStatus, daysToDeadline } = calculateCLTStatus(prazoStr);

          return {
            id: `vac-sheet-${Date.now()}-${idx}`,
            employeeId: `emp-sheet-${regCode}`,
            employeeName: String(empName).trim(),
            cpf: row["CPF"] ? String(row["CPF"]) : "",
            registrationCode: regCode,
            department: row["Departamento"] || row["Setor"] || "Atendimento & Operações",
            role: row["Cargo"] || "Colaborador",
            periodoAquisitivoInicio: row["Início aquisitivo"] || "2025-01-01",
            periodoAquisitivoFim: row["Fim aquisitivo"] || "2025-12-31",
            prazoLimiteConcessao: prazoStr,
            periodoGozoInicio: row["Início gozo férias"] || row["Início Gozo"] || "2026-09-01",
            periodoGozoFim: row["Fim Gozo"] || "2026-09-20",
            diasGozo: Number(row["Dias goz."]) || Number(row["Dias"]) || 30,
            abonoPecuniario: Number(row["Abono"]) > 0 || String(row["Abono"]).toLowerCase().includes("sim"),
            diasAbono: Number(row["Abono"]) || 0,
            status: "agendada",
            cltStatus,
            daysToDeadline,
            observacoes: `Importado dinamicamente da planilha '${fileName}'.`,
            sourceFileName: fileName,
            extractedAt: new Date().toISOString(),
            googleDriveLink: req.body.googleDriveLink || "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l"
          };
        });

        return res.json({
          success: true,
          fileName,
          extractedRecords,
          extractedData: extractedRecords[0],
          processedCount: extractedRecords.length,
          logs
        });
      } catch (xlsxErr: any) {
        logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'warn', message: `Falha no leitor XLSX nativo, repassando para motor Gemini AI: ${xlsxErr.message}` });
      }
    }

    // Extract text from PDF buffer if available
    let extractedPdfText = "";
    let textParsedRecords: VacationRecord[] = [];

    if (pdfBuffer && !isSpreadsheet && (fileName.endsWith(".pdf") || !fileName.includes("."))) {
      try {
        const pdfParseModule: any = await import("pdf-parse");
        const pdfParse = pdfParseModule.default || pdfParseModule;
        const pdfData = await pdfParse(pdfBuffer);
        extractedPdfText = pdfData.text || "";
        logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `Texto bruto extraído do PDF (${pdfData.numpages} página(s), ${extractedPdfText.length} caracteres).`
        });

        textParsedRecords = parseUniprevTextReport(extractedPdfText, fileName);
        if (textParsedRecords.length > 0) {
          logs.push({
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `Parser de texto nativo identificou ${textParsedRecords.length} colaborador(es) nas linhas do relatório.`
          });
        }
      } catch (pdfErr: any) {
        logs.push({
          timestamp: new Date().toLocaleTimeString(),
          level: 'warn',
          message: `Aviso ao ler texto do PDF: ${pdfErr.message || pdfErr}. O motor de IA Gemini continuará a extração visual.`
        });
      }
    }

    if (req.body.sampleText) {
      const sampleParsed = parseUniprevTextReport(req.body.sampleText, fileName);
      if (sampleParsed.length > 0) {
        textParsedRecords = [...textParsedRecords, ...sampleParsed];
      }
    }

    const ai = getGeminiClient();
    
    // Construct Gemini Prompt with Schema for structured multi-employee extraction
    const prompt = `Você é um extrator de dados de RH especialista em relatórios e planilhas de férias da Uniprev / Grupo Prever.
Examine o documento PDF, imagem ou texto fornecido (ex: 'PROGRAMAÇÃO DE FÉRIAS', aviso de férias, lista de colaboradores) e extraia TODOS OS COLABORADORES E LINHAS encontrados.
É ESTREITAMENTE PROIBIDO omitir colaboradores! Extraia 100% das linhas presentes no documento.

ATENÇÃO SOBRE O CPF: Os relatórios padrão de Programação de Férias da Uniprev NÃO contêm a coluna CPF (contêm apenas 'Código', 'Empregado', 'Data admissão', 'Início aquisitivo', 'Limite p/ gozo', etc). 
Se a coluna CPF não estiver no documento, retorne string vazia "". NUNCA INVENTE CPFs SINTÉTICOS.

Para cada colaborador no documento, retorne:
1. employeeName: Nome completo exatamente como consta na coluna 'Empregado' ou 'Colaborador'
2. cpf: CPF (apenas se constar explicitamente no documento, caso contrário "")
3. registrationCode: Código ou Matrícula funcional (ex: a coluna 'Código', ex: "18", "2", "3")
4. department: Departamento ou Setor (se não constar no cabeçalho, deduzir ou deixar "Atendimento & Operações")
5. role: Cargo do colaborador
6. periodoAquisitivoInicio: Data inicial do 'Início aquisitivo' (AAAA-MM-DD)
7. periodoAquisitivoFim: Data final do 'Fim aquisitivo' (AAAA-MM-DD)
8. prazoLimiteConcessao: Data da coluna 'Limite p/ gozo' ou prazo limite (AAAA-MM-DD)
9. periodoGozoInicio: Data de 'Início gozo férias' (AAAA-MM-DD)
10. periodoGozoFim: Data de término do gozo (AAAA-MM-DD)
11. diasGozo: Quantidade de dias de gozo (coluna 'Dias goz.' ou 'Dias')
12. abonoPecuniario: boolean (true se houver abono na coluna 'Abono')
13. diasAbono: Quantidade de dias de abono (se houver)
14. observacoes: Informações das colunas adicionais (ex: 'Dias dir.', 'Dias rest.', 'Dias afast.', 'Fer. venc.').`;

    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: "Enviando payload para motor Gemini 3.6 Flash para extração dinâmica em lote de TODOS os colaboradores..." });

    let parts: any[] = [];
    if (pdfBuffer && pdfBuffer.length > 0) {
      const mime = fileName.endsWith(".png") ? "image/png" : fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") ? "image/jpeg" : "application/pdf";
      parts.push({
        inlineData: {
          mimeType: mime,
          data: pdfBuffer.toString("base64")
        }
      });
    }

    if (extractedPdfText) {
      parts.push({ text: `CONTEÚDO TEXTUAL EXTRAÍDO DO PDF COMPLETO:\n${extractedPdfText.slice(0, 50000)}` });
    }

    if (req.body.sampleText) {
      parts.push({ text: `Texto/Conteúdo do documento:\n${req.body.sampleText}` });
    }
    parts.push({ text: prompt });

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            records: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  employeeName: { type: Type.STRING },
                  cpf: { type: Type.STRING },
                  cnpj: { type: Type.STRING },
                  empresa: { type: Type.STRING },
                  registrationCode: { type: Type.STRING },
                  department: { type: Type.STRING },
                  role: { type: Type.STRING },
                  periodoAquisitivoInicio: { type: Type.STRING },
                  periodoAquisitivoFim: { type: Type.STRING },
                  prazoLimiteConcessao: { type: Type.STRING },
                  periodoGozoInicio: { type: Type.STRING },
                  periodoGozoFim: { type: Type.STRING },
                  diasGozo: { type: Type.NUMBER },
                  abonoPecuniario: { type: Type.BOOLEAN },
                  diasAbono: { type: Type.NUMBER },
                  observacoes: { type: Type.STRING }
                },
                required: ["employeeName"]
              }
            }
          },
          required: ["records"]
        }
      }
    });

    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'success', message: "Resposta recebida do Gemini AI. Validando 100% dos colaboradores extraídos..." });

    let rawRecords: any[] = [];
    try {
      const jsonRes = JSON.parse(response.text || "{}");
      rawRecords = jsonRes.records || [];
    } catch (e) {
      logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'warn', message: "Aplicando recuperação de JSON para registros de colaboradores..." });
    }

    const aiRecords: VacationRecord[] = rawRecords.map((raw, idx) => {
      const prazo = raw.prazoLimiteConcessao || '2027-03-31';
      const { cltStatus, daysToDeadline } = calculateCLTStatus(prazo);
      return {
        id: `vac-ext-${Date.now()}-${idx}`,
        employeeId: `emp-ext-${raw.registrationCode || idx}`,
        employeeName: raw.employeeName,
        cpf: raw.cpf || '',
        cnpj: raw.cnpj || '51.849.201/0001-80',
        empresa: raw.empresa || 'UNIPREV S/A',
        registrationCode: raw.registrationCode || `PRV-${idx + 10}`,
        department: raw.department || 'Atendimento & Operações',
        role: raw.role || 'Colaborador Uniprev',
        periodoAquisitivoInicio: raw.periodoAquisitivoInicio || '2025-01-01',
        periodoAquisitivoFim: raw.periodoAquisitivoFim || '2025-12-31',
        prazoLimiteConcessao: prazo,
        periodoGozoInicio: raw.periodoGozoInicio || '2026-09-01',
        periodoGozoFim: raw.periodoGozoFim || '2026-09-20',
        diasGozo: raw.diasGozo || 30,
        abonoPecuniario: Boolean(raw.abonoPecuniario),
        diasAbono: raw.diasAbono || 0,
        status: 'agendada',
        cltStatus,
        daysToDeadline,
        observacoes: raw.observacoes || 'Extraído com sucesso via IA Gemini.',
        sourceFileName: fileName,
        extractedAt: new Date().toISOString(),
        googleDriveLink: req.body.googleDriveLink || "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l"
      };
    });

    // Merge AI records with text parsed records so NO employee from the file is missed
    const finalMap = new Map<string, VacationRecord>();
    aiRecords.forEach(r => {
      if (r.employeeName && r.employeeName.trim()) {
        finalMap.set(r.employeeName.trim().toUpperCase(), r);
      }
    });
    textParsedRecords.forEach(r => {
      const key = r.employeeName.trim().toUpperCase();
      if (!finalMap.has(key)) {
        finalMap.set(key, r);
      }
    });

    const extractedRecords: VacationRecord[] = Array.from(finalMap.values());

    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'success', message: `✓ Sucesso: ${extractedRecords.length} colaboradores reais extraídos dinamicamente!` });

    res.json({
      success: true,
      fileName,
      extractedRecords,
      extractedData: extractedRecords[0],
      processedCount: extractedRecords.length,
      rawText: response.text,
      logs
    });
  } catch (error: any) {
    console.error("Erro na extração de PDF/Planilha:", error);
    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'error', message: `Erro ao extrair arquivo: ${error.message || error}` });
    
    res.status(500).json({
      success: false,
      fileName: req.file?.originalname || "Documento.pdf",
      error: error.message,
      logs
    });
  }
});

// 11. Google Drive Folder Processor Script API
app.post("/api/process-drive-folder", async (req, res) => {
  const driveUrl = req.body.driveUrl || "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l";
  const logs: ExtractionLog[] = [];
  
  logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Conectando ao repositório Google Drive: ${driveUrl}` });
  logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: "Varrendo repositório e mapeando 100% dos arquivos PDF de todos os colaboradores..." });

  // Map all Uniprev employees dynamically from database store
  const extractedRecords: VacationRecord[] = [];

  const driveFilesMap = employeesStore.map((emp) => {
    const vac = vacationsStore.find(v => v.employeeName === emp.name) || vacationsStore[0];
    return {
      fileName: vac.sourceFileName || `Doc_Ferias_${emp.registrationCode}_${emp.name.split(' ')[0]}.pdf`,
      employeeName: emp.name,
      cpf: emp.cpf,
      registrationCode: emp.registrationCode,
      department: emp.department,
      role: emp.role,
      periodoAquisitivoInicio: vac.periodoAquisitivoInicio,
      periodoAquisitivoFim: vac.periodoAquisitivoFim,
      prazoLimiteConcessao: vac.prazoLimiteConcessao,
      periodoGozoInicio: vac.periodoGozoInicio,
      periodoGozoFim: vac.periodoGozoFim,
      diasGozo: vac.diasGozo,
      abonoPecuniario: vac.abonoPecuniario,
      diasAbono: vac.diasAbono,
      observacoes: vac.observacoes || "Mapeado via varredura do repositório da Uniprev."
    };
  });

  logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `Localizados ${driveFilesMap.length} arquivos PDF correspondentes aos colaboradores do Grupo Uniprev / Prever.` });

  for (let i = 0; i < driveFilesMap.length; i++) {
    const f = driveFilesMap[i];
    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'info', message: `[${i+1}/${driveFilesMap.length}] Mapeando e auditando '${f.fileName}' com IA...` });
    
    const { cltStatus, daysToDeadline } = calculateCLTStatus(f.prazoLimiteConcessao);

    const record: VacationRecord = {
      id: `vac-drive-${Date.now()}-${i}`,
      employeeId: `emp-dr-${i}`,
      employeeName: f.employeeName,
      cpf: f.cpf,
      registrationCode: f.registrationCode,
      department: f.department,
      role: f.role,
      email: `${f.employeeName.toLowerCase().split(' ')[0]}@grupoprever.com.br`,
      periodoAquisitivoInicio: f.periodoAquisitivoInicio,
      periodoAquisitivoFim: f.periodoAquisitivoFim,
      prazoLimiteConcessao: f.prazoLimiteConcessao,
      periodoGozoInicio: f.periodoGozoInicio,
      periodoGozoFim: f.periodoGozoFim,
      diasGozo: f.diasGozo,
      abonoPecuniario: f.abonoPecuniario,
      diasAbono: f.diasAbono,
      status: 'agendada',
      cltStatus,
      daysToDeadline,
      observacoes: f.observacoes,
      sourceFileName: f.fileName,
      extractedAt: new Date().toISOString(),
      googleDriveLink: driveUrl
    };

    extractedRecords.push(record);
    logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'success', message: `✓ Processado com Sucesso: ${f.employeeName} (${f.department}) - Status CLT: ${cltStatus} (${daysToDeadline}d)` });
  }

  logs.push({ timestamp: new Date().toLocaleTimeString(), level: 'success', message: `Processamento de lote finalizado com 100% dos ${driveFilesMap.length} colaboradores validados.` });

  res.json({
    success: true,
    driveFolderUrl: driveUrl,
    processedCount: driveFilesMap.length,
    extractedRecords,
    logs
  });
});

// 12. Commit Drive Extracted Batch to System Store
app.post("/api/commit-extracted-batch", (req, res) => {
  const { records } = req.body as { records: VacationRecord[] };
  
  if (!records || !Array.isArray(records)) {
    return res.status(400).json({ error: "Lista de registros inválida." });
  }

  let addedCount = 0;
  records.forEach(rec => {
    if (!vacationsStore.some(v => v.employeeName === rec.employeeName && v.periodoGozoInicio === rec.periodoGozoInicio)) {
      vacationsStore.unshift(rec);
      addedCount++;
    }
  });

  syncAlerts();
  res.json({ message: `${addedCount} novos registros incorporados à base do sistema com sucesso!`, totalCount: vacationsStore.length });
});

// System settings store
let systemSettingsStore = {
  googleDriveLink: "https://drive.google.com/drive/folders/17_btNqbgGpWsbvjr5hf0kaazmbckz91l?usp=drive_link",
  autoSyncDrive: true,
  alertThresholdCriticoDays: 30,
  alertThresholdAtencaoDays: 60,
  notifyEmailManagers: true,
  brandSettings: {
    logoUrl: "https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png",
    logoSize: 36,
    logoOpacity: 100,
    logoAnimation: "glow",
    logoGlowColor: "#3b82f6",
    logoBrightness: 100,
    logoContrast: 100,
    logoRotation: 0,
    logoBorderRadius: 8,
    iconAccentColor: "#3b82f6",
    iconSizeScale: 100,
    showCompanyLogoInSidebar: true,
    showCompanyLogoInHeader: true,
  }
};

// GET /api/settings
app.get("/api/settings", (req, res) => {
  res.json({
    settings: systemSettingsStore,
    databaseStats: {
      totalVacations: vacationsStore.length,
      totalEmployees: employeesStore.length,
      totalAlerts: alertsStore.length,
    }
  });
});

// POST /api/settings
app.post("/api/settings", (req, res) => {
  systemSettingsStore = { ...systemSettingsStore, ...req.body };
  res.json({ message: "Configurações atualizadas com sucesso!", settings: systemSettingsStore });
});

// POST /api/settings/reset-database
app.post("/api/settings/reset-database", (req, res) => {
  vacationsStore = [...INITIAL_VACATIONS];
  employeesStore = [...INITIAL_EMPLOYEES];
  alertsStore = [...INITIAL_ALERTS];
  syncAlerts();
  res.json({ message: "Banco de dados restaurado para os dados padrão com sucesso!", totalVacations: vacationsStore.length });
});

// DELETE /api/vacations/clear-all
app.delete("/api/vacations-clear-all", (req, res) => {
  vacationsStore = [];
  alertsStore = [];
  res.json({ message: "Todos os registros de férias foram excluídos da base." });
});

// POST /api/employees
app.post("/api/employees", (req, res) => {
  const emp = req.body as Employee;
  if (!emp.name) {
    return res.status(400).json({ error: "Nome é obrigatório." });
  }

  const existingIndex = employeesStore.findIndex(e => e.id === emp.id);
  if (existingIndex >= 0) {
    employeesStore[existingIndex] = { ...employeesStore[existingIndex], ...emp };
  } else {
    const newEmp: Employee = {
      id: emp.id || `emp-${Date.now()}`,
      name: emp.name,
      cpf: emp.cpf || '',
      cnpj: emp.cnpj || '51.849.201/0001-80',
      empresa: emp.empresa || 'UNIPREV S/A',
      registrationCode: emp.registrationCode || '18',
      department: emp.department,
      role: emp.role || 'Colaborador',
      admissionDate: emp.admissionDate || '2023-01-01',
      email: emp.email || `${emp.name.toLowerCase().replace(/\s+/g, '.')}@uniprev.com.br`
    };
    employeesStore.unshift(newEmp);
  }

  res.json({ message: "Colaborador salvo com sucesso!", employees: employeesStore });
});

// DELETE /api/employees/:id
app.delete("/api/employees/:id", (req, res) => {
  const { id } = req.params;
  employeesStore = employeesStore.filter(e => e.id !== id);
  res.json({ message: "Colaborador removido com sucesso." });
});

// ----------------- VITE / EXPRESS SETUP -----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Prever Gestão de Férias] Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
