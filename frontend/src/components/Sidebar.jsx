import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const navItems = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
    { to: '/admin/faltas', label: 'Llamados de Atención', icon: '📋' },
    { to: '/admin/usuarios', label: 'Gestión de Usuarios', icon: '👥' },
  ],
  profesor: [
    { to: '/profesor', label: 'Mi Panel', icon: '📊', end: true },
    { to: '/profesor/nueva-falta', label: 'Nuevo Llamado', icon: '✏️' },
  ],
  estudiante: [
    { to: '/estudiante', label: 'Mi Historial', icon: '📋', end: true },
  ],
};

const roleLabels = { admin: 'Administrador', profesor: 'Docente', estudiante: 'Estudiante' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Sesión cerrada correctamente');
    navigate('/login');
  };

  const items = navItems[user?.rol] || [];
  const initials = user?.nombre?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🏫</div>
        <h2>Control Disciplinario</h2>
        <p>Sistema Escolar</p>
      </div>

      <nav className="sidebar-nav">
        <p className="nav-section-label">Menú Principal</p>
        {items.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <div className="user-card">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <p className="name">{user?.nombre}</p>
            <p className="role">{roleLabels[user?.rol]}</p>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          🚪 Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
