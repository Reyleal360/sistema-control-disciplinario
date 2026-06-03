const { google } = require('googleapis');
const path = require('path');
const fs = require('fs');

const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID || '';
const CREDENTIALS_PATH = path.join(__dirname, '../../credentials.json');

let auth = null;
let sheetsEnabled = false;

const initAuth = () => {
  if (!SPREADSHEET_ID) {
    console.warn('⚠️  Google Sheets: GOOGLE_SHEET_ID no configurado. La sincronización está desactivada.');
    return false;
  }

  if (!fs.existsSync(CREDENTIALS_PATH)) {
    console.warn('⚠️  Google Sheets: credentials.json no encontrado. La sincronización está desactivada.');
    console.warn('   Coloca tu archivo de credenciales en: backend/credentials.json');
    return false;
  }

  try {
    const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
    auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    sheetsEnabled = true;
    console.log('✅  Google Sheets: Conectado correctamente');
    return true;
  } catch (err) {
    console.error('❌  Google Sheets: Error al inicializar:', err.message);
    return false;
  }
};

const ensureHeaders = async (sheets) => {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Faltas!A1:I1',
    });

    if (!response.data.values || response.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: 'Faltas!A1',
        valueInputOption: 'RAW',
        resource: {
          values: [['Fecha', 'Hora', 'Estudiante', 'Grado', 'Código', 'Profesor', 'Tipo Falta', 'Descripción', 'Estado']],
        },
      });
      console.log('✅  Google Sheets: Encabezados creados');
    }
  } catch (err) {
    // La hoja "Faltas" no existe, intentar crearla
    console.log('   Creando hoja "Faltas"...');
  }
};

const appendFalta = async (faltaData) => {
  if (!sheetsEnabled) return;

  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });

    await ensureHeaders(sheets);

    const row = [
      faltaData.fecha,
      faltaData.hora,
      faltaData.estudiante,
      faltaData.grado,
      faltaData.codigo,
      faltaData.profesor,
      faltaData.tipo.toUpperCase(),
      faltaData.descripcion,
      faltaData.estado,
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Faltas!A:I',
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: { values: [row] },
    });

    console.log(`✅  Google Sheets: Falta de "${faltaData.estudiante}" registrada`);
  } catch (err) {
    console.error('❌  Google Sheets: Error al agregar falta:', err.message);
    throw err;
  }
};

const syncAll = async (faltas, users) => {
  if (!sheetsEnabled) return;

  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: 'v4', auth: client });

    const headers = ['Fecha', 'Hora', 'Estudiante', 'Grado', 'Código', 'Profesor', 'Tipo Falta', 'Descripción', 'Estado'];
    const rows = faltas.map(f => {
      const estudiante = users.find(u => u.id === f.estudianteId);
      const profesor = users.find(u => u.id === f.profesorId);
      const fecha = new Date(f.fecha);
      return [
        fecha.toLocaleDateString('es-CO'),
        fecha.toLocaleTimeString('es-CO'),
        estudiante?.nombre || 'Desconocido',
        estudiante?.grado || '-',
        estudiante?.codigo || '-',
        profesor?.nombre || 'Desconocido',
        f.tipo.toUpperCase(),
        f.descripcion,
        f.estado,
      ];
    });

    // Limpiar hoja y reescribir todo
    await sheets.spreadsheets.values.clear({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Faltas!A:I',
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Faltas!A1',
      valueInputOption: 'RAW',
      resource: { values: [headers, ...rows] },
    });

    console.log(`✅  Google Sheets: Sincronización completa — ${rows.length} faltas`);
  } catch (err) {
    console.error('❌  Google Sheets: Error en sincronización completa:', err.message);
  }
};

module.exports = { initAuth, appendFalta, syncAll, isSheetsEnabled: () => sheetsEnabled };
