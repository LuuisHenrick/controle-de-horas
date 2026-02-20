import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getEntries, getUsers } from '../../lib/storage';
import {
    Clock,
    AlertCircle,
    CheckCircle2,
    XCircle,
    Users,
    ClipboardList,
    TrendingUp,
} from 'lucide-react';

export default function ManagerDashboard() {
    const stats = useMemo(() => {
        const entries = getEntries();
        const users = getUsers().filter((u) => u.role === 'employee');
        const pending = entries.filter((e) => e.status === 'pending');
        const approved = entries.filter((e) => e.status === 'approved');
        const rejected = entries.filter((e) => e.status === 'rejected');
        const totalApprovedHours = approved.reduce((s, e) => s + e.totalHours, 0);

        // Recent entries (last 10)
        const recent = [...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);

        // Hours by employee
        const hoursByEmployee: Record<string, number> = {};
        approved.forEach((e) => {
            hoursByEmployee[e.userId] = (hoursByEmployee[e.userId] || 0) + e.totalHours;
        });

        return {
            totalEmployees: users.length,
            pending: pending.length,
            approved: approved.length,
            rejected: rejected.length,
            totalApprovedHours,
            recent,
            hoursByEmployee,
            users,
        };
    }, []);

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>Dashboard do Gestor</h1>
                    <p>Visão geral do controle de horas</p>
                </div>
                <Link to="/gestor/pendentes" className="btn btn-accent">
                    <ClipboardList size={18} />
                    Ver Pendências ({stats.pending})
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
                        <div className="stat-icon primary"><TrendingUp size={24} /></div>
                        <div className="stat-content">
                            <h4>Horas Aprovadas</h4>
                            <div className="stat-value">{stats.totalApprovedHours.toFixed(1)}h</div>
                        </div>
                    </div>
                    <div className="stat-card info stagger-5">
                        <div className="stat-icon info"><Users size={24} /></div>
                        <div className="stat-content">
                            <h4>Funcionários</h4>
                            <div className="stat-value">{stats.totalEmployees}</div>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
                    {/* Recent Entries */}
                    <div className="card animate-fade-in-up stagger-3">
                        <div className="card-header">
                            <h3><Clock size={20} /> Solicitações Recentes</h3>
                        </div>
                        {stats.recent.length === 0 ? (
                            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                                <Clock size={48} />
                                <h3>Nenhuma solicitação</h3>
                                <p>Ainda não há registros no sistema.</p>
                            </div>
                        ) : (
                            <div className="data-table-container" style={{ border: 'none' }}>
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Funcionário</th>
                                            <th>Horas</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {stats.recent.map((entry) => {
                                            const emp = stats.users.find((u) => u.id === entry.userId);
                                            const statusCls = `badge badge-${entry.status}`;
                                            return (
                                                <tr key={entry.id}>
                                                    <td>{emp?.name.split(' ').slice(0, 2).join(' ') || '—'}</td>
                                                    <td><strong>{entry.totalHours.toFixed(1)}h</strong></td>
                                                    <td>
                                                        <span className={statusCls}>
                                                            {entry.status === 'pending' ? 'Pend.' : entry.status === 'approved' ? 'Aprov.' : 'Rej.'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Hours by Employee */}
                    <div className="card animate-fade-in-up stagger-4">
                        <div className="card-header">
                            <h3><TrendingUp size={20} /> Horas por Funcionário</h3>
                        </div>
                        {Object.keys(stats.hoursByEmployee).length === 0 ? (
                            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                                <TrendingUp size={48} />
                                <h3>Sem dados</h3>
                                <p>Ainda não há horas aprovadas para exibir.</p>
                            </div>
                        ) : (
                            <div className="card-body">
                                {stats.users
                                    .filter((u) => stats.hoursByEmployee[u.id])
                                    .sort((a, b) => (stats.hoursByEmployee[b.id] || 0) - (stats.hoursByEmployee[a.id] || 0))
                                    .map((emp) => {
                                        const hours = stats.hoursByEmployee[emp.id] || 0;
                                        const max = Math.max(...Object.values(stats.hoursByEmployee));
                                        const pct = max > 0 ? (hours / max) * 100 : 0;
                                        return (
                                            <div key={emp.id} style={{ marginBottom: 'var(--space-4)' }}>
                                                <div className="flex justify-between" style={{ marginBottom: 'var(--space-1)' }}>
                                                    <span className="text-sm font-semibold">{emp.name.split(' ').slice(0, 2).join(' ')}</span>
                                                    <span className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>{hours.toFixed(1)}h</span>
                                                </div>
                                                <div style={{
                                                    height: '8px',
                                                    background: 'var(--color-bg)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    overflow: 'hidden',
                                                }}>
                                                    <div style={{
                                                        height: '100%',
                                                        width: `${pct}%`,
                                                        background: 'var(--color-primary)',
                                                        borderRadius: 'var(--radius-sm)',
                                                        transition: 'width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                                    }} />
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
