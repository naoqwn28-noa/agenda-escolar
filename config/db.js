const mysql = require('mysql2/promise');
require('dotenv').config();

// Creamos un pool de conexiones seguro
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verificamos la conexión al iniciar
pool.getConnection()
    .then(connection => {
        console.log('¡Conexión exitosa y segura a la Base de Datos MySQL!');
        connection.release();
    })
    .catch(err => {
        console.error('Error de conexión a la Base de Datos:', err.message);
    });

module.exports = pool;