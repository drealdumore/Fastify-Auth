const authenticate = async (request, reply) => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
};

const authorize = (...roles) => {
  return async (request, reply) => {
    const User = require('../models/user');
    const user = await User.findById(request.user.userId);
    
    if (!user || !roles.includes(user.role)) {
      return reply.code(403).send({ error: 'Forbidden' });
    }
  };
};

module.exports = { authenticate, authorize };