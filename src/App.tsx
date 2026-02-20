import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import NewEntry from './pages/employee/NewEntry';
import ManagerDashboard from './pages/manager/ManagerDashboard';
import PendingRequests from './pages/manager/PendingRequests';
import UserManagement from './pages/manager/UserManagement';
import Reports from './pages/manager/Reports';

function ProtectedRoute({ children, requiredRole }: { children: React.ReactNode; requiredRole?: 'manager' | 'employee' }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'manager' ? '/gestor' : '/dashboard'} replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={user.role === 'manager' ? '/gestor' : '/dashboard'} replace /> : <Login />} />

      {/* Employee Routes */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to={user?.role === 'manager' ? '/gestor' : '/dashboard'} replace />} />
        <Route path="dashboard" element={<ProtectedRoute requiredRole="employee"><EmployeeDashboard /></ProtectedRoute>} />
        <Route path="novo-registro" element={<ProtectedRoute requiredRole="employee"><NewEntry /></ProtectedRoute>} />
      </Route>

      {/* Manager Routes */}
      <Route path="/gestor" element={<ProtectedRoute requiredRole="manager"><Layout /></ProtectedRoute>}>
        <Route index element={<ManagerDashboard />} />
        <Route path="pendentes" element={<PendingRequests />} />
        <Route path="usuarios" element={<UserManagement />} />
        <Route path="relatorios" element={<Reports />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
