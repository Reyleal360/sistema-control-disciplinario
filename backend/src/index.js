require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const fs = require('fs');
const path = require('path');

const sheetsService = require('./services/sheetsService');

const authRoutes = require('./routes/auth');
const faltasRoutes = require('./routes/faltas');
const usersRoutes = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger básico
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString('es-CO')}] ${req.method} ${req.path}`);
  next();
});

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/faltas', faltasRoutes);
app.use('/api/users', usersRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    sheetsEnabled: sheetsService.isSheetsEnabled(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ message: 'Error interno del servidor' });
});

// Inicializar Google Sheets
sheetsService.initAuth();

// Cron: Sincronización completa con Google Sheets todos los días a las 11:50 PM
cron.schedule('50 23 * * *', async () => {
  console.log('🔄  Cron: Iniciando sincronización nocturna con Google Sheets...');
  try {
    const faltas = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/faltas.json'), 'utf8'));
    const users = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/users.json'), 'utf8'));
    await sheetsService.syncAll(faltas, users);
  } catch (err) {
    console.error('❌  Cron: Error en sincronización nocturna:', err.message);
  }
}, {
  timezone: 'America/Bogota'
});

app.listen(PORT, () => {
  console.log('');
  console.log('🏫  Sistema Control Disciplinario — Backend');
  console.log(`🚀  Servidor corriendo en http://localhost:${PORT}`);
  console.log('');
  console.log('📋  Usuarios de prueba (contraseña: 123456):');
  console.log('    admin@colegio.edu  → Admin');
  console.log('    profesor@colegio.edu → Profesor');
  console.log('    estudiante@colegio.edu → Estudiante');
  console.log('');
});

module.exports = app;
