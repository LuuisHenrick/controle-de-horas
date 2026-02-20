import { useState, useMemo } from 'react';
import { getEntries, getUsers } from '../../lib/storage';
import { ENTRY_TYPE_LABELS, STATUS_LABELS } from '../../types';
import type { TimeEntry, EntryStatus, EntryType } from '../../types';
import { formatDate } from '../../utils/helpers';
import { exportToExcel, exportToPDF } from '../../utils/export';
import {
    BarChart3,
    Download,
    FileSpreadsheet,
    FileText,
    Filter,
    Clock,
} from 'lucide-react';

type Tab = 'hours' | 'status' | 'history';

export default function Reports() {
    const [tab, setTab] = useState<Tab>('hours');
    const [periodFrom, setPeriodFrom] = useState('');
    const [periodTo, setPeriodTo] = useState('');
    const [userFilter, setUserFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');

    const { entries, users } = useMemo(() => {
        return { entries: getEntries(), users: getUsers() };
    }, []);

    const filteredEntries = useMemo(() => {
        let list = [...entries];
        if (periodFrom) list = list.filter((e) => e.entryDate >= periodFrom);
        if (periodTo) list = list.filter((e) => e.entryDate <= periodTo);
        if (userFilter !== 'all') list = list.filter((e) => e.userId === userFilter);
        if (typeFilter !== 'all') list = list.filter((e) => e.entryType === typeFilter);
        if (statusFilter !== 'all') list = list.filter((e) => e.status === statusFilter);
        return list.sort((a, b) => b.entryDate.localeCompare(a.entryDate));
    }, [entries, periodFrom, periodTo, userFilter, typeFilter, statusFilter]);

    const getUserName = (id: string) => users.find((u) => u.id === id)?.name || 'Desconhecido';

    // Tab 1: Hours by employee
    const hoursByEmployee = useMemo(() => {
        const approved = filteredEntries.filter((e) => e.status === 'approved');
        const map: Record<string, { name: string; overtime: number; missingClock: number; timeBank: number; total: number }> = {};
        approved.forEach((e) => {
            if (!map[e.userId]) {
                map[e.userId] = { name: getUserName(e.userId), overtime: 0, missingClock: 0, timeBank: 0, total: 0 };
            }
            map[e.userId].total += e.totalHours;
            if (e.entryType === 'overtime') map[e.userId].overtime += e.totalHours;
            if (e.entryType === 'missing_clock') map[e.userId].missingClock += e.totalHours;
            if (e.entryType === 'time_bank') map[e.userId].timeBank += e.totalHours;
        });
        return Object.values(map).sort((a, b) => b.total - a.total);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredEntries]);

    // Tab 2: Status breakdown
    const statusBreakdown = useMemo(() => {
        const statuses: EntryStatus[] = ['pending', 'approved', 'rejected'];
        return statuses.map((s) => ({
            status: s,
            label: STATUS_LABELS[s],
            count: filteredEntries.filter((e) => e.status === s).length,
            hours: filteredEntries.filter((e) => e.status === s).reduce((sum, e) => sum + e.totalHours, 0),
        }));
    }, [filteredEntries]);

    const handleExportExcel = () => exportToExcel(filteredEntries);
    const handleExportPDF = () => exportToPDF(filteredEntries);

    const employees = users.filter((u) => u.role === 'employee');

    const statusBadge = (status: EntryStatus) => (
        <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
    );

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
                    <h1>Relatórios</h1>
                    <p>Análise de horas e exportação de dados</p>
                </div>
                <div className="btn-group">
                    <button className="btn btn-outline" onClick={handleExportExcel} disabled={filteredEntries.length === 0}>
                        <FileSpreadsheet size={18} />
                        Excel
                    </button>
                    <button className="btn btn-outline" onClick={handleExportPDF} disabled={filteredEntries.length === 0}>
                        <FileText size={18} />
                        PDF
                    </button>
                </div>
            </div>

            <div className="page-body">
                {/* Filters */}
                <div className="filters-bar animate-fade-in-up">
                    <div className="flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                        <Filter size={16} />
                        <span className="text-sm font-semibold">Filtros</span>
                    </div>
                    <div className="form-group">
                        <label className="form-label">Funcionário</label>
                        <select className="form-select" value={userFilter} onChange={(e) => setUserFilter(e.target.value)}>
                            <option value="all">Todos</option>
                            {employees.map((u) => (
                                <option key={u.id} value={u.id}>{u.name}</option>
                            ))}
                        </select>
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
                        <input type="date" className="form-input" value={periodFrom} onChange={(e) => setPeriodFrom(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Até</label>
                        <input type="date" className="form-input" value={periodTo} onChange={(e) => setPeriodTo(e.target.value)} />
                    </div>
                </div>

                {/* Tabs */}
                <div className="tabs animate-fade-in-up stagger-2">
                    <button className={`tab ${tab === 'hours' ? 'active' : ''}`} onClick={() => setTab('hours')}>
                        <BarChart3 size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                        Horas por Funcionário
                    </button>
                    <button className={`tab ${tab === 'status' ? 'active' : ''}`} onClick={() => setTab('status')}>
                        <Download size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                        Por Status
                    </button>
                    <button className={`tab ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>
                        <Clock size={16} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                        Histórico Detalhado
                    </button>
                </div>

                {/* Tab Content */}
                <div className="card animate-fade-in-up stagger-3">
                    {tab === 'hours' && (
                        <>
                            {hoursByEmployee.length === 0 ? (
                                <div className="empty-state">
                                    <BarChart3 size={64} />
                                    <h3>Sem dados de horas aprovadas</h3>
                                    <p>Não há horas aprovadas no período selecionado.</p>
                                </div>
                            ) : (
                                <div className="data-table-container" style={{ border: 'none' }}>
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Funcionário</th>
                                                <th className="text-right">Hora Extra</th>
                                                <th className="text-right">Falta Registro</th>
                                                <th className="text-right">Banco de Horas</th>
                                                <th className="text-right">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {hoursByEmployee.map((row) => (
                                                <tr key={row.name}>
                                                    <td className="font-semibold">{row.name}</td>
                                                    <td className="text-right">{row.overtime.toFixed(1)}h</td>
                                                    <td className="text-right">{row.missingClock.toFixed(1)}h</td>
                                                    <td className="text-right">{row.timeBank.toFixed(1)}h</td>
                                                    <td className="text-right"><strong style={{ color: 'var(--color-primary)' }}>{row.total.toFixed(1)}h</strong></td>
                                                </tr>
                                            ))}
                                            <tr style={{ borderTop: '2px solid var(--color-border)', fontWeight: 700 }}>
                                                <td>TOTAL</td>
                                                <td className="text-right">{hoursByEmployee.reduce((s, r) => s + r.overtime, 0).toFixed(1)}h</td>
                                                <td className="text-right">{hoursByEmployee.reduce((s, r) => s + r.missingClock, 0).toFixed(1)}h</td>
                                                <td className="text-right">{hoursByEmployee.reduce((s, r) => s + r.timeBank, 0).toFixed(1)}h</td>
                                                <td className="text-right" style={{ color: 'var(--color-primary)' }}>
                                                    {hoursByEmployee.reduce((s, r) => s + r.total, 0).toFixed(1)}h
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}

                    {tab === 'status' && (
                        <div className="card-body">
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)' }}>
                                {statusBreakdown.map((item) => {
                                    const colorMap: Record<EntryStatus, string> = {
                                        pending: 'var(--color-warning)',
                                        approved: 'var(--color-success)',
                                        rejected: 'var(--color-danger)',
                                    };
                                    const total = statusBreakdown.reduce((s, i) => s + i.count, 0);
                                    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;

                                    return (
                                        <div key={item.status} style={{
                                            textAlign: 'center',
                                            padding: 'var(--space-6)',
                                            border: '2px solid var(--color-border)',
                                            borderRadius: 'var(--radius-lg)',
                                        }}>
                                            <div style={{
                                                fontSize: 'var(--text-4xl)',
                                                fontWeight: 700,
                                                fontFamily: 'var(--font-display)',
                                                color: colorMap[item.status],
                                                lineHeight: 1,
                                                marginBottom: 'var(--space-2)',
                                            }}>{item.count}</div>
                                            <div className="text-sm font-semibold" style={{ marginBottom: 'var(--space-1)' }}>{item.label}</div>
                                            <div className="text-sm text-muted">{item.hours.toFixed(1)}h · {pct}%</div>
                                            <div style={{
                                                height: 6,
                                                background: 'var(--color-bg)',
                                                borderRadius: 'var(--radius-sm)',
                                                marginTop: 'var(--space-3)',
                                                overflow: 'hidden',
                                            }}>
                                                <div style={{
                                                    height: '100%',
                                                    width: `${pct}%`,
                                                    background: colorMap[item.status],
                                                    borderRadius: 'var(--radius-sm)',
                                                    transition: 'width 0.6s ease',
                                                }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {tab === 'history' && (
                        <>
                            {filteredEntries.length === 0 ? (
                                <div className="empty-state">
                                    <Clock size={64} />
                                    <h3>Nenhum registro encontrado</h3>
                                    <p>Ajuste os filtros para ver registros.</p>
                                </div>
                            ) : (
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
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredEntries.map((entry: TimeEntry) => (
                                                <tr key={entry.id}>
                                                    <td className="font-semibold">{getUserName(entry.userId)}</td>
                                                    <td>{formatDate(entry.entryDate)}</td>
                                                    <td>{typeBadge(entry.entryType)}</td>
                                                    <td>{entry.startTime} — {entry.endTime}</td>
                                                    <td><strong>{entry.totalHours.toFixed(1)}h</strong></td>
                                                    <td>{entry.projectArea}</td>
                                                    <td>{statusBadge(entry.status)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
