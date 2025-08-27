const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');

async function routes(fastify, options) {
  fastify.get('/', { preHandler: [authenticate, authorize('admin')] }, userController.getAllUsers);
  fastify.get('/profile', { preHandler: [authenticate] }, userController.getProfile);
  fastify.get('/:id', { preHandler: [authenticate, authorize('admin')] }, userController.getUserById);
  fastify.put('/:id', { preHandler: [authenticate] }, userController.updateUser);
  fastify.delete('/:id', { preHandler: [authenticate, authorize('admin')] }, userController.deleteUser);
}

module.exports = routes;