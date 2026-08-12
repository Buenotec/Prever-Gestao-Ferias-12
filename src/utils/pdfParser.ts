import { VacationRecord } from '../types';
import { calculateCLTStatus } from './dataService';

export function parseUniprevTextReport(text: string, fileName: string = "Relatorio.pdf"): VacationRecord[] {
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
        cpf: '',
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
