import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { VacationRecord } from '../types';

// Prever Logo Helper
const PREVER_LOGO_URL = 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';

interface LogoData {
  base64: string;
  aspect: number;
}

let cachedLogoData: LogoData | null = null;

export async function loadPreverLogo(): Promise<LogoData | null> {
  if (cachedLogoData) return cachedLogoData;

  // Try Image object first
  try {
    const logoData = await new Promise<LogoData | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.src = PREVER_LOGO_URL;
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const base64 = canvas.toDataURL('image/png');
            const aspect = img.width / (img.height || 1);
            resolve({ base64, aspect });
            return;
          }
        } catch (e) {
          console.warn('Canvas conversion failed, falling back to fetch', e);
        }
        resolve(null);
      };
      img.onerror = () => resolve(null);
    });

    if (logoData) {
      cachedLogoData = logoData;
      return logoData;
    }
  } catch (e) {
    console.warn('Image load error', e);
  }

  // Fallback to fetch
  try {
    const res = await fetch(PREVER_LOGO_URL);
    const blob = await res.blob();
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const aspect = await new Promise<number>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.width / (img.height || 1));
      img.onerror = () => resolve(2.8);
      img.src = base64;
    });

    cachedLogoData = { base64, aspect };
    return cachedLogoData;
  } catch (e) {
    console.warn('Fetch logo failed', e);
    return null;
  }
}

// Helper for BR date formatting
function formatDateBR(dateStr?: string) {
  if (!dateStr) return 'N/I';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getCLTStatusTextLabel(status: VacationRecord['cltStatus'], days: number): string {
  if (status === 'vencido') return `VENCIDO (${Math.abs(days)}d atraso)`;
  if (status === 'critico') return `CRÍTICO (Vence em ${days}d)`;
  if (status === 'atencao') return `ATENÇÃO (Vence em ${days}d)`;
  return 'Em dia';
}

// 1. Generate Official Vacation Notice / Recibo de Férias (CLT Art. 135)
export async function generateVacationNoticePDF(record: VacationRecord) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(30, 58, 138); // Dark blue Prever brand
  doc.rect(0, 0, 210, 28, 'F');
  
  if (logoData) {
    const h = 18;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('GRUPO PREVER - ASSISTÊNCIA FAMILIAR', 14 + w + 4, 16);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Aviso e Recibo de Concessão de Férias - CLT Art. 135', 14 + w + 4, 22);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('GRUPO PREVER - ASSISTÊNCIA FAMILIAR', 14, 18);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Aviso e Recibo de Concessão de Férias - CLT Art. 135', 130, 22);
  }

  // Document Title
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('AVISO PRÉVIO DE FÉRIAS INDIVIDUAIS', 14, 42);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}`, 145, 42);

  // Employee Information Box
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 48, 182, 42, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.text('1. DADOS DO COLABORADOR E EMPRESA', 18, 55);
  doc.setFont('helvetica', 'normal');
  
  doc.text(`Colaborador: ${record.employeeName}`, 18, 63);
  doc.text(`Matrícula: ${record.registrationCode}`, 120, 63);
  doc.text(`CPF: ${record.cpf || ''}`, 18, 71);
  doc.text(`Empresa / CNPJ: ${record.empresa || ''}${record.cnpj ? ` - ${record.cnpj}` : ''}`, 120, 71);
  doc.text(`Departamento: ${record.department || ''}`, 18, 79);
  doc.text(`Cargo / Função: ${record.role || ''}`, 120, 79);
  doc.text(`Data Admissão: ${formatDateBR(record.dataAdmissao)}`, 18, 85);

  // Period Details Box
  doc.roundedRect(14, 95, 182, 54, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.text('2. PERÍODOS DE AQUISIÇÃO E GOZO DAS FÉRIAS', 18, 102);
  doc.setFont('helvetica', 'normal');

  doc.text(`Período Aquisitivo: ${formatDateBR(record.periodoAquisitivoInicio)} a ${formatDateBR(record.periodoAquisitivoFim)}`, 18, 110);
  doc.text(`Prazo Limite de Concessão (CLT): ${formatDateBR(record.prazoLimiteConcessao)}`, 18, 118);

  doc.setFont('helvetica', 'bold');
  doc.text(`Período de Gozo: de ${formatDateBR(record.periodoGozoInicio)} a ${formatDateBR(record.periodoGozoFim)} (${record.diasGozo} dias de gozo)`, 18, 128);
  doc.setFont('helvetica', 'normal');

  doc.text(`Abono Pecuniário (Venda 10 dias): ${record.abonoPecuniario ? `SIM (${record.diasAbono} dias)` : 'NÃO'}`, 18, 136);
  doc.text(`Retorno ao Trabalho: ${formatDateBR(addDays(record.periodoGozoFim, 1))}`, 18, 144);

  // Legal Notice
  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  const legalText = `Comunicamos-lhe, nos termos do Artigo 135 da Consolidação das Leis do Trabalho (CLT), que lhe serão concedidas férias relativas ao período aquisitivo acima discriminado. Solicitamos a devolução do presente aviso devidamente assinado.`;
  doc.text(doc.splitTextToSize(legalText, 182), 14, 155);

  // Observações
  if (record.observacoes) {
    doc.setFont('helvetica', 'normal');
    doc.text(`Observações: ${record.observacoes}`, 14, 175);
  }

  // Signatures
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('___________________________________________', 18, 220);
  doc.text('Assinatura do Gestor / RH - Grupo Prever', 18, 226);

  doc.text('___________________________________________', 115, 220);
  doc.text(`Assinatura de Ciente do Colaborador`, 115, 226);
  doc.setFontSize(8);
  doc.text(`Data: ____ / ____ / ________`, 115, 232);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Documento gerado automaticamente pelo Sistema Prever de Gestão de Férias - Código: ${record.sourceFileName || 'SISTEMA_RH'}`, 14, 280);

  doc.save(`Aviso_Ferias_Prever_${record.employeeName.replace(/\s+/g, '_')}.pdf`);
}

