const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

const authController = {
    // Procesar el registro de un nuevo usuario
    register: async (req, res, next) => {
        try {
            const { nombre, email, password } = req.body;

            // Validación exhaustiva en el backend
            if (!nombre || !email || !password) {
                return res.render('auth/register', { error: 'Todos los campos son obligatorios.' });
            }

            // Verificar si el usuario ya existe
            const existingUser = await userModel.findByEmail(email);
            if (existingUser) {
                return res.render('auth/register', { error: 'El correo electrónico ya está registrado.' });
            }

            // Encriptar contraseña con bcrypt (factor de costo 10)
            const saltRounds = 10;
            const passwordHash = await bcrypt.hash(password, saltRounds);

            // Guardar usuario en la base de datos
            await userModel.create(nombre, email, passwordHash);

            res.redirect('/login');
        } catch (error) {
            next(error); // Envía el error al middleware privado de logs
        }
    },

    // Procesar el inicio de sesión
    login: async (req, res, next) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.render('auth/login', { error: 'Por favor completa todos los campos.' });
            }

            // Buscar usuario en la base de datos
            const user = await userModel.findByEmail(email);
            if (!user) {
                return res.render('auth/login', { error: 'Credenciales inválidas.' });
            }

            // Comparar contraseña ingresada con el hash seguro
            const match = await bcrypt.compare(password, user.password);
            if (!match) {
                return res.render('auth/login', { error: 'Credenciales inválidas.' });
            }

            // Crear sesión activa
            req.session.userId = user.id;
            req.session.userName = user.nombre;

            res.redirect('/dashboard');
        } catch (error) {
            next(error);
        }
    },

    // Cerrar sesión destruyendo variables
    logout: (req, res, next) => {
        req.session.destroy((err) => {
            if (err) return next(err);
            res.clearCookie('connect.sid');
            res.redirect('/login');
        });
    }
};

module.exports = authController;