// Simulación de base de datos en memoria para Usuarios
let users = [];

const User = {
  create: async (username, password) => {
    const newUser = { id: users.length + 1, username, password };
    users.push(newUser);
    return newUser;
  },

  findByUsername: async (username) => {
    return users.find(user => user.username === username) || null;
  }
};

exports.User = User; // O module.exports = User; según lo tengas configurado