export type UserRole = 'employee' | 'manager';

export type EntryType = 'overtime' | 'missing_clock' | 'time_bank';

export type EntryStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  name: string;
  username: string;
  password: string;
  role: UserRole;
  area: string;
  active: boolean;
  createdAt: string;
}

export interface TimeEntry {
  id: string;
  userId: string;
  entryDate: string;
  entryType: EntryType;
  startTime: string;
  endTime: string;
  totalHours: number;
  reason: string;
  projectArea: string;
  attachmentName?: string;
  attachmentData?: string;
  status: EntryStatus;
  managerNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  overtime: 'Hora Extra',
  missing_clock: 'Falta de Registro',
  time_bank: 'Banco de Horas',
};

export const STATUS_LABELS: Record<EntryStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  rejected: 'Rejeitado',
};
