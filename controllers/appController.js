const taskModel = require('../models/taskModel');

const appController = {
    // Mostrar el dashboard principal con los botones de libreta
    getDashboard: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const tasks = await taskModel.getByUserId(userId);

            res.render('dashboard', { userName, taskCount: tasks.length, error: null });
        } catch (error) {
            next(error);
        }
    },

    // Mostrar únicamente la lista de tareas pendientes
    getTasksView: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const tasks = await taskModel.getByUserId(userId);

            res.render('apps/tasks', { userName, tasks, error: null });
        } catch (error) {
            next(error);
        }
    },

    // Mostrar formulario independiente para agregar una tarea nueva
    getNewTaskView: async (req, res, next) => {
        try {
            const userName = req.session.userName;
            res.render('apps/new-task', { userName, error: null });
        } catch (error) {
            next(error);
        }
    },

    // Guardar una nueva tarea y redirigir a la libreta de pendientes
    createTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const { titulo, descripcion, fecha_limite } = req.body;

            if (!titulo) {
                return res.redirect('/tasks/new');
            }

            await taskModel.create(userId, titulo, descripcion, fecha_limite);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    },

    // Mostrar formulario para editar una tarea existente
    getEditTaskView: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const taskId = req.params.id;
            const userName = req.session.userName;

            const task = await taskModel.getById(taskId, userId);
            if (!task) {
                return res.redirect('/tasks');
            }

            res.render('apps/edit-task', { userName, task, error: null });
        } catch (error) {
            next(error);
        }
    },

    // Guardar los cambios de la tarea editada
    updateTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const taskId = req.params.id;
            const { titulo, descripcion, fecha_limite } = req.body;

            if (!titulo) {
                return res.redirect(`/tasks/edit/${taskId}`);
            }

            await taskModel.update(taskId, userId, titulo, descripcion, fecha_limite);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    },

    // Eliminar tarea de forma segura
    deleteTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const taskId = req.params.id;

            await taskModel.delete(taskId, userId);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    }
};

module.exports = appController;