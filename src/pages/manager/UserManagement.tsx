import { useState, useMemo, type FormEvent } from 'react';
import { getUsers, createUser, updateUser, deleteUser } from '../../lib/storage';
import type { User, UserRole } from '../../types';
import { getInitials } from '../../utils/helpers';
import {
    Users,
    UserPlus,
    Edit2,
    Trash2,
    X,
    Shield,
    User as UserIcon,
} from 'lucide-react';

export default function UserManagement() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        username: '',
        password: '',
        role: 'employee' as UserRole,
        area: '',
    });

    const users = useMemo(() => {
        return getUsers().sort((a, b) => {
            if (a.role === 'manager' && b.role !== 'manager') return -1;
            if (a.role !== 'manager' && b.role === 'manager') return 1;
            return a.name.localeCompare(b.name);
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refreshKey]);

    const openNew = () => {
        setEditingUser(null);
        setFormData({ name: '', username: '', password: '', role: 'employee', area: '' });
        setError('');
        setShowModal(true);
    };

    const openEdit = (u: User) => {
        setEditingUser(u);
        setFormData({ name: u.name, username: u.username, password: '', role: u.role, area: u.area });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            if (editingUser) {
                const updates: Partial<User> = {
                    name: formData.name,
                    area: formData.area,
                    role: formData.role,
                };
                if (formData.password) updates.password = formData.password;
                updateUser(editingUser.id, updates);
            } else {
                if (!formData.password) {
                    setError('Senha é obrigatória para novos usuários');
                    return;
                }
                createUser({
                    name: formData.name,
                    username: formData.username,
                    password: formData.password,
                    role: formData.role,
                    area: formData.area,
                    active: true,
                });
            }
            setShowModal(false);
            setRefreshKey((k) => k + 1);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao salvar');
        }
    };

    const handleToggleActive = (u: User) => {
        updateUser(u.id, { active: !u.active });
        setRefreshKey((k) => k + 1);
    };

    const handleDelete = (u: User) => {
        if (!confirm(`Excluir ${u.name}? Esta ação não pode ser desfeita.`)) return;
        deleteUser(u.id);
        setRefreshKey((k) => k + 1);
    };

    return (
        <>
            <div className="page-header">
                <div>
                    <h1>Funcionários</h1>
                    <p>Gerenciar usuários do sistema</p>
                </div>
                <button className="btn btn-primary" onClick={openNew}>
                    <UserPlus size={18} />
                    Novo Funcionário
                </button>
            </div>

            <div className="page-body">
                <div className="card animate-fade-in-up">
                    <div className="data-table-container" style={{ border: 'none' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th></th>
                                    <th>Nome</th>
                                    <th>Usuário</th>
                                    <th>Perfil</th>
                                    <th>Área</th>
                                    <th>Status</th>
                                    <th>Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((u) => (
                                    <tr key={u.id} style={{ opacity: u.active ? 1 : 0.5 }}>
                                        <td>
                                            <div className="sidebar-avatar" style={{ width: 32, height: 32, fontSize: 'var(--text-xs)' }}>
                                                {getInitials(u.name)}
                                            </div>
                                        </td>
                                        <td className="font-semibold">{u.name}</td>
                                        <td className="text-muted">{u.username}</td>
                                        <td>
                                            {u.role === 'manager' ? (
                                                <span className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-accent)' }}>
                                                    <Shield size={14} /> Gestor
                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-2 text-sm text-muted">
                                                    <UserIcon size={14} /> Funcionário
                                                </span>
                                            )}
                                        </td>
                                        <td>{u.area}</td>
                                        <td>
                                            <button
                                                className={`badge ${u.active ? 'badge-approved' : 'badge-rejected'}`}
                                                style={{ cursor: 'pointer', border: 'none' }}
                                                onClick={() => handleToggleActive(u)}
                                                title={u.active ? 'Clique para desativar' : 'Clique para ativar'}
                                            >
                                                {u.active ? 'Ativo' : 'Inativo'}
                                            </button>
                                        </td>
                                        <td>
                                            <div className="btn-group">
                                                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)} title="Editar">
                                                    <Edit2 size={16} />
                                                </button>
                                                {u.role !== 'manager' && (
                                                    <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(u)} title="Excluir"
                                                        style={{ color: 'var(--color-danger)' }}>
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Modal */}
                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>{editingUser ? 'Editar Funcionário' : 'Novo Funcionário'}</h2>
                                <button className="modal-close" onClick={() => setShowModal(false)}>
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    {error && <div className="login-error">{error}</div>}

                                    <div className="form-group">
                                        <label className="form-label" htmlFor="name">Nome Completo <span className="required">*</span></label>
                                        <input
                                            id="name"
                                            type="text"
                                            className="form-input"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="username">
                                                Usuário <span className="required">*</span>
                                            </label>
                                            <input
                                                id="username"
                                                type="text"
                                                className="form-input"
                                                value={formData.username}
                                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                                required
                                                disabled={!!editingUser}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="password">
                                                Senha {!editingUser && <span className="required">*</span>}
                                            </label>
                                            <input
                                                id="password"
                                                type="password"
                                                className="form-input"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                placeholder={editingUser ? 'Deixe vazio para manter' : ''}
                                                required={!editingUser}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="role">Perfil</label>
                                            <select
                                                id="role"
                                                className="form-select"
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                                            >
                                                <option value="employee">Funcionário</option>
                                                <option value="manager">Gestor</option>
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="area">Área <span className="required">*</span></label>
                                            <input
                                                id="area"
                                                type="text"
                                                className="form-input"
                                                value={formData.area}
                                                onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingUser ? 'Salvar' : 'Criar Funcionário'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
