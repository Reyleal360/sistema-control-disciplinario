# Sistema de Control Disciplinario Estudiantil

Plataforma digital interactiva diseñada para la gestión de la convivencia escolar. Permite registrar novedades de conducta, ejecutar reglas automáticas de sanción, enviar notificaciones por correo y analizar métricas clave en tiempo real. 

Esta aplicación simula una arquitectura de **AppSheet** con **Google Sheets** como base de datos, almacenando y sincronizando la información mediante `LocalStorage` en el navegador del cliente.

## 🚀 Características Clave

* **Múltiples Roles de Usuario (Role Switcher)**:
  * 👑 **Coordinador**: Acceso total. Modifica el estado de citaciones y llamados, anula registros erróneos, visualiza la base de datos completa de Google Sheets y filtra reportes.
  * 👩‍🏫 **Docente**: Registra incidentes y faltas, agrega evidencias digitales y consulta fichas disciplinarias.
  * 🎒 **Estudiante**: Vista protegida y restringida. Consulta únicamente su ficha disciplinaria, su historial de llamados/citaciones y su buzón de correos recibidos.
* **Módulo de Automatización (Reglas de Negocio)**:
  1. 🔔 **3 Faltas Leves**: Genera automáticamente un *Llamado de Atención* y notifica por correo al estudiante y acudiente.
  2. ⚠️ **2 Faltas Graves**: Genera automáticamente una *Citación de Acudiente*, alertando a Coordinación, acudiente y estudiante.
  3. 🚨 **1 Falta Muy Grave**: Genera inmediatamente una *Citación Disciplinaria de Emergencia*, notificando a todos los actores.
* **Dashboard Estadístico Interactivo**: Gráficas dinámicas de barras y rosquilla (utilizando `Chart.js`) que muestran las faltas agrupadas por grado/severidad y la distribución general de incidentes.
* **Simulador de Hojas de Datos (Google Sheets)**: Pestaña especial que muestra las tablas internas de datos en crudo (`Estudiantes`, `Faltas`, `Registro_Faltas`, `Llamados_Atencion`, `Citaciones`, `Notificaciones`). Permite a los administradores depurar o eliminar filas directamente del "backend".
* **Buzón de Notificaciones**: Bandeja de entrada simulada que muestra las plantillas de correo HTML que el sistema despacha automáticamente tras el registro de novedades.
* **Ficha Disciplinaria Individual**: Historial cronológico tipo línea de tiempo (timeline) consolidado de novedades y sanciones de cada estudiante.

## 🛠️ Tecnologías Utilizadas

* **Estructura**: HTML5 Semántico.
* **Estilos**: Vanilla CSS con variables CSS personalizadas, diseño responsivo y efectos visuales de alta fidelidad (Glassmorphism).
* **Lógica**: JavaScript ES6 puro, sin dependencias externas pesadas.
* **Gráficos**: Chart.js (cargado vía CDN).
* **Iconografía**: FontAwesome 6.4.0 (cargado vía CDN).
* **Almacenamiento**: LocalStorage (simulación persistente de Google Sheets).

## 📂 Estructura del Proyecto

* `index.html` — Contenedor principal de la aplicación, formularios y diálogos de interfaz.
* `styles.css` — Diseño visual moderno responsivo móvil y estilos impresos para reportes.
* `app.js` — Lógica de negocio, base de datos simulada y evaluación de reglas.
* `mockData.js` — Datos de prueba iniciales pre-cargados (estudiantes, faltas tipificadas e historial previo).
* `README.md` — Manual de usuario e información técnica del sistema.

## 💻 ¿Cómo Ejecutar la Aplicación?

1. **Abrir localmente**:
   Puedes abrir el archivo [index.html](index.html) directamente en cualquier navegador moderno haciendo doble clic sobre él.
   
2. **Servidor Local de Desarrollo (Opcional)**:
   Si deseas utilizar un servidor HTTP local para evitar restricciones CORS o para pruebas integradas de red, puedes ejecutar cualquiera de los siguientes comandos en la raíz del proyecto:
   * **NodeJS**: `npx -y http-server`
   * **Python**: `python -m http.server 8000`
   Abre luego tu navegador en `http://localhost:8080` (para http-server) o `http://localhost:8000` (para Python).