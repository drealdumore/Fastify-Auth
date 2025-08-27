const User = require('../models/user');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const generateTokens = (fastify, userId) => {
  const accessToken = fastify.jwt.sign({ userId }, { expiresIn: '15m' });
  const refreshToken = fastify.jwt.sign({ userId, type: 'refresh' }, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const register = async (request, reply) => {
  try {
    const { name, email, password } = request.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return reply.code(400).send({ error: 'User already exists' });
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const user = new User({ name, email, password, verificationToken });
    await user.save();

    const verifyUrl = `${process.env.CLIENT_URL}/verify/${verificationToken}`;
    await transporter.sendMail({
      to: email,
      subject: 'Verify your email',
      html: `<a href="${verifyUrl}">Click to verify</a>`
    });

    reply.code(201).send({ message: 'User created. Check email for verification.' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const login = async (request, reply) => {
  try {
    const { email, password } = request.body;
    
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return reply.code(401).send({ error: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return reply.code(401).send({ error: 'Please verify your email' });
    }

    const { accessToken, refreshToken } = generateTokens(request.server, user._id);
    
    user.refreshTokens.push(refreshToken);
    await user.save();

    reply.send({ accessToken, refreshToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const refresh = async (request, reply) => {
  try {
    const { refreshToken } = request.body;
    
    const decoded = request.server.jwt.verify(refreshToken);
    if (decoded.type !== 'refresh') {
      return reply.code(401).send({ error: 'Invalid token' });
    }

    const user = await User.findById(decoded.userId);
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      return reply.code(401).send({ error: 'Invalid token' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(request.server, user._id);
    
    user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    reply.send({ accessToken, refreshToken: newRefreshToken });
  } catch (error) {
    reply.code(401).send({ error: 'Invalid token' });
  }
};

const verify = async (request, reply) => {
  try {
    const { token } = request.params;
    
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      return reply.code(400).send({ error: 'Invalid token' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    reply.send({ message: 'Email verified successfully' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const forgotPassword = async (request, reply) => {
  try {
    const { email } = request.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return reply.send({ message: 'If email exists, reset link sent' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await transporter.sendMail({
      to: email,
      subject: 'Password Reset',
      html: `<a href="${resetUrl}">Reset Password</a>`
    });

    reply.send({ message: 'If email exists, reset link sent' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const resetPassword = async (request, reply) => {
  try {
    const { token } = request.params;
    const { password } = request.body;
    
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return reply.code(400).send({ error: 'Invalid or expired token' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.refreshTokens = [];
    await user.save();

    reply.send({ message: 'Password reset successfully' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

const logout = async (request, reply) => {
  try {
    const { refreshToken } = request.body;
    const user = await User.findById(request.user.userId);
    
    user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
    await user.save();

    reply.send({ message: 'Logged out successfully' });
  } catch (error) {
    reply.code(500).send({ error: error.message });
  }
};

module.exports = { register, login, refresh, verify, forgotPassword, resetPassword, logout };