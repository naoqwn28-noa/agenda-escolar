// Almacenamiento en memoria RAM para tareas
let tasks = [];
let nextId = 1;

const taskModel = {
    getByUserId: async (userId) => {
        return tasks.filter(task => String(task.userId) === String(userId));
    },

    getAll: async () => {
        return tasks;
    },

    getById: async (id, userId) => {
        return tasks.find(
            task => String(task.id) === String(id) && String(task.userId) === String(userId)
        ) || null;
    },

    create: async (userId, titulo, descripcion = '', fecha_limite = '') => {
        const newTask = {
            id: nextId++,
            userId,
            titulo,
            descripcion,
            fecha_limite,
            completada: false
        };
        tasks.push(newTask);
        return newTask;
    },

    update: async (id, userId, titulo, descripcion = '', fecha_limite = '') => {
        const index = tasks.findIndex(
            task => String(task.id) === String(id) && String(task.userId) === String(userId)
        );
        if (index === -1) return null;

        tasks[index] = {
            ...tasks[index],
            titulo,
            descripcion,
            fecha_limite
        };
        return tasks[index];
    },

    delete: async (id, userId) => {
        const initialLength = tasks.length;
        tasks = tasks.filter(
            task => !(String(task.id) === String(id) && String(task.userId) === String(userId))
        );
        return tasks.length < initialLength;
    }
};

module.exports = taskModel;