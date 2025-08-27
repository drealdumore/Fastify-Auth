const User = require('../models/user');

const getAllUsers = async (request, reply) => {
  try {
    const users = await User.find().select('-password -refreshTokens');
    reply.send(users);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const getProfile = async (request, reply) => {
  try {
    const user = await User.findById(request.user.userId).select('-password -refreshTokens');
    reply.send(user);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const getUserById = async (request, reply) => {
  try {
    const user = await User.findById(request.params.id).select('-password -refreshTokens');
    if (!user) return reply.code(404).send({ error: 'User not found' });
    reply.send(user);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const updateUser = async (request, reply) => {
  try {
    const userId = request.params.id;
    const currentUser = await User.findById(request.user.userId);
    
    if (currentUser.role !== 'admin' && userId !== request.user.userId) {
      return reply.code(403).send({ error: 'Forbidden' });
    }

    const user = await User.findByIdAndUpdate(userId, request.body, { new: true }).select('-password -refreshTokens');
    if (!user) return reply.code(404).send({ error: 'User not found' });
    reply.send(user);
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const deleteUser = async (request, reply) => {
  try {
    const user = await User.findByIdAndDelete(request.params.id);
    if (!user) return reply.code(404).send({ error: 'User not found' });
    reply.send({ message: 'User deleted' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

module.exports = { getAllUsers, getProfile, getUserById, updateUser, deleteUser };