import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminFaltas from './pages/admin/Faltas';
import AdminUsuarios from './pages/admin/Usuarios';
import ProfesorDashboard from './pages/profesor/Dashboard';
import NuevaFalta from './pages/profesor/NuevaFalta';
import EstudianteDashboard from './pages/estudiante/Dashboard';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.rol === 'admin') return <Navigate to="/admin" replace />;
  if (user.rol === 'profesor') return <Navigate to="/profesor" replace />;
  if (user.rol === 'estudiante') return <Navigate to="/estudiante" replace />;
  return <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '12px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#1e293b' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/faltas" element={<ProtectedRoute roles={['admin']}><AdminFaltas /></ProtectedRoute>} />
          <Route path="/admin/usuarios" element={<ProtectedRoute roles={['admin']}><AdminUsuarios /></ProtectedRoute>} />

          {/* Profesor */}
          <Route path="/profesor" element={<ProtectedRoute roles={['profesor']}><ProfesorDashboard /></ProtectedRoute>} />
          <Route path="/profesor/nueva-falta" element={<ProtectedRoute roles={['profesor']}><NuevaFalta /></ProtectedRoute>} />

          {/* Estudiante */}
          <Route path="/estudiante" element={<ProtectedRoute roles={['estudiante']}><EstudianteDashboard /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
