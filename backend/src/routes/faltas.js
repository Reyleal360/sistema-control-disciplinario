const express = require('express');
const router = express.Router();
const { auth, requireRole } = require('../middleware/auth');
const {
  listar, crear, obtener, actualizar, eliminar, estadisticas
} = require('../controllers/faltasController');

// Stats (admin)
router.get('/stats', auth, requireRole('admin'), estadisticas);

// CRUD
router.get('/', auth, listar);
router.post('/', auth, requireRole('admin', 'profesor'), crear);
router.get('/:id', auth, obtener);
router.put('/:id', auth, requireRole('admin'), actualizar);
router.delete('/:id', auth, requireRole('admin'), eliminar);

module.exports = router;
