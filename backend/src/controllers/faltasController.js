const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const sheetsService = require('../services/sheetsService');

const FALTAS_FILE = path.join(__dirname, '../data/faltas.json');
const USERS_FILE = path.join(__dirname, '../data/users.json');

const getFaltas = () => JSON.parse(fs.readFileSync(FALTAS_FILE, 'utf8'));
const saveFaltas = (data) => fs.writeFileSync(FALTAS_FILE, JSON.stringify(data, null, 2));
const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));

// GET /api/faltas — admin ve todas, profesor ve las de sus estudiantes, estudiante ve las propias
const listar = (req, res) => {
  try {
    let faltas = getFaltas();
    const { rol, id } = req.user;

    if (rol === 'estudiante') {
      faltas = faltas.filter(f => f.estudianteId === id);
    } else if (rol === 'profesor') {
      faltas = faltas.filter(f => f.profesorId === id);
    }

    // Enriquecer con datos de usuario
    const users = getUsers();
    const faltasEnriquecidas = faltas.map(f => {
      const estudiante = users.find(u => u.id === f.estudianteId);
      const profesor = users.find(u => u.id === f.profesorId);
      return {
        ...f,
        estudianteNombre: estudiante?.nombre || 'Desconocido',
        estudianteGrado: estudiante?.grado || '-',
        profesorNombre: profesor?.nombre || 'Desconocido',
      };
    });

    res.json(faltasEnriquecidas.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)));
  } catch (error) {
    console.error('Error al listar faltas:', error);
    res.status(500).json({ message: 'Error al obtener faltas' });
  }
};

// POST /api/faltas — solo profesores y admin
const crear = async (req, res) => {
  try {
    const { estudianteId, tipo, descripcion } = req.body;

    if (!estudianteId || !tipo || !descripcion) {
      return res.status(400).json({ message: 'Estudiante, tipo y descripción son requeridos' });
    }

    const tiposValidos = ['leve', 'grave', 'gravisima'];
    if (!tiposValidos.includes(tipo)) {
      return res.status(400).json({ message: 'Tipo de falta inválido' });
    }

    const users = getUsers();
    const estudiante = users.find(u => u.id === estudianteId && u.rol === 'estudiante');
    if (!estudiante) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    const ahora = new Date();
    const nuevaFalta = {
      id: uuidv4(),
      estudianteId,
      profesorId: req.user.id,
      tipo,
      descripcion,
      fecha: ahora.toISOString(),
      estado: 'activa',
      createdAt: ahora.toISOString(),
    };

    const faltas = getFaltas();
    faltas.push(nuevaFalta);
    saveFaltas(faltas);

    // Sincronizar con Google Sheets (no bloquea la respuesta)
    const profesor = users.find(u => u.id === req.user.id);
    sheetsService.appendFalta({
      fecha: ahora.toLocaleDateString('es-CO'),
      hora: ahora.toLocaleTimeString('es-CO'),
      estudiante: estudiante.nombre,
      grado: estudiante.grado || '-',
      codigo: estudiante.codigo || '-',
      profesor: profesor?.nombre || req.user.nombre,
      tipo,
      descripcion,
      estado: 'activa',
    }).catch(err => console.error('Error al sincronizar con Sheets:', err));

    res.status(201).json({
      message: 'Falta registrada exitosamente',
      falta: nuevaFalta,
    });
  } catch (error) {
    console.error('Error al crear falta:', error);
    res.status(500).json({ message: 'Error al registrar falta' });
  }
};

// GET /api/faltas/:id
const obtener = (req, res) => {
  try {
    const faltas = getFaltas();
    const falta = faltas.find(f => f.id === req.params.id);
    if (!falta) return res.status(404).json({ message: 'Falta no encontrada' });

    const { rol, id } = req.user;
    if (rol === 'estudiante' && falta.estudianteId !== id) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    if (rol === 'profesor' && falta.profesorId !== id) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const users = getUsers();
    const estudiante = users.find(u => u.id === falta.estudianteId);
    const profesor = users.find(u => u.id === falta.profesorId);

    res.json({
      ...falta,
      estudianteNombre: estudiante?.nombre,
      estudianteGrado: estudiante?.grado,
      profesorNombre: profesor?.nombre,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener falta' });
  }
};

// PUT /api/faltas/:id — admin puede actualizar estado
const actualizar = (req, res) => {
  try {
    const faltas = getFaltas();
    const idx = faltas.findIndex(f => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Falta no encontrada' });

    faltas[idx] = { ...faltas[idx], ...req.body, updatedAt: new Date().toISOString() };
    saveFaltas(faltas);

    res.json({ message: 'Falta actualizada', falta: faltas[idx] });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar falta' });
  }
};

// DELETE /api/faltas/:id — solo admin
const eliminar = (req, res) => {
  try {
    let faltas = getFaltas();
    const idx = faltas.findIndex(f => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Falta no encontrada' });

    faltas.splice(idx, 1);
    saveFaltas(faltas);

    res.json({ message: 'Falta eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar falta' });
  }
};

// GET /api/faltas/stats — estadísticas generales (admin)
const estadisticas = (req, res) => {
  try {
    const faltas = getFaltas();
    const users = getUsers();
    const estudiantes = users.filter(u => u.rol === 'estudiante');

    const stats = {
      total: faltas.length,
      leves: faltas.filter(f => f.tipo === 'leve').length,
      graves: faltas.filter(f => f.tipo === 'grave').length,
      gravisimas: faltas.filter(f => f.tipo === 'gravisima').length,
      totalEstudiantes: estudiantes.length,
      estudiantesConFaltas: [...new Set(faltas.map(f => f.estudianteId))].length,
      porMes: {},
    };

    faltas.forEach(f => {
      const mes = new Date(f.fecha).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
      stats.porMes[mes] = (stats.porMes[mes] || 0) + 1;
    });

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};

module.exports = { listar, crear, obtener, actualizar, eliminar, estadisticas };
