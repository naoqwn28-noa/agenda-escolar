const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const authController = require('./controllers/authController');
const appController = require('./controllers/appController');
const authMiddleware = require('./middlewares/authMiddleware');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 3005;

// Confiar en el proxy reverso de Render para sesiones/cookies
app.set('trust proxy', 1);

// Configuración del motor de vistas EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares globales
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Middleware de preferencia de tema mediante cookie visible con expiración
app.use((req, res, next) => {
    const temaActual = req.cookies.agenda_tema === 'dark' ? 'dark' : 'light';
    res.locals.tema = temaActual;
    next();
});

// Configuración de sesiones
app.use(session({
    secret: process.env.SESSION_SECRET || 'secreto_super_seguro',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 24
    }
}));

// --- PREFERENCIAS / COOKIES ---
app.post('/preferences/theme', (req, res) => {
    const temaSeleccionado = req.body.theme === 'dark' ? 'dark' : 'light';
    res.cookie('agenda_tema', temaSeleccionado, {
        maxAge: 1000 * 60 * 60 * 24 * 7, // Expira en 7 días
        httpOnly: false,
        sameSite: 'lax',
        path: '/'
    });
    const redirigirA = req.get('Referer') || '/dashboard';
    res.redirect(redirigirA);
});

// --- RUTAS PÚBLICAS ---
app.get('/', (req, res) => res.render('auth/login', { error: null }));
app.get('/login', (req, res) => res.render('auth/login', { error: null }));
app.post('/login', authController.login);

app.get('/register', (req, res) => res.render('auth/register', { error: null }));
app.post('/register', authController.register);

app.get('/logout', authController.logout);

// --- RUTAS PRIVADAS ---
app.get('/dashboard', authMiddleware, appController.getDashboard);

// Web App 1: Libreta de Tareas
app.get('/tasks', authMiddleware, appController.getTasksView);
app.get('/tasks/new', authMiddleware, appController.getNewTaskView);
app.post('/tasks', authMiddleware, appController.createTask);
app.get('/tasks/edit/:id', authMiddleware, appController.getEditTaskView);
app.post('/tasks/edit/:id', authMiddleware, appController.updateTask);
app.post('/tasks/delete/:id', authMiddleware, appController.deleteTask);

// Web App 2: Calculadora de Promedio
app.get('/grades', authMiddleware, appController.getGradesView);
app.post('/grades/add', authMiddleware, appController.addGrade);
app.post('/grades/delete/:id', authMiddleware, appController.deleteGrade);

// Web App 3: Simulador de Carga de Estudio
app.get('/simulator', authMiddleware, appController.getSimulatorView);
app.post('/simulator', authMiddleware, appController.calculateSimulation);

// Middleware global de manejo de errores
app.use(errorHandler);

// Encender el servidor
app.listen(PORT, () => {
    console.log(`Servidor seguro corriendo en http://localhost:${PORT}`);
});