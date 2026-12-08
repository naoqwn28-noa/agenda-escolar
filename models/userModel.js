const pool = require('../config/db');

const userModel = {
    // Buscar usuario por correo (Sentencia Preparada)
    findByEmail: async (email) => {
        const query = 'SELECT * FROM usuarios WHERE email = ?';
        const [rows] = await pool.execute(query, [email]);
        return rows[0];
    },

    // Registrar un nuevo usuario con contraseña encriptada (Sentencia Preparada)
    create: async (nombre, email, passwordHash) => {
        const query = 'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)';
        const [result] = await pool.execute(query, [nombre, email, passwordHash]);
        return result.insertId;
    }
};

module.exports = userModel;