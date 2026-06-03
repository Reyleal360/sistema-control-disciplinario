const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const { listar, crear, actualizar, eliminar, listarEstudiantes } = require('../controllers/usersController');

// Ruta especial para profesores — ver lista de estudiantes al crear falta
router.get('/estudiantes', auth, requireRole('admin', 'profesor'), listarEstudiantes);

// Solo admin puede gestionar usuarios
router.get('/', auth, requireRole('admin'), listar);
router.post('/', auth, requireRole('admin'), crear);
router.put('/:id', auth, requireRole('admin'), actualizar);
router.delete('/:id', auth, requireRole('admin'), eliminar);

module.exports = router;
