import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const tipoBadge = (tipo) => (
  <span className={`badge badge-${tipo}`}>
    {tipo === 'gravisima' ? '🔴 Gravísima' : tipo === 'grave' ? '🟡 Grave' : '🟢 Leve'}
  </span>
);

const TIPO_LABELS = {
  leve: { icon: '🟢', label: 'Leve', desc: 'Comportamiento leve que interrumpe actividades' },
  grave: { icon: '🟡', label: 'Grave', desc: 'Afecta significativamente el ambiente escolar' },
  gravisima: { icon: '🔴', label: 'Gravísima', desc: 'Atenta contra la integridad de la comunidad' },
};

export default function EstudianteDashboard() {
  const { user } = useAuth();
  const [faltas, setFaltas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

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

  const riesgo = stats.gravisimas >= 2 ? 'alto' : stats.graves >= 3 ? 'medio' : 'bajo';
  const riesgoConfig = {
    alto: { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', label: 'Riesgo Alto ⚠️' },
    medio: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: 'Riesgo Medio ⚠️' },
    bajo: { color: '#10b981', bg: 'rgba(16,185,129,0.12)', label: 'Sin riesgo ✅' },
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Mi Historial Disciplinario</h1>
            <p>{user?.nombre} · Grado {user?.grado} · Código: {user?.codigo || 'N/A'}</p>
          </div>
          <span className="badge" style={{ background: riesgoConfig[riesgo].bg, color: riesgoConfig[riesgo].color, padding: '8px 16px', fontSize: 13 }}>
            {riesgoConfig[riesgo].label}
          </span>
        </div>

        <div className="page-container">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card" style={{ '--stat-color': '#6366f1', '--stat-bg': 'rgba(99,102,241,0.12)' }}>
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <p className="label">Total Faltas</p>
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

          {stats.gravisimas >= 2 && (
            <div className="alert alert-warning">
              ⚠️ Tienes {stats.gravisimas} faltas gravísimas. Por favor comunícate con el coordinador de convivencia.
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Mis Llamados de Atención</h3>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : faltas.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {faltas.map(f => (
                  <div
                    key={f.id}
                    className="card"
                    style={{ padding: 20, cursor: 'pointer', border: '1px solid var(--border)' }}
                    onClick={() => setSelected(selected?.id === f.id ? null : f)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div style={{
                          width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                          background: TIPO_LABELS[f.tipo]?.bg || 'rgba(99,102,241,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 22,
                        }}>
                          {TIPO_LABELS[f.tipo]?.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
                            {tipoBadge(f.tipo)}
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              {new Date(f.fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: 0 }}>
                            Registrado por: <strong style={{ color: 'var(--text-primary)' }}>{f.profesorNombre}</strong>
                          </p>
                        </div>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: 18, transition: 'transform 0.2s', transform: selected?.id === f.id ? 'rotate(180deg)' : 'none' }}>
                        ▾
                      </span>
                    </div>

                    {selected?.id === f.id && (
                      <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          Descripción de los hechos
                        </p>
                        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.7 }}>
                          {f.descripcion}
                        </p>
                        <div style={{ marginTop: 12, display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)' }}>
                          <span>Estado: <strong style={{ color: 'var(--accent-light)' }}>{f.estado}</strong></span>
                          <span>Hora: {new Date(f.fecha).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">🌟</div>
                <h3>¡Sin llamados de atención!</h3>
                <p>No tienes faltas disciplinarias registradas. ¡Sigue así!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
