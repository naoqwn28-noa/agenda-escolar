// Simulación de base de datos en memoria para Tareas
let tasks = [];

const Task = {
  getAll: async () => {
    return tasks;
  },

  create: async (title, description) => {
    const newTask = { id: tasks.length + 1, title, description, completed: false };
    tasks.push(newTask);
    return newTask;
  },

  delete: async (id) => {
    tasks = tasks.filter(task => task.id != id);
    return true;
  }
};

exports.Task = Task; // O module.exports = Task; según lo tengas configurado