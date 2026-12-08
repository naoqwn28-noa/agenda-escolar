const taskModel = require('../models/taskModel');

// Almacenamiento en memoria por usuario para las Web Apps 2 y 3
const gradesByUser = new Map();
const simulationByUser = new Map();

function getUserGrades(userId) {
    if (!gradesByUser.has(userId)) {
        gradesByUser.set(userId, []);
    }
    return gradesByUser.get(userId);
}

function calculateAverage(grades) {
    if (!grades.length) {
        return { average: null, totalWeight: 0 };
    }
    let weightedSum = 0;
    let totalWeight = 0;

    for (const item of grades) {
        const score = Number(item.score);
        const weight = Number(item.weight) > 0 ? Number(item.weight) : 1;
        if (!Number.isNaN(score)) {
            weightedSum += score * weight;
            totalWeight += weight;
        }
    }

    if (totalWeight <= 0) {
        return { average: null, totalWeight: 0 };
    }

    return {
        average: Number((weightedSum / totalWeight).toFixed(2)),
        totalWeight
    };
}

function runStudySimulation(input) {
    const taskCount = Math.max(0, parseInt(input.taskCount, 10) || 0);
    const hoursPerTask = Math.max(0.25, parseFloat(input.hoursPerTask) || 1);
    const daysAvailable = Math.max(1, parseInt(input.daysAvailable, 10) || 1);
    const difficulty = ['facil', 'media', 'dificil'].includes(input.difficulty)
        ? input.difficulty
        : 'media';

    const multiplierMap = {
        facil: 0.85,
        media: 1.0,
        dificil: 1.35
    };

    const multiplier = multiplierMap[difficulty];
    const totalHours = Number((taskCount * hoursPerTask * multiplier).toFixed(2));
    const hoursPerDay = Number((totalHours / daysAvailable).toFixed(2));

    let recommendation = 'Carga equilibrada: puedes avanzar sin saturarte.';
    if (hoursPerDay > 5) {
        recommendation = 'Carga alta: divide en bloques cortos y prioriza entregas próximas.';
    } else if (hoursPerDay === 0) {
        recommendation = 'Sin horas asignadas: agrega tareas o días para simular tu plan.';
    }

    return {
        taskCount,
        hoursPerTask,
        daysAvailable,
        difficulty,
        multiplier,
        totalHours,
        hoursPerDay,
        recommendation
    };
}

const appController = {
    // --- DASHBOARD ---
    getDashboard: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const tasks = await taskModel.getByUserId(userId);
            const grades = getUserGrades(userId);
            const { average } = calculateAverage(grades);
            const simulation = simulationByUser.get(userId) || null;

            res.render('dashboard', {
                userName,
                taskCount: tasks.length,
                gradeCount: grades.length,
                average,
                simulation,
                error: null
            });
        } catch (error) {
            next(error);
        }
    },

    // --- WEB APP 1: LIBRETA DE TAREAS (CRUD + FILTRO) ---
    getTasksView: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const searchQuery = (req.query.q || '').trim();
            const allTasks = await taskModel.getByUserId(userId);

            const tasks = searchQuery
                ? allTasks.filter((t) =>
                    (t.titulo || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                    (t.descripcion || '').toLowerCase().includes(searchQuery.toLowerCase())
                )
                : allTasks;

            res.render('apps/tasks', {
                userName,
                tasks,
                searchQuery,
                totalTasks: allTasks.length,
                error: null
            });
        } catch (error) {
            next(error);
        }
    },

    getNewTaskView: async (req, res, next) => {
        try {
            const userName = req.session.userName;
            res.render('apps/new-task', { userName, error: null });
        } catch (error) {
            next(error);
        }
    },

    createTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const { titulo, descripcion, fecha_limite } = req.body;

            if (!titulo || !titulo.trim()) {
                return res.redirect('/tasks/new');
            }

            await taskModel.create(userId, titulo.trim(), (descripcion || '').trim(), fecha_limite);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    },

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

    updateTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const taskId = req.params.id;
            const { titulo, descripcion, fecha_limite } = req.body;

            if (!titulo || !titulo.trim()) {
                return res.redirect(`/tasks/edit/${taskId}`);
            }

            await taskModel.update(taskId, userId, titulo.trim(), (descripcion || '').trim(), fecha_limite);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    },

    deleteTask: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const taskId = req.params.id;

            await taskModel.delete(taskId, userId);
            res.redirect('/tasks');
        } catch (error) {
            next(error);
        }
    },

    // --- WEB APP 2: CALCULADORA DE PROMEDIO ---
    getGradesView: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const grades = getUserGrades(userId);
            const { average, totalWeight } = calculateAverage(grades);

            res.render('apps/grades', {
                userName,
                grades,
                average,
                totalWeight,
                error: null
            });
        } catch (error) {
            next(error);
        }
    },

    addGrade: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const subject = (req.body.subject || '').trim();
            const score = parseFloat(req.body.score);
            const weight = parseFloat(req.body.weight);

            const grades = getUserGrades(userId);
            const { average, totalWeight } = calculateAverage(grades);

            if (!subject || Number.isNaN(score) || score < 0 || score > 100) {
                return res.render('apps/grades', {
                    userName,
                    grades,
                    average,
                    totalWeight,
                    error: 'Ingresa el nombre de la materia y una calificación válida entre 0 y 100.'
                });
            }

            const safeWeight = !Number.isNaN(weight) && weight > 0 ? weight : 1;
            grades.push({
                id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                subject,
                score,
                weight: safeWeight
            });

            res.redirect('/grades');
        } catch (error) {
            next(error);
        }
    },

    deleteGrade: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const gradeId = req.params.id;
            const grades = getUserGrades(userId);

            const filtered = grades.filter((g) => g.id !== gradeId);
            gradesByUser.set(userId, filtered);

            res.redirect('/grades');
        } catch (error) {
            next(error);
        }
    },

    // --- WEB APP 3: SIMULADOR DE CARGA DE ESTUDIO ---
    getSimulatorView: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const tasks = await taskModel.getByUserId(userId);
            const savedSim = simulationByUser.get(userId);

            const simulation = savedSim || runStudySimulation({
                taskCount: tasks.length > 0 ? tasks.length : 3,
                hoursPerTask: 1.5,
                daysAvailable: 5,
                difficulty: 'media'
            });

            res.render('apps/simulator', {
                userName,
                pendingTasksCount: tasks.length,
                simulation,
                error: null
            });
        } catch (error) {
            next(error);
        }
    },

    calculateSimulation: async (req, res, next) => {
        try {
            const userId = req.session.userId;
            const userName = req.session.userName;
            const tasks = await taskModel.getByUserId(userId);

            const simulation = runStudySimulation(req.body);
            simulationByUser.set(userId, simulation);

            res.render('apps/simulator', {
                userName,
                pendingTasksCount: tasks.length,
                simulation,
                error: null
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = appController;