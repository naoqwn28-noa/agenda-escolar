const fs = require('fs');
const path = require('path');

const errorHandler = (err, req, res, next) => {
    const logPath = path.join(__dirname, '../logs/error.log');
    const errorMessage = `[${new Date().toISOString()}] - ${err.stack}\n`;

    // Escribe el error técnico de forma privada en el archivo de log
    fs.appendFile(logPath, errorMessage, (writeErr) => {
        if (writeErr) console.error('No se pudo escribir en el archivo de log:', writeErr);
    });

    // Muestra un mensaje lindo, limpio y amigable al usuario (sin exponer código interno)
    res.status(500).render('error', { 
        mensaje: 'Ocurrió un error inesperado en el sistema. Por favor, intenta de nuevo más tarde.' 
    });
};

module.exports = errorHandler;