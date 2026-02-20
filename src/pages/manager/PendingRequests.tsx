import { useState, useMemo } from 'react';
import { getEntries, getUsers, updateEntryStatus } from '../../lib/storage';
import { ENTRY_TYPE_LABELS } from '../../types';
import type { TimeEntry } from '../../types';
import { formatDate } from '../../utils/helpers';
import {
    ClipboardList,
    CheckCircle2,
    XCircle,
    X,
    Eye,
    FileText,
    Inbox,
} from 'lucide-react';

export default function PendingRequests() {
    const [selectedEntry, setSelectedEntry] = useState<TimeEntry | null>(null);
    const [notes, setNotes] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    const { pending, users } = useMemo(() => {
        const allEntries = getEntries();
        const allUsers = getUsers();
        return {
            pending: allEntries
                .filter((e) => e.status === 'pending')
                .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
            users: allUsers,
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]);

    const getUserName = (userId: string) => {
        const user = users.find((u) => u.id === userId);
        return user?.name || 'Desconhecido';
    };

    const handleAction = (status: 'approved' | 'rejected') => {
        if (!selectedEntry) return;
        updateEntryStatus(selectedEntry.id, status, notes);
        setSelectedEntry(null);
        setNotes('');
        setRefreshKey((k) => k + 1);
    };

    const typeBadgeClass = (type: string) => {
        const map: Record<string, string> = {
            overtime: 'badge-overtime',
            missing_clock: 'badge-missing-clock',
            time_bank: 'badge-time-bank',
        };
        return `badge ${map[type] || ''}`;
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>Solicitações Pendentes</h1>
                    <p>{pending.length} solicitação(ões) aguardando análise</p>
                </div>
            </div>

            <div className="page-body">
                {pending.length === 0 ? (
                    <div className="card animate-scale-in">
                        <div className="empty-state">
                            <Inbox size={64} />
                            <h3>Nenhuma pendência</h3>
                            <p>Todas as solicitações foram analisadas. Parabéns!</p>
                        </div>
                    </div>
                ) : (
                    <div className="card animate-fade-in-up">
                        <div className="data-table-container" style={{ border: 'none' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Funcionário</th>
                                        <th>Data</th>
                                        <th>Tipo</th>
                                        <th>Horário</th>
                                        <th>Total</th>
                                        <th>Projeto/Área</th>
                                        <th>Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pending.map((entry) => (
                                        <tr key={entry.id}>
                                            <td className="font-semibold">{getUserName(entry.userId)}</td>
                                            <td>{formatDate(entry.entryDate)}</td>
                                            <td><span className={typeBadgeClass(entry.entryType)}>{ENTRY_TYPE_LABELS[entry.entryType]}</span></td>
                                            <td>{entry.startTime} — {entry.endTime}</td>
                                            <td><strong>{entry.totalHours.toFixed(1)}h</strong></td>
                                            <td>{entry.projectArea}</td>
                                            <td>
                                                <div className="btn-group">
                                                    <button
                                                        className="btn btn-ghost btn-sm"
                                                        title="Ver detalhes"
                                                        onClick={() => { setSelectedEntry(entry); setNotes(''); }}
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-success btn-sm"
                                                        title="Aprovar"
                                                        onClick={() => { setSelectedEntry(entry); setNotes(''); }}
                                                    >
                                                        <CheckCircle2 size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        title="Rejeitar"
                                                        onClick={() => { setSelectedEntry(entry); setNotes(''); }}
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Detail Modal */}
                {selectedEntry && (
                    <div className="modal-overlay" onClick={() => setSelectedEntry(null)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                            <div className="modal-header">
                                <h2>Detalhes da Solicitação</h2>
                                <button className="modal-close" onClick={() => setSelectedEntry(null)}>
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="modal-body">
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <label>Funcionário</label>
                                        <span className="font-semibold">{getUserName(selectedEntry.userId)}</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Data</label>
                                        <span>{formatDate(selectedEntry.entryDate)}</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Tipo</label>
                                        <span className={typeBadgeClass(selectedEntry.entryType)}>
                                            {ENTRY_TYPE_LABELS[selectedEntry.entryType]}
                                        </span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Horário</label>
                                        <span>{selectedEntry.startTime} — {selectedEntry.endTime} ({selectedEntry.totalHours.toFixed(1)}h)</span>
                                    </div>
                                    <div className="detail-item">
                                        <label>Projeto/Área</label>
                                        <span>{selectedEntry.projectArea}</span>
                                    </div>
                                    {selectedEntry.attachmentName && (
                                        <div className="detail-item">
                                            <label>Anexo</label>
                                            <span className="flex items-center gap-2">
                                                <FileText size={16} color="var(--color-primary)" />
                                                {selectedEntry.attachmentName}
                                            </span>
                                        </div>
                                    )}
                                    <div className="detail-item detail-full">
                                        <label>Motivo</label>
                                        <span>{selectedEntry.reason}</span>
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginTop: 'var(--space-6)' }}>
                                    <label className="form-label">Observações do Gestor</label>
                                    <textarea
                                        className="form-textarea"
                                        placeholder="Adicione observações (opcional)..."
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-outline" onClick={() => setSelectedEntry(null)}>
                                    Cancelar
                                </button>
                                <button className="btn btn-danger" onClick={() => handleAction('rejected')}>
                                    <XCircle size={18} />
                                    Rejeitar
                                </button>
                                <button className="btn btn-success" onClick={() => handleAction('approved')}>
                                    <CheckCircle2 size={18} />
                                    Aprovar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
