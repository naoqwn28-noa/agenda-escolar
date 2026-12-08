const authMiddleware = (req, res, next) => {
    // Verifica si existe una sesión de usuario activa
    if (req.session && req.session.userId) {
        return next(); // El usuario está autenticado, puede continuar
    }
    // Si no está logueado, lo redirige al login con seguridad
    res.redirect('/login');
};

module.exports = authMiddleware;