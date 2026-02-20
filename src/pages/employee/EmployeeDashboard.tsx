import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getEntriesByUser } from '../../lib/storage';
import { ENTRY_TYPE_LABELS, STATUS_LABELS } from '../../types';
import type { EntryType, EntryStatus } from '../../types';
import { formatDate } from '../../utils/helpers';
import {
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    PlusCircle,
    Filter,
} from 'lucide-react';

export default function EmployeeDashboard() {
    const { user } = useAuth();
    const [typeFilter, setTypeFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const entries = useMemo(() => {
        if (!user) return [];
        let list = getEntriesByUser(user.id);
        if (typeFilter !== 'all') list = list.filter((e) => e.entryType === typeFilter);
        if (statusFilter !== 'all') list = list.filter((e) => e.status === statusFilter);
        if (dateFrom) list = list.filter((e) => e.entryDate >= dateFrom);
        if (dateTo) list = list.filter((e) => e.entryDate <= dateTo);
        return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }, [user, typeFilter, statusFilter, dateFrom, dateTo]);

    const stats = useMemo(() => {
        if (!user) return { pending: 0, approved: 0, rejected: 0, totalHours: 0 };
        const all = getEntriesByUser(user.id);
        return {
            pending: all.filter((e) => e.status === 'pending').length,
            approved: all.filter((e) => e.status === 'approved').length,
            rejected: all.filter((e) => e.status === 'rejected').length,
            totalHours: all.filter((e) => e.status === 'approved').reduce((sum, e) => sum + e.totalHours, 0),
        };
    }, [user]);

    const statusBadge = (status: EntryStatus) => {
        const cls = `badge badge-${status}`;
        return <span className={cls}>{STATUS_LABELS[status]}</span>;
    };

    const typeBadge = (type: EntryType) => {
        const clsMap: Record<EntryType, string> = {
            overtime: 'badge-overtime',
            missing_clock: 'badge-missing-clock',
            time_bank: 'badge-time-bank',
        };
        return <span className={`badge ${clsMap[type]}`}>{ENTRY_TYPE_LABELS[type]}</span>;
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>Meus Registros</h1>
                    <p>Acompanhe suas solicitações de horas</p>
                </div>
                <Link to="/novo-registro" className="btn btn-primary">
                    <PlusCircle size={18} />
                    Novo Registro
                </Link>
            </div>

            <div className="page-body">
                {/* Stats */}
                <div className="stat-cards animate-fade-in-up">
                    <div className="stat-card warning stagger-1">
                        <div className="stat-icon warning"><AlertCircle size={24} /></div>
                        <div className="stat-content">
                            <h4>Pendentes</h4>
                            <div className="stat-value">{stats.pending}</div>
                        </div>
                    </div>
                    <div className="stat-card success stagger-2">
                        <div className="stat-icon success"><CheckCircle2 size={24} /></div>
                        <div className="stat-content">
                            <h4>Aprovados</h4>
                            <div className="stat-value">{stats.approved}</div>
                        </div>
                    </div>
                    <div className="stat-card danger stagger-3">
                        <div className="stat-icon danger"><XCircle size={24} /></div>
                        <div className="stat-content">
                            <h4>Rejeitados</h4>
                            <div className="stat-value">{stats.rejected}</div>
                        </div>
                    </div>
                    <div className="stat-card primary stagger-4">
                        <div className="stat-icon primary"><Clock size={24} /></div>
                        <div className="stat-content">
                            <h4>Horas Aprovadas</h4>
                            <div className="stat-value">{stats.totalHours.toFixed(1)}h</div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="filters-bar animate-fade-in-up stagger-2">
                    <div className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        <Filter size={16} />
                        <span className="text-sm font-semibold">Filtros</span>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Tipo</label>
                        <select className="form-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                            <option value="all">Todos</option>
                            <option value="overtime">Hora Extra</option>
                            <option value="missing_clock">Falta de Registro</option>
                            <option value="time_bank">Banco de Horas</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Status</label>
                        <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">Todos</option>
                            <option value="pending">Pendente</option>
                            <option value="approved">Aprovado</option>
                            <option value="rejected">Rejeitado</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label className="form-label">De</label>
                        <input type="date" className="form-input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Até</label>
                        <input type="date" className="form-input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                    </div>
                </div>

                {/* Table */}
                <div className="card animate-fade-in-up stagger-3">
                    {entries.length === 0 ? (
                        <div className="empty-state">
                            <Clock size={64} />
                            <h3>Nenhum registro encontrado</h3>
                            <p>Comece registrando suas horas extras ou ajustes de ponto.</p>
                            <Link to="/novo-registro" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
                                <PlusCircle size={18} />
                                Criar Registro
                            </Link>
                        </div>
                    ) : (
                        <div className="data-table-container" style={{ border: 'none' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Data</th>
                                        <th>Tipo</th>
                                        <th>Horário</th>
                                        <th>Total</th>
                                        <th>Projeto/Área</th>
                                        <th>Status</th>
                                        <th>Obs. Gestor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entries.map((entry) => (
                                        <tr key={entry.id}>
                                            <td>{formatDate(entry.entryDate)}</td>
                                            <td>{typeBadge(entry.entryType)}</td>
                                            <td>{entry.startTime} — {entry.endTime}</td>
                                            <td><strong>{entry.totalHours.toFixed(1)}h</strong></td>
                                            <td>{entry.projectArea}</td>
                                            <td>{statusBadge(entry.status)}</td>
                                            <td className="text-sm text-muted">{entry.managerNotes || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
