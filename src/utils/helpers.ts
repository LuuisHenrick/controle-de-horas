import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatDate(dateStr: string): string {
    try {
        return format(parseISO(dateStr), 'dd/MM/yyyy', { locale: ptBR });
    } catch {
        return dateStr;
    }
}

export function formatDateTime(dateStr: string): string {
    try {
        return format(parseISO(dateStr), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
        return dateStr;
    }
}

export function calculateHours(startTime: string, endTime: string): number {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const diff = endMinutes - startMinutes;
    return Math.round((diff / 60) * 100) / 100;
}

export function getInitials(name: string): string {
    return name
        .split(' ')
        .filter((_, i, arr) => i === 0 || i === arr.length - 1)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
}
