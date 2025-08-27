const fastify = require('fastify')({ logger: true });
const mongoose = require('mongoose');
require('dotenv').config({path: './src/.env'});

const usersRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');

fastify.register(require('@fastify/jwt'), {
  secret: process.env.JWT_SECRET || 'fallback-secret-key-for-development',
});

fastify.register(require('@fastify/rate-limit'), {
  max: 100,
  timeWindow: '1 minute',
});

mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fastify-auth')
  .then(() => console.log('\x1b[6;30;42mDB connection successful!!\x1b[0m'))
  .catch((err) =>
    console.error('\x1b[1;37;41mDB connection failed!\x1b[0m', { err })
  );

fastify.register(authRoutes, { prefix: '/api/v1/auth' });
fastify.register(usersRoutes, { prefix: '/api/v1/users' });

const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 5000, host: '0.0.0.0' });
    console.log(`\x1b[1;37;42mServer running on port ${process.env.PORT || 5000}\x1b[0m`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();