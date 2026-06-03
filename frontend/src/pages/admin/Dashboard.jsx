import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

const FALTA_COLORS = {
  leve: '#10b981',
  grave: '#f59e0b',
  gravisima: '#ef4444',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [faltas, setFaltas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, faltasRes] = await Promise.all([
          api.get('/faltas/stats'),
          api.get('/faltas'),
        ]);
        setStats(statsRes.data);
        setFaltas(faltasRes.data.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const pieData = stats ? [
    { name: 'Leves', value: stats.leves, color: FALTA_COLORS.leve },
    { name: 'Graves', value: stats.graves, color: FALTA_COLORS.grave },
    { name: 'Gravísimas', value: stats.gravisimas, color: FALTA_COLORS.gravisima },
  ] : [];

  const barData = stats
    ? Object.entries(stats.porMes || {}).map(([mes, total]) => ({ mes, total })).slice(-6)
    : [];

  const tipoBadge = (tipo) => (
    <span className={`badge badge-${tipo}`}>
      {tipo === 'gravisima' ? '🔴 Gravísima' : tipo === 'grave' ? '🟡 Grave' : '🟢 Leve'}
    </span>
  );

  if (loading) return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="loading-screen"><div className="spinner" /></div>
      </div>
    </div>
  );

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Panel de Administrador</h1>
            <p>Bienvenido, {user?.nombre} · {new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <Link to="/admin/faltas" className="btn btn-primary">
            📋 Ver Todas las Faltas
          </Link>
        </div>

        <div className="page-container">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card" style={{ '--stat-color': '#6366f1', '--stat-bg': 'rgba(99,102,241,0.12)' }}>
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <p className="label">Total Faltas</p>
                <p className="value">{stats?.total ?? 0}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#10b981', '--stat-bg': 'rgba(16,185,129,0.12)' }}>
              <div className="stat-icon">🟢</div>
              <div className="stat-info">
                <p className="label">Leves</p>
                <p className="value">{stats?.leves ?? 0}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#f59e0b', '--stat-bg': 'rgba(245,158,11,0.12)' }}>
              <div className="stat-icon">🟡</div>
              <div className="stat-info">
                <p className="label">Graves</p>
                <p className="value">{stats?.graves ?? 0}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#ef4444', '--stat-bg': 'rgba(239,68,68,0.12)' }}>
              <div className="stat-icon">🔴</div>
              <div className="stat-info">
                <p className="label">Gravísimas</p>
                <p className="value">{stats?.gravisimas ?? 0}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#8b5cf6', '--stat-bg': 'rgba(139,92,246,0.12)' }}>
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <p className="label">Total Estudiantes</p>
                <p className="value">{stats?.totalEstudiantes ?? 0}</p>
              </div>
            </div>
            <div className="stat-card" style={{ '--stat-color': '#ec4899', '--stat-bg': 'rgba(236,72,153,0.12)' }}>
              <div className="stat-icon">⚠️</div>
              <div className="stat-info">
                <p className="label">Con Faltas</p>
                <p className="value">{stats?.estudiantesConFaltas ?? 0}</p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid-2 mb-6">
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Faltas por Mes</h3>
              </div>
              {barData.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="mes" tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9' }} />
                    <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: '32px' }}>
                  <p className="text-sm text-muted">Sin datos aún</p>
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Distribución por Tipo</h3>
              </div>
              {stats?.total > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f1f5f9' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: '32px' }}>
                  <p className="text-sm text-muted">Sin datos aún</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent faltas */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Últimos Llamados de Atención</h3>
              <Link to="/admin/faltas" className="btn btn-secondary btn-sm">Ver todos →</Link>
            </div>
            {faltas.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Estudiante</th>
                      <th>Grado</th>
                      <th>Tipo</th>
                      <th>Descripción</th>
                      <th>Profesor</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {faltas.map(f => (
                      <tr key={f.id}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f.estudianteNombre}</td>
                        <td>{f.estudianteGrado}</td>
                        <td>{tipoBadge(f.tipo)}</td>
                        <td style={{ maxWidth: 200 }}>
                          <span title={f.descripcion} style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 180 }}>
                            {f.descripcion}
                          </span>
                        </td>
                        <td>{f.profesorNombre}</td>
                        <td>{new Date(f.fecha).toLocaleDateString('es-CO')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">📋</div>
                <h3>Sin llamados de atención</h3>
                <p>No hay registros todavía</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
