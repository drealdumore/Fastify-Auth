const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

async function routes(fastify, options) {
  fastify.post('/register', authController.register);
  fastify.post('/login', authController.login);
  fastify.post('/refresh', authController.refresh);
  fastify.get('/verify/:token', authController.verify);
  fastify.post('/forgot-password', authController.forgotPassword);
  fastify.post('/reset-password/:token', authController.resetPassword);
  fastify.post('/logout', { preHandler: [authenticate] }, authController.logout);
}

module.exports = routes;