// 2. Generate Managerial Vacation Summary Report
export async function generateManagerialReportPDF(records: VacationRecord[], filterInfo: string) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF('landscape');

  // Header
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, 297, 25, 'F');

  if (logoData) {
    const h = 16;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 4.5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('GRUPO PREVER - RELATÓRIO GERENCIAL DE FÉRIAS DA EQUIPE', 14 + w + 4, 16);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('GRUPO PREVER - RELATÓRIO GERENCIAL DE FÉRIAS DA EQUIPE', 14, 16);
  }

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(226, 232, 240);
  doc.text(`Emissão: ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR')}`, 220, 16);

  // Filter Summary
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  doc.text(`Filtros Aplicados: ${filterInfo}`, 14, 33);

  const tableData = records.map(r => [
    r.employeeName,
    r.registrationCode || '—',
    `${r.empresa || ''}${r.cnpj ? ` - ${r.cnpj}` : ''}`,
    r.department || '',
    `${formatDateBR(r.periodoAquisitivoInicio)} - ${formatDateBR(r.periodoAquisitivoFim)}`,
    `${formatDateBR(r.periodoGozoInicio)} a ${formatDateBR(r.periodoGozoFim)} (${r.diasGozo}d)`,
    formatDateBR(r.prazoLimiteConcessao),
    getCLTStatusTextLabel(r.cltStatus, r.daysToDeadline),
    r.status.toUpperCase().replace('_', ' ')
  ]);

  autoTable(doc, {
    startY: 38,
    head: [['Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Período Aquisitivo', 'Período de Gozo', 'Prazo Limite CLT', 'Status Concessão CLT', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] }
  });

  doc.save(`Relatorio_Ferias_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 3. Generate CLT Risk & Compliance Report
export async function generateCLTRiskReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(159, 18, 57); // Rose/Red for Risk
  doc.rect(0, 0, 210, 28, 'F');

  if (logoData) {
    const h = 18;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('RELATÓRIO DE AUDITORIA & RISCOS TRABALHISTAS (CLT)', 14 + w + 4, 18);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('RELATÓRIO DE AUDITORIA & RISCOS TRABALHISTAS (CLT)', 14, 18);
  }

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(254, 205, 211);
  doc.text(`GRUPO PREVER - DEPARTAMENTO DE RH`, 135, 22);

  // Critical items filter
  const riskRecords = records.filter(r => r.cltStatus === 'vencido' || r.cltStatus === 'critico' || r.cltStatus === 'atencao');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Resumo de Riscos Identificados (${riskRecords.length} colaboradores):`, 14, 38);

  const tableData = riskRecords.map(r => [
    r.employeeName,
    `${r.empresa || ''}${r.cnpj ? ` - ${r.cnpj}` : ''}`,
    r.department || '',
    formatDateBR(r.prazoLimiteConcessao),
    r.daysToDeadline < 0 ? `${Math.abs(r.daysToDeadline)} dias em atraso` : `${r.daysToDeadline} dias restantes`,
    r.cltStatus === 'vencido' ? 'PAGAMENTO EM DOBRO (Art. 137 CLT)' : 'AGENDAR URGENTE',
    r.status.toUpperCase()
  ]);

  autoTable(doc, {
    startY: 44,
    head: [['Colaborador', 'Empresa / CNPJ', 'Departamento', 'Prazo Limite CLT', 'Situação Concessiva', 'Impacto Legal CLT', 'Fruição']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [159, 18, 57], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 3 },
    columnStyles: {
      5: { fontStyle: 'bold', textColor: [225, 29, 72] }
    }
  });

  doc.save(`Auditoria_Riscos_CLT_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 4. Generate Annual Department Schedule Report
export async function generateDepartmentScheduleReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF('landscape');

  // Header
  doc.setFillColor(16, 185, 129); // Emerald Green
  doc.rect(0, 0, 297, 25, 'F');

  if (logoData) {
    const h = 16;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 4.5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('ESCALA ANUAL DE FÉRIAS POR DEPARTAMENTO - OPERAÇÕES PREVER', 14 + w + 4, 16);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('ESCALA ANUAL DE FÉRIAS POR DEPARTAMENTO - OPERAÇÕES PREVER', 14, 16);
  }

  const tableData = records.map(r => [
    r.department || '',
    r.employeeName,
    `${r.empresa || ''}${r.cnpj ? ` - ${r.cnpj}` : ''}`,
    r.role || '',
    formatDateBR(r.periodoGozoInicio),
    formatDateBR(r.periodoGozoFim),
    `${r.diasGozo} dias`,
    r.status.toUpperCase()
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['Departamento', 'Colaborador', 'Empresa / CNPJ', 'Cargo', 'Início do Gozo', 'Fim do Gozo', 'Duração', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 8, cellPadding: 3 }
  });

  doc.save(`Escala_Anual_Departamentos_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 5. Generate Abono Pecuniario Report
export async function generateAbonoReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  doc.setFillColor(126, 34, 206); // Purple
  doc.rect(0, 0, 210, 28, 'F');

  if (logoData) {
    const h = 18;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('RELATÓRIO DE ABONOS PECUNIÁRIOS (FOLHA DE PAGAMENTO)', 14 + w + 4, 18);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('RELATÓRIO DE ABONOS PECUNIÁRIOS (FOLHA DE PAGAMENTO)', 14, 18);
  }

  const abonoRecords = records.filter(r => r.abonoPecuniario);

  const tableData = abonoRecords.map(r => [
    r.employeeName,
    r.registrationCode || '—',
    `${r.empresa || ''}${r.cnpj ? ` - ${r.cnpj}` : ''}`,
    r.department || '',
    `${r.diasAbono} dias`,
    formatDateBR(r.periodoGozoInicio),
    'APROVADO / DP'
  ]);

  autoTable(doc, {
    startY: 36,
    head: [['Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Dias Convertidos', 'Início Gozo', 'Status DP']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [126, 34, 206], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    styles: { fontSize: 8, cellPadding: 3 }
  });

  doc.save(`Abonos_Pecuniarios_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 6. Generate Employee Individual Statement PDF
export async function generateEmployeeStatementPDF(record: VacationRecord) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, 210, 32, 'F');

  if (logoData) {
    const h = 20;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 6, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('FICHA HISTÓRICA & EXTRATO DE FÉRIAS DO COLABORADOR', 14 + w + 4, 18);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('GRUPO PREVER - RECURSOS HUMANOS', 14 + w + 4, 26);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('FICHA HISTÓRICA & EXTRATO DE FÉRIAS DO COLABORADOR', 14, 18);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('GRUPO PREVER - RECURSOS HUMANOS', 14, 26);
  }

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Colaborador: ${record.employeeName}`, 14, 45);

  const infoTable = [
    ['Matrícula:', record.registrationCode || '—', 'CPF:', record.cpf || ''],
    ['Empresa / CNPJ:', `${record.empresa || ''}${record.cnpj ? ` - ${record.cnpj}` : ''}`, 'Departamento:', record.department || ''],
    ['Cargo:', record.role || '', 'Status Concessivo:', getCLTStatusTextLabel(record.cltStatus, record.daysToDeadline)],
    ['Data Admissão:', formatDateBR(record.dataAdmissao), 'Prazo CLT:', formatDateBR(record.prazoLimiteConcessao)],
    ['Período Aquisitivo:', `${formatDateBR(record.periodoAquisitivoInicio)} - ${formatDateBR(record.periodoAquisitivoFim)}`, 'Fruição:', record.status.toUpperCase()],
    ['Período de Gozo:', `${formatDateBR(record.periodoGozoInicio)} a ${formatDateBR(record.periodoGozoFim)}`, 'Dias Gozados:', `${record.diasGozo} dias`],
    ['Abono Pecuniário:', record.abonoPecuniario && record.diasAbono ? `SIM (${record.diasAbono}d)` : '', 'Adiantamento 13º:', record.decimoTerceiro && record.decimoTerceiro !== '....' ? record.decimoTerceiro : '']
  ];

  autoTable(doc, {
    startY: 50,
    body: infoTable,
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 3 },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 38 },
      1: { cellWidth: 62 },
      2: { fontStyle: 'bold', cellWidth: 38 },
      3: { cellWidth: 52 }
    }
  });

  doc.save(`Extrato_Ferias_${record.employeeName.replace(/\s+/g, '_')}.pdf`);
}

