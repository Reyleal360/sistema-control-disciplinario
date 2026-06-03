import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Completa todos los campos');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`¡Bienvenido, ${user.nombre.split(' ')[0]}!`);
      if (user.rol === 'admin') navigate('/admin');
      else if (user.rol === 'profesor') navigate('/profesor');
      else navigate('/estudiante');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { email: 'admin@colegio.edu', password: '123456' },
      profesor: { email: 'profesor@colegio.edu', password: '123456' },
      estudiante: { email: 'estudiante@colegio.edu', password: '123456' },
    };
    setEmail(creds[role].email);
    setPassword(creds[role].password);
  };

  return (
    <div className="login-page">
      <div className="login-bg" />
      <div className="login-grid" />

      <div className="login-card">
        <div className="login-logo">🏫</div>
        <h1 className="login-title">Control Disciplinario</h1>
        <p className="login-subtitle">Sistema Escolar · Inicia sesión para continuar</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Correo Electrónico</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="usuario@colegio.edu"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '13px' }}
            disabled={loading}
          >
            {loading ? <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Ingresando...</> : '→ Iniciar Sesión'}
          </button>
        </form>

        <div className="login-hint">
          <p>🔑 Usuarios de prueba (contraseña: 123456)</p>
          <code>
            <button onClick={() => fillDemo('admin')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, font: 'inherit' }}>admin@colegio.edu → Admin</button><br />
            <button onClick={() => fillDemo('profesor')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, font: 'inherit' }}>profesor@colegio.edu → Profesor</button><br />
            <button onClick={() => fillDemo('estudiante')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, font: 'inherit' }}>estudiante@colegio.edu → Estudiante</button>
          </code>
        </div>
      </div>
    </div>
  );
}
