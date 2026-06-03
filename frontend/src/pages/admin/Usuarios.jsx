import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';

const roleBadge = (rol) => <span className={`badge badge-${rol}`}>{rol}</span>;

export default function AdminUsuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRol, setFilterRol] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nombre: '', email: '', password: '', rol: 'estudiante', grado: '', materia: '', codigo: ''
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (e) {
      toast.error('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nombre || !form.email || !form.password || !form.rol) {
      toast.error('Completa los campos obligatorios');
      return;
    }
    setSaving(true);
    try {
      await api.post('/users', form);
      toast.success('Usuario creado exitosamente');
      setShowModal(false);
      setForm({ nombre: '', email: '', password: '', rol: 'estudiante', grado: '', materia: '', codigo: '' });
      load();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error al crear usuario');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id, nombre) => {
    if (!confirm(`¿Desactivar al usuario ${nombre}?`)) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Usuario desactivado');
      load();
    } catch (e) {
      toast.error('Error al desactivar usuario');
    }
  };

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    const matchSearch = !q || u.nombre?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    const matchRol = !filterRol || u.rol === filterRol;
    return matchSearch && matchRol;
  });

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Gestión de Usuarios</h1>
            <p>{users.length} usuarios registrados en el sistema</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            ➕ Nuevo Usuario
          </button>
        </div>

        <div className="page-container">
          {/* Filters */}
          <div className="card mb-6">
            <div className="flex gap-4 items-center" style={{ flexWrap: 'wrap' }}>
              <div className="search-bar">
                <span className="search-icon">🔍</span>
                <input
                  type="text"
                  placeholder="Buscar por nombre o email..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select className="form-select" style={{ width: 160 }} value={filterRol} onChange={e => setFilterRol(e.target.value)}>
                <option value="">Todos los roles</option>
                <option value="admin">Admin</option>
                <option value="profesor">Profesor</option>
                <option value="estudiante">Estudiante</option>
              </select>
            </div>
          </div>

          <div className="card">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '48px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Email</th>
                      <th>Rol</th>
                      <th>Grado / Materia</th>
                      <th>Código</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(u => (
                      <tr key={u.id} style={{ opacity: u.activo ? 1 : 0.4 }}>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 32, height: 32, borderRadius: '50%',
                              background: 'linear-gradient(135deg, var(--accent), var(--accent-dark))',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 12, fontWeight: 700, flexShrink: 0
                            }}>
                              {u.nombre?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                            </div>
                            {u.nombre}
                          </div>
                        </td>
                        <td>{u.email}</td>
                        <td>{roleBadge(u.rol)}</td>
                        <td>{u.grado || u.materia || '-'}</td>
                        <td>{u.codigo || '-'}</td>
                        <td>
                          <span className="badge" style={{ background: u.activo ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: u.activo ? '#10b981' : '#ef4444' }}>
                            {u.activo ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td>
                          {u.activo && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeactivate(u.id, u.nombre)}
                            >
                              Desactivar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Nuevo Usuario */}
      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">Nuevo Usuario</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nombre Completo *</label>
                  <input className="form-input" placeholder="Juan Pérez" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-input" type="email" placeholder="usuario@colegio.edu" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Contraseña *</label>
                  <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Rol *</label>
                  <select className="form-select" value={form.rol} onChange={e => setForm(p => ({ ...p, rol: e.target.value }))}>
                    <option value="estudiante">Estudiante</option>
                    <option value="profesor">Profesor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Grado</label>
                  <input className="form-input" placeholder="10°" value={form.grado} onChange={e => setForm(p => ({ ...p, grado: e.target.value }))} />
                </div>
                {form.rol === 'profesor' ? (
                  <div className="form-group">
                    <label className="form-label">Materia</label>
                    <input className="form-input" placeholder="Matemáticas" value={form.materia} onChange={e => setForm(p => ({ ...p, materia: e.target.value }))} />
                  </div>
                ) : form.rol === 'estudiante' ? (
                  <div className="form-group">
                    <label className="form-label">Código Estudiante</label>
                    <input className="form-input" placeholder="2024-003" value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} />
                  </div>
                ) : <div />}
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                  {saving ? 'Guardando...' : 'Crear Usuario'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
