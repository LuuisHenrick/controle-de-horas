import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getInitials } from '../utils/helpers';
import {
    Clock,
    LayoutDashboard,
    PlusCircle,
    ClipboardList,
    Users,
    BarChart3,
    LogOut,
} from 'lucide-react';

export default function Layout() {
    const { user, logout, isManager } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    const employeeLinks = [
        { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Meus Registros' },
        { to: '/novo-registro', icon: <PlusCircle size={20} />, label: 'Novo Registro' },
    ];

    const managerLinks = [
        { to: '/gestor', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
        { to: '/gestor/pendentes', icon: <ClipboardList size={20} />, label: 'Pendências' },
        { to: '/gestor/usuarios', icon: <Users size={20} />, label: 'Funcionários' },
        { to: '/gestor/relatorios', icon: <BarChart3 size={20} />, label: 'Relatórios' },
    ];

    const links = isManager ? managerLinks : employeeLinks;

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-brand">
                        <div className="sidebar-brand-icon">
                            <Clock size={22} />
                        </div>
                        <div className="sidebar-brand-text">
                            <h2>Controle de Horas</h2>
                            <span>{isManager ? 'Painel do Gestor' : 'Painel do Funcionário'}</span>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="sidebar-section-label">Menu</div>
                    {links.map((link) => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            end={link.to === '/dashboard' || link.to === '/gestor'}
                        >
                            {link.icon}
                            {link.label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-avatar">{getInitials(user.name)}</div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user.name}</div>
                            <div className="sidebar-user-role">
                                {isManager ? 'Gestor' : user.area}
                            </div>
                        </div>
                    </div>
                    <button className="sidebar-link" onClick={handleLogout} style={{ width: '100%' }}>
                        <LogOut size={20} />
                        Sair
                    </button>
                </div>
            </aside>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}
