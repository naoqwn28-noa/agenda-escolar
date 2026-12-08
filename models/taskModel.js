const pool = require('../config/db');

const taskModel = {
    // Obtener todas las tareas de un usuario específico
    getByUserId: async (userId) => {
        const query = 'SELECT * FROM tareas WHERE usuario_id = ? ORDER BY fecha_creacion DESC';
        const [rows] = await pool.execute(query, [userId]);
        return rows;
    },

    // Obtener una tarea específica por su ID (para editar)
    getById: async (taskId, userId) => {
        const query = 'SELECT * FROM tareas WHERE id = ? AND usuario_id = ?';
        const [rows] = await pool.execute(query, [taskId, userId]);
        return rows[0];
    },

    // Crear una nueva tarea ligada al usuario logueado
    create: async (userId, titulo, descripcion, fecha_limite) => {
        const query = 'INSERT INTO tareas (usuario_id, titulo, descripcion, fecha_limite) VALUES (?, ?, ?, ?)';
        const [result] = await pool.execute(query, [userId, titulo, descripcion, fecha_limite]);
        return result.insertId;
    },

    // Actualizar una tarea existente
    update: async (taskId, userId, titulo, descripcion, fecha_limite) => {
        const query = 'UPDATE tareas SET titulo = ?, descripcion = ?, fecha_limite = ? WHERE id = ? AND usuario_id = ?';
        const [result] = await pool.execute(query, [titulo, descripcion, fecha_limite, taskId, userId]);
        return result.affectedRows;
    },

    // Eliminar una tarea asegurando que pertenezca al usuario
    delete: async (taskId, userId) => {
        const query = 'DELETE FROM tareas WHERE id = ? AND usuario_id = ?';
        const [result] = await pool.execute(query, [taskId, userId]);
        return result.affectedRows;
    }
};

module.exports = taskModel;