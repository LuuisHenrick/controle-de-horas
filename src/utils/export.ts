import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ENTRY_TYPE_LABELS, STATUS_LABELS } from '../types';
import type { TimeEntry } from '../types';
import { getUserById } from '../lib/storage';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ExportRow {
    Funcionário: string;
    Data: string;
    Tipo: string;
    'Hora Início': string;
    'Hora Fim': string;
    'Total (h)': number;
    Motivo: string;
    'Projeto/Área': string;
    Status: string;
    'Obs. Gestor': string;
}

function entriesToRows(entries: TimeEntry[]): ExportRow[] {
    return entries.map((e) => {
        const user = getUserById(e.userId);
        return {
            Funcionário: user?.name || 'Desconhecido',
            Data: format(new Date(e.entryDate), 'dd/MM/yyyy', { locale: ptBR }),
            Tipo: ENTRY_TYPE_LABELS[e.entryType],
            'Hora Início': e.startTime,
            'Hora Fim': e.endTime,
            'Total (h)': e.totalHours,
            Motivo: e.reason,
            'Projeto/Área': e.projectArea,
            Status: STATUS_LABELS[e.status],
            'Obs. Gestor': e.managerNotes || '',
        };
    });
}

export function exportToExcel(entries: TimeEntry[], filename: string = 'relatorio-horas'): void {
    const rows = entriesToRows(entries);
    const ws = XLSX.utils.json_to_sheet(rows);

    // Auto column widths
    const colWidths = Object.keys(rows[0] || {}).map((key) => ({
        wch: Math.max(key.length, ...rows.map((r) => String(r[key as keyof ExportRow]).length)) + 2,
    }));
    ws['!cols'] = colWidths;

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório');
    XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToPDF(entries: TimeEntry[], filename: string = 'relatorio-horas'): void {
    const doc = new jsPDF({ orientation: 'landscape' });
    const rows = entriesToRows(entries);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Controle de Horas — Relatório', 14, 15);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`, 14, 22);

    const columns = Object.keys(rows[0] || {});
    const data = rows.map((r) => columns.map((c) => String(r[c as keyof ExportRow])));

    autoTable(doc, {
        head: [columns],
        body: data,
        startY: 28,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: {
            fillColor: [15, 118, 110],
            textColor: 255,
            fontStyle: 'bold',
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: 14, right: 14 },
    });

    doc.save(`${filename}.pdf`);
}
