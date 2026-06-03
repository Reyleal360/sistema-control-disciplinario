const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const USERS_FILE = path.join(__dirname, '../data/users.json');

const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    const users = getUsers();
    const user = users.find(u => u.email === email && u.activo);

    if (!user) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
        grado: user.grado || null,
        codigo: user.codigo || null,
        materia: user.materia || null,
      },
      process.env.JWT_SECRET || 'secret_disciplinario_2024',
      { expiresIn: '8h' }
    );

    const { password: _, ...userSafe } = user;

    res.json({
      message: 'Login exitoso',
      token,
      user: userSafe,
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const me = (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
  const { password: _, ...userSafe } = user;
  res.json(userSafe);
};

module.exports = { login, me };
