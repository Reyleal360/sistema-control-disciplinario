const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const USERS_FILE = path.join(__dirname, '../data/users.json');

const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
const saveUsers = (data) => fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));

// GET /api/users
const listar = (req, res) => {
  try {
    const users = getUsers().map(({ password: _, ...u }) => u);
    const { rol } = req.query;
    if (rol) return res.json(users.filter(u => u.rol === rol));
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios' });
  }
};

// POST /api/users
const crear = async (req, res) => {
  try {
    const { nombre, email, password, rol, grado, materia, codigo } = req.body;

    if (!nombre || !email || !password || !rol) {
      return res.status(400).json({ message: 'Nombre, email, contraseña y rol son requeridos' });
    }

    const rolesValidos = ['admin', 'profesor', 'estudiante'];
    if (!rolesValidos.includes(rol)) {
      return res.status(400).json({ message: 'Rol inválido' });
    }

    const users = getUsers();
    if (users.find(u => u.email === email)) {
      return res.status(409).json({ message: 'El email ya está registrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoUsuario = {
      id: uuidv4(),
      nombre,
      email,
      password: hashedPassword,
      rol,
      grado: grado || null,
      materia: materia || null,
      codigo: codigo || null,
      activo: true,
      createdAt: new Date().toISOString(),
    };

    users.push(nuevoUsuario);
    saveUsers(users);

    const { password: _, ...userSafe } = nuevoUsuario;
    res.status(201).json({ message: 'Usuario creado exitosamente', user: userSafe });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear usuario' });
  }
};

// PUT /api/users/:id
const actualizar = async (req, res) => {
  try {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Usuario no encontrado' });

    const { password, ...rest } = req.body;
    let updated = { ...users[idx], ...rest, updatedAt: new Date().toISOString() };

    if (password) {
      updated.password = await bcrypt.hash(password, 10);
    }

    users[idx] = updated;
    saveUsers(users);

    const { password: _, ...userSafe } = updated;
    res.json({ message: 'Usuario actualizado', user: userSafe });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario' });
  }
};

// DELETE /api/users/:id (soft delete)
const eliminar = (req, res) => {
  try {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Usuario no encontrado' });

    users[idx].activo = false;
    users[idx].updatedAt = new Date().toISOString();
    saveUsers(users);

    res.json({ message: 'Usuario desactivado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario' });
  }
};

// GET /api/users/estudiantes — lista rápida para el formulario
const listarEstudiantes = (req, res) => {
  try {
    const students = getUsers()
      .filter(u => u.rol === 'estudiante' && u.activo)
      .map(({ password: _, ...u }) => u);
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estudiantes' });
  }
};

module.exports = { listar, crear, actualizar, eliminar, listarEstudiantes };
