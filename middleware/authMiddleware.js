const isAdmin = (req, res, next) => {
  const role = req.headers['x-user-role'];
  if (role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
};

const isUser = (req, res, next) => {
  const role = req.headers['x-user-role'];
  const userId = req.headers['x-user-id'];

  if (role === 'user' && userId) {
    req.userId = userId; // Store userId for use in controller
    next();
  } else {
    res.status(403).json({ message: 'Access denied. User role and ID required.' });
  }
};

module.exports = {
  isAdmin,
  isUser
};
