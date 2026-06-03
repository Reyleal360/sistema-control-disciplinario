import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const tipoBadge = (tipo) => (
  <span className={`badge badge-${tipo}`}>
    {tipo === 'gravisima' ? '🔴 Gravísima' : tipo === 'grave' ? '🟡 Grave' : '🟢 Leve'}
  </span>
);

export default function ProfesorDashboard() {
  const { user } = useAuth();
  const [faltas, setFaltas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/faltas')
      .then(res => setFaltas(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total: faltas.length,
    leves: faltas.filter(f => f.tipo === 'leve').length,
    graves: faltas.filter(f => f.tipo === 'grave').length,
    gravisimas: faltas.filter(f => f.tipo === 'gravisima').length,
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Panel del Docente</h1>
            <p>Bienvenido, {user?.nombre} · {user?.materia} · Grado {user?.grado}</p>
          </div>
          <Link to="/profesor/nueva-falta" className="btn btn-primary">
            ✏️ Nuevo Llamado de Atención
          </Link>
        </div>

        <div className="page-container">
          <div className="stats-grid">
            <div className="stat-card" style={{ '--stat-color': '#6366f1', '--stat-bg': 'rgba(99,102,241,0.12)' }}>
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <p className="label">Mis Llamados</p>
                <p className="value">{stats.total}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#10b981', '--stat-bg': 'rgba(16,185,129,0.12)' }}>
              <div className="stat-icon">🟢</div>
              <div className="stat-info">
                <p className="label">Leves</p>
                <p className="value">{stats.leves}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#f59e0b', '--stat-bg': 'rgba(245,158,11,0.12)' }}>
              <div className="stat-icon">🟡</div>
              <div className="stat-info">
                <p className="label">Graves</p>
                <p className="value">{stats.graves}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#ef4444', '--stat-bg': 'rgba(239,68,68,0.12)' }}>
              <div className="stat-icon">🔴</div>
              <div className="stat-info">
                <p className="label">Gravísimas</p>
                <p className="value">{stats.gravisimas}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Mis Llamados de Atención Recientes</h3>
              <Link to="/profesor/nueva-falta" className="btn btn-primary btn-sm">➕ Registrar</Link>
            </div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : faltas.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Estudiante</th>
                      <th>Grado</th>
                      <th>Tipo</th>
                      <th>Descripción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faltas.map(f => (
                      <tr key={f.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>{new Date(f.fecha).toLocaleDateString('es-CO')}</td>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f.estudianteNombre}</td>
                        <td>{f.estudianteGrado}</td>
                        <td>{tipoBadge(f.tipo)}</td>
                        <td style={{ maxWidth: 250 }}>
                          <span title={f.descripcion} style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 240 }}>
                            {f.descripcion}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">✏️</div>
                <h3>Sin llamados registrados</h3>
                <p>Aún no has registrado ningún llamado de atención</p>
                <Link to="/profesor/nueva-falta" className="btn btn-primary mt-4">Registrar primero</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
