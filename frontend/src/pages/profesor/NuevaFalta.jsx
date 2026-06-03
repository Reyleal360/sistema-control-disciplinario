import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';

const TIPOS = [
  {
    id: 'leve',
    icon: '🟢',
    name: 'Falta Leve',
    desc: 'Comportamiento que interrumpe levemente las actividades',
    color: 'var(--falta-leve)',
  },
  {
    id: 'grave',
    icon: '🟡',
    name: 'Falta Grave',
    desc: 'Afecta significativamente el ambiente escolar',
    color: 'var(--falta-grave)',
  },
  {
    id: 'gravisima',
    icon: '🔴',
    name: 'Falta Gravísima',
    desc: 'Atenta contra la integridad de la comunidad',
    color: 'var(--falta-gravisima)',
  },
];

export default function NuevaFalta() {
  const navigate = useNavigate();
  const [estudiantes, setEstudiantes] = useState([]);
  const [form, setForm] = useState({ estudianteId: '', tipo: '', descripcion: '' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get('/users/estudiantes')
      .then(res => setEstudiantes(res.data))
      .catch(() => toast.error('Error al cargar estudiantes'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.estudianteId || !form.tipo || !form.descripcion.trim()) {
      toast.error('Completa todos los campos');
      return;
    }
    if (form.descripcion.trim().length < 10) {
      toast.error('La descripción debe tener al menos 10 caracteres');
      return;
    }
    setSaving(true);
    try {
      await api.post('/faltas', form);
      setSuccess(true);
      toast.success('✅ Llamado de atención registrado y enviado a Google Sheets');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Error al registrar la falta');
    } finally {
      setSaving(false);
    }
  };

  if (success) {
    return (
      <div className="layout">
        <Sidebar />
        <div className="main-content">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, padding: 32 }}>
            <div className="card" style={{ maxWidth: 480, width: '100%', textAlign: 'center', padding: '48px 40px' }}>
              <div style={{ fontSize: 56, marginBottom: 24 }}>✅</div>
              <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12 }}>¡Registrado Exitosamente!</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 14 }}>
                El llamado de atención fue guardado y enviado automáticamente a Google Sheets.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    setSuccess(false);
                    setForm({ estudianteId: '', tipo: '', descripcion: '' });
                  }}
                >
                  ➕ Nuevo Llamado
                </button>
                <button className="btn btn-secondary" onClick={() => navigate('/profesor')}>
                  ← Volver al Panel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <div className="topbar">
          <div>
            <h1>Nuevo Llamado de Atención</h1>
            <p>Registra una falta disciplinaria · Se enviará automáticamente a Google Sheets</p>
          </div>
        </div>

        <div className="page-container">
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            <div className="alert alert-info mb-4">
              📊 Este registro se sincronizará automáticamente con Google Sheets en tiempo real
            </div>

            <form onSubmit={handleSubmit}>
              {/* Estudiante */}
              <div className="card mb-4">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>
                  1. Selecciona el Estudiante
                </h3>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Estudiante *</label>
                  <select
                    className="form-select"
                    value={form.estudianteId}
                    onChange={e => setForm(p => ({ ...p, estudianteId: e.target.value }))}
                  >
                    <option value="">-- Selecciona un estudiante --</option>
                    {estudiantes.map(e => (
                      <option key={e.id} value={e.id}>
                        {e.nombre} · {e.grado} · {e.codigo || 'Sin código'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tipo */}
              <div className="card mb-4">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>
                  2. Tipo de Falta *
                </h3>
                <div className="tipo-selector">
                  {TIPOS.map(t => (
                    <div
                      key={t.id}
                      className={`tipo-card ${form.tipo === t.id ? `selected-${t.id}` : ''}`}
                      onClick={() => setForm(p => ({ ...p, tipo: t.id }))}
                    >
                      <div className="icon">{t.icon}</div>
                      <div className="name" style={{ color: form.tipo === t.id ? t.color : 'var(--text-primary)' }}>
                        {t.name}
                      </div>
                      <div className="desc">{t.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Descripción */}
              <div className="card mb-4">
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>
                  3. Descripción de los Hechos *
                </h3>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe detalladamente qué ocurrió, cuándo y dónde. Esta información se guardará en el registro oficial..."
                    value={form.descripcion}
                    onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                    rows={5}
                  />
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
                    {form.descripcion.length} caracteres · mínimo 10
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                  style={{ flex: 1, justifyContent: 'center', padding: '14px' }}
                >
                  {saving ? (
                    <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Registrando...</>
                  ) : '✅ Registrar Llamado de Atención'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/profesor')}
                  disabled={saving}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
