import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';

const tipoBadge = (tipo) => (
  <span className={`badge badge-${tipo}`}>
    {tipo === 'gravisima' ? '🔴 Gravísima' : tipo === 'grave' ? '🟡 Grave' : '🟢 Leve'}
  </span>
);

export default function AdminFaltas() {
  const [faltas, setFaltas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/faltas');
      setFaltas(res.data);
    } catch (e) {
      toast.error('Error al cargar faltas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar este llamado de atención?')) return;
    setDeleting(id);
    try {
      await api.delete(`/faltas/${id}`);
      toast.success('Llamado eliminado');
      setFaltas(prev => prev.filter(f => f.id !== id));
    } catch (e) {
      toast.error('Error al eliminar');
    } finally {
      setDeleting(null);
    }
  };

  const filtered = faltas.filter(f => {
    const q = search.toLowerCase();
    const matchSearch = !q || f.estudianteNombre?.toLowerCase().includes(q) || f.profesorNombre?.toLowerCase().includes(q) || f.descripcion?.toLowerCase().includes(q);
    const matchTipo = !filterTipo || f.tipo === filterTipo;
    return matchSearch && matchTipo;
  });

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Llamados de Atención</h1>
            <p>Gestión completa de faltas disciplinarias · {faltas.length} registros</p>
          </div>
        </div>

        <div className="page-container">
          {/* Filters */}
          <div className="card mb-6">
            <div className="flex gap-4 items-center" style={{ flexWrap: 'wrap' }}>
              <div className="search-bar">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Buscar por estudiante, profesor..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select
                className="form-select"
                style={{ width: 180 }}
                value={filterTipo}
                onChange={e => setFilterTipo(e.target.value)}
              >
                <option value="">Todos los tipos</option>
                <option value="leve">🟢 Leve</option>
                <option value="grave">🟡 Grave</option>
                <option value="gravisima">🔴 Gravísima</option>
              </select>
              <button className="btn btn-secondary btn-sm" onClick={load}>🔄 Actualizar</button>
              <span className="text-sm text-muted" style={{ marginLeft: 'auto' }}>
                {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>

          <div className="card">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : filtered.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Estudiante</th>
                      <th>Grado</th>
                      <th>Tipo</th>
                      <th>Descripción</th>
                      <th>Docente</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(f => (
                      <tr key={f.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {new Date(f.fecha).toLocaleDateString('es-CO')}<br />
                          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {new Date(f.fecha).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{f.estudianteNombre}</td>
                        <td>{f.estudianteGrado}</td>
                        <td>{tipoBadge(f.tipo)}</td>
                        <td style={{ maxWidth: 220 }}>
                          <span title={f.descripcion} style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 210 }}>
                            {f.descripcion}
                          </span>
                        </td>
                        <td>{f.profesorNombre}</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8' }}>
                            {f.estado}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => handleDelete(f.id)}
                            disabled={deleting === f.id}
                            title="Eliminar"
                          >
                            {deleting === f.id ? '...' : '🗑️'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state">
                <div className="icon">📋</div>
                <h3>Sin resultados</h3>
                <p>No se encontraron llamados de atención con estos filtros</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
