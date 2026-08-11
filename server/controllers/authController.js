const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_cinematic_knowledge_2026';
  return jwt.sign({ id: userId, role }, secret, { expiresIn: '7d' });
};

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Please provide username and password' });
    }

    if (User.db && User.db.readyState === 1) {
      const user = await User.findOne({ username });
      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ success: false, error: 'Invalid credentials' });
      }

      const token = generateToken(user._id, user.role);
      return res.json({
        success: true,
        token,
        user: { id: user._id, username: user.username, email: user.email, role: user.role }
      });
    }

    // Default admin fallback login when DB is not initialized
    const defaultUser = process.env.ADMIN_USERNAME || 'admin';
    const defaultPass = process.env.ADMIN_PASSWORD || 'cinematic_secure_password_2026';

    if (username === defaultUser && password === defaultPass) {
      const token = generateToken('fallback_admin_id', 'admin');
      return res.json({
        success: true,
        token,
        user: { id: 'fallback_admin_id', username: defaultUser, email: 'admin@cinematicknowledge.com', role: 'admin' }
      });
    }

    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};
