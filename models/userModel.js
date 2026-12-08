// Almacenamiento en memoria RAM para usuarios
let users = [];
let nextId = 1;

const userModel = {
    findByEmail: async (email) => {
        if (!email) return null;
        return users.find(
            user => user.email.toLowerCase() === String(email).toLowerCase()
        ) || null;
    },

    create: async (nombre, email, passwordHash) => {
        const newUser = {
            id: nextId++,
            nombre,
            email,
            password: passwordHash
        };
        users.push(newUser);
        return newUser;
    }
};

module.exports = userModel;