// 7. Generate Farol Férias Annual Matrix PDF (A4 Landscape)
export async function generateFarolFeriasPDF(records: VacationRecord[], year: number = 2025, empresaName: string = 'Todas as Empresas') {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Top Brand Header (Prever Amber/Slate theme)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 297, 26, 'F');

  // Accent bar
  doc.setFillColor(245, 158, 11); // amber-500
  doc.rect(0, 24, 297, 2, 'F');

  if (logoData) {
    const h = 18;
    const w = h * logoData.aspect;
    doc.addImage(logoData.base64, 'PNG', 12, 3.5, w, h);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text('GRUPO PREVER — ASSISTÊNCIA FAMILIAR', 14 + w + 4, 13);

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(251, 191, 36); // amber-400
    doc.text(`DEMONSTRATIVO ANUAL DE FÉRIAS & FAROL CLT / ${year}`, 14 + w + 4, 20);
  } else {
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('GRUPO PREVER — ASSISTÊNCIA FAMILIAR', 14, 14);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(251, 191, 36);
    doc.text(`DEMONSTRATIVO ANUAL DE FÉRIAS & FAROL CLT / ${year}`, 14, 21);
  }

  doc.setTextColor(226, 232, 240);
  doc.setFontSize(9);
  doc.text(`Data de Emissão: ${new Date().toLocaleDateString('pt-BR')}  |  Empresa: ${empresaName}`, 170, 14);
  doc.text(`Total de Registro: ${records.length} colaboradores`, 170, 21);

  // Status counters
  const totalEmDia = records.filter(r => r.cltStatus === 'em_dia').length;
  const totalAtencao = records.filter(r => r.cltStatus === 'atencao').length;
  const totalCritico = records.filter(r => r.cltStatus === 'critico' || r.cltStatus === 'vencido').length;
  const totalGozo = records.filter(r => r.status === 'em_gozo').length;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 30, 269, 12, 1.5, 1.5, 'FD');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`FAROL CLT RESUMO:`, 18, 38);

  doc.setTextColor(16, 185, 129); // Green
  doc.text(`● Em Dia: ${totalEmDia}`, 70, 38);

  doc.setTextColor(217, 119, 6); // Amber
  doc.text(`● Atenção (< 60d): ${totalAtencao}`, 120, 38);

  doc.setTextColor(225, 29, 72); // Rose
  doc.text(`● Crítico / Dobro: ${totalCritico}`, 180, 38);

  doc.setTextColor(6, 182, 212); // Cyan
  doc.text(`● Em Gozo Ativo: ${totalGozo}`, 240, 38);

  // Month names map
  const monthNames = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  // Prepare table data with month mapping
  const tableData = records.map((r, index) => {
    let monthNum = (index % 12) + 1;
    if (r.periodoGozoInicio) {
      const parts = r.periodoGozoInicio.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) monthNum = m;
      }
    } else if (r.prazoLimiteConcessao) {
      const parts = r.prazoLimiteConcessao.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) monthNum = m;
      }
    }

    const monthLabel = monthNames[monthNum - 1];
    const cltText = r.status === 'em_gozo'
      ? 'EM GOZO'
      : r.cltStatus === 'critico' || r.cltStatus === 'vencido'
      ? 'CRÍTICO'
      : r.cltStatus === 'atencao'
      ? 'ATENÇÃO'
      : 'EM DIA';

    const aquisitivoStr = `${formatDateBR(r.periodoAquisitivoInicio)} - ${formatDateBR(r.periodoAquisitivoFim)}`;
    const gozoStr = `${formatDateBR(r.periodoGozoInicio)} a ${formatDateBR(r.periodoGozoFim)}`;

    return [
      monthLabel,
      r.employeeName,
      r.registrationCode || '—',
      `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
      r.department || '—',
      aquisitivoStr,
      formatDateBR(r.prazoLimiteConcessao),
      gozoStr,
      `${r.diasGozo}d`,
      r.abonoPecuniario ? `Sim (${r.diasAbono}d)` : 'Não',
      cltText
    ];
  });

  autoTable(doc, {
    startY: 46,
    head: [['Mês', 'Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Período Aquisitivo', 'Prazo CLT', 'Período de Gozo', 'Dias', 'Abono', 'Farol CLT']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [251, 191, 36],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'center'
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: 'linebreak'
    },
    columnStyles: {
      0: { fontStyle: 'bold', halign: 'center', cellWidth: 12, fillColor: [254, 243, 199] },
      1: { fontStyle: 'bold', cellWidth: 38 },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 36 },
      4: { cellWidth: 26 },
      5: { cellWidth: 36, halign: 'center' },
      6: { cellWidth: 22, halign: 'center' },
      7: { cellWidth: 36, halign: 'center' },
      8: { cellWidth: 12, halign: 'center' },
      9: { cellWidth: 16, halign: 'center' },
      10: { fontStyle: 'bold', halign: 'center', cellWidth: 19 }
    },
    didParseCell: (data) => {
      // Colorize Farol CLT column
      if (data.section === 'body' && data.column.index === 10) {
        const val = String(data.cell.raw);
        if (val === 'CRÍTICO') {
          data.cell.styles.textColor = [225, 29, 72];
          data.cell.styles.fillColor = [255, 228, 230];
        } else if (val === 'ATENÇÃO') {
          data.cell.styles.textColor = [180, 83, 9];
          data.cell.styles.fillColor = [254, 243, 199];
        } else if (val === 'EM GOZO') {
          data.cell.styles.textColor = [14, 116, 144];
          data.cell.styles.fillColor = [207, 250, 254];
        } else {
          data.cell.styles.textColor = [4, 120, 87];
          data.cell.styles.fillColor = [209, 250, 229];
        }
      }
    }
  });

  doc.save(`Farol_Ferias_Demonstrativo_${year}_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 8. Generate Farol Férias Visual Grid PDF (12 Columns - A4 Landscape)
export async function generateFarolFeriasVisualGridPDF(records: VacationRecord[], year: number = 2025, empresaName: string = 'Todas as Empresas') {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4' // 297mm x 210mm
  });

  const monthNames = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  // Map records by month (1 to 12)
  const monthlyData: Record<number, VacationRecord[]> = {
    1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
    7: [], 8: [], 9: [], 10: [], 11: [], 12: []
  };

  records.forEach((r, index) => {
    let monthNum = (index % 12) + 1;
    if (r.periodoGozoInicio) {
      const parts = r.periodoGozoInicio.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) monthNum = m;
      }
    } else if (r.prazoLimiteConcessao) {
      const parts = r.prazoLimiteConcessao.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) monthNum = m;
      }
    }
    monthlyData[monthNum].push(r);
  });

  const renderPageHeader = (pageNumber: number) => {
    // Header background (Dark Slate Slate-900)
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 297, 20, 'F');

    // Accent line (Gold/Amber-500)
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 19, 297, 1, 'F');

    if (logoData) {
      const h = 14;
      const w = h * logoData.aspect;
      doc.addImage(logoData.base64, 'PNG', 8, 3, w, h);

      // Main Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(`DEMONSTRATIVO DE FÉRIAS / ${year}`, 8 + w + 4, 8.5);

      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar`, 8 + w + 4, 13.5);
    } else {
      // Prever Badge
      doc.setFillColor(245, 158, 11);
      doc.roundedRect(8, 4, 18, 6, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text('PREVER', 17, 8.2, { align: 'center' });

      // Main Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.text(`DEMONSTRATIVO DE FÉRIAS / ${year}`, 29, 8.5);

      doc.setFontSize(7.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(`Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar`, 29, 13.5);
    }

    // Right side info
    doc.setFontSize(7.5);
    doc.setTextColor(251, 191, 36);
    doc.text(`Empresa: ${empresaName}`, 289, 7, { align: 'right' });
    doc.setTextColor(226, 232, 240);
    doc.text(`Emissão: ${new Date().toLocaleDateString('pt-BR')} | Total: ${records.length} colab. | Pág. ${pageNumber}`, 289, 12, { align: 'right' });

    // Summary bar
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(8, 21.5, 281, 7, 1, 1, 'FD');

    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('FAROL CLT:', 12, 26);

    const totalEmDia = records.filter(r => r.cltStatus === 'em_dia').length;
    const totalAtencao = records.filter(r => r.cltStatus === 'atencao').length;
    const totalCritico = records.filter(r => r.cltStatus === 'critico' || r.cltStatus === 'vencido').length;
    const totalGozo = records.filter(r => r.status === 'em_gozo').length;

    doc.setTextColor(16, 185, 129);
    doc.text(`● Em Dia: ${totalEmDia}`, 45, 26);
    doc.setTextColor(217, 119, 6);
    doc.text(`● Atenção (< 60d): ${totalAtencao}`, 95, 26);
    doc.setTextColor(225, 29, 72);
    doc.text(`● Crítico / Dobro: ${totalCritico}`, 155, 26);
    doc.setTextColor(6, 182, 212);
    doc.text(`● Em Gozo Ativo: ${totalGozo}`, 220, 26);
  };

  let currentPage = 1;
  renderPageHeader(currentPage);

  // Layout parameters for 12 columns
  const marginX = 8;
  const startY = 30;
  const colWidth = 22.9; // 281mm / 12 = 23.4mm -> 22.9mm + 0.5mm gap
  const colGap = 0.5;
  const monthHeaderHeight = 8;
  const cardHeight = 16;
  const cardGap = 1.2;
  const maxPageY = 200;

  // Month Headers (Gold/Amber)
  const drawMonthHeaders = (yPos: number) => {
    for (let m = 1; m <= 12; m++) {
      const colX = marginX + (m - 1) * (colWidth + colGap);
      const count = monthlyData[m].length;

      // Month Box
      doc.setFillColor(245, 158, 11); // Amber 500
      doc.rect(colX, yPos, colWidth, monthHeaderHeight, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text(monthNames[m - 1], colX + colWidth / 2, yPos + 3.8, { align: 'center' });

      doc.setFontSize(6.5);
      doc.text(`(${count})`, colX + colWidth / 2, yPos + 6.8, { align: 'center' });
    }
  };

  drawMonthHeaders(startY);

  // Track current card index inside each month
  const monthPointers: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0,
    7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0
  };

  let currentY = startY + monthHeaderHeight + 1;

  // Function to check if any month still has unprocessed records
  const hasRemainingRecords = () => {
    for (let m = 1; m <= 12; m++) {
      if (monthPointers[m] < monthlyData[m].length) return true;
    }
    return false;
  };

  while (hasRemainingRecords()) {
    let pageOverflow = false;

    for (let m = 1; m <= 12; m++) {
      const list = monthlyData[m];
      let pIdx = monthPointers[m];

      // Local Y for this column
      let cardY = currentY;

      while (pIdx < list.length) {
        if (cardY + cardHeight > maxPageY) {
          pageOverflow = true;
          break; // Stop cards for this month on current page
        }

        const r = list[pIdx];
        const colX = marginX + (m - 1) * (colWidth + colGap);

        // Card Container Box (Light clean slate)
        doc.setFillColor(241, 245, 249); // slate-100
        doc.setDrawColor(203, 213, 225); // slate-300
        doc.roundedRect(colX, cardY, colWidth, cardHeight, 1, 1, 'FD');

        // Employee Name (Truncated)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6);
        doc.setTextColor(15, 23, 42);

        let cleanName = (r.employeeName || '').toUpperCase();
        if (cleanName.length > 18) {
          cleanName = cleanName.substring(0, 16) + '..';
        }
        doc.text(cleanName, colX + 1.2, cardY + 3.2);

        // Role / CLT
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(5);
        doc.setTextColor(71, 85, 105);
        let roleStr = r.role || r.department || 'CLT';
        if (roleStr.length > 18) roleStr = roleStr.substring(0, 16) + '..';
        doc.text(roleStr, colX + 1.2, cardY + 6.2);

        // Period Range (e.g. 05.07.26/04.07.27)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5);
        doc.setTextColor(30, 41, 59);

        let gozoIn = (r.periodoGozoInicio || r.periodoAquisitivoInicio || '').split('-').reverse().join('.').slice(0, 8);
        let gozoFim = (r.periodoGozoFim || r.periodoAquisitivoFim || '').split('-').reverse().join('.').slice(0, 8);
        const periodStr = `${gozoIn}/${gozoFim}`;
        doc.text(periodStr, colX + 1.2, cardY + 9.5);

        // Badge pill at bottom of card
        const isGozoNow = r.status === 'em_gozo';
        let badgeLabel = 'EM DIA';
        let badgeBg: [number, number, number] = [209, 250, 229]; // emerald-100
        let badgeTxt: [number, number, number] = [4, 120, 87];   // emerald-700

        if (isGozoNow) {
          badgeLabel = 'EM GOZO';
          badgeBg = [207, 250, 254]; // cyan-100
          badgeTxt = [14, 116, 144];  // cyan-700
        } else if (r.cltStatus === 'critico' || r.cltStatus === 'vencido') {
          badgeLabel = 'CRÍTICO';
          badgeBg = [255, 228, 230]; // rose-100
          badgeTxt = [225, 29, 72];   // rose-700
        } else if (r.cltStatus === 'atencao') {
          badgeLabel = 'ATENÇÃO';
          badgeBg = [254, 243, 199]; // amber-100
          badgeTxt = [180, 83, 9];    // amber-700
        }

        doc.setFillColor(...badgeBg);
        doc.roundedRect(colX + 1.2, cardY + 11.2, 13.5, 3.6, 0.8, 0.8, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(4.8);
        doc.setTextColor(...badgeTxt);
        doc.text(badgeLabel, colX + 8, cardY + 13.7, { align: 'center' });

        // Abono badge if present
        if (r.abonoPecuniario) {
          doc.setFillColor(243, 232, 255); // purple-100
          doc.roundedRect(colX + 15.5, cardY + 11.2, 6, 3.6, 0.8, 0.8, 'F');
          doc.setTextColor(126, 34, 206); // purple-700
          doc.setFontSize(4.5);
          doc.text('10d', colX + 18.5, cardY + 13.7, { align: 'center' });
        }

        pIdx++;
        cardY += cardHeight + cardGap;
      }

      monthPointers[m] = pIdx;
    }

    if (pageOverflow && hasRemainingRecords()) {
      doc.addPage('a4', 'landscape');
      currentPage++;
      renderPageHeader(currentPage);
      drawMonthHeaders(startY);
      currentY = startY + monthHeaderHeight + 1;
    } else {
      break;
    }
  }

  doc.save(`Farol_Ferias_Matriz_Visual_${year}_${new Date().toISOString().split('T')[0]}.pdf`);
}


