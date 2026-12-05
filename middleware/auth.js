const jwt = require('jsonwebtoken');

// get token from Authorization header or from the cookie
function getToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.split(' ')[1];
  }

  const cookie = req.headers.cookie;
  if (cookie) {
    const parts = cookie.split(';');
    for (let i = 0; i < parts.length; i++) {
      const item = parts[i].trim();
      if (item.startsWith('token=')) {
        return item.substring(6);
      }
    }
  }
  return null;
}

// protects the routes - only logged in users can pass
function verifyToken(req, res, next) {
  const token = getToken(req);

  if (!token) {
    return res.status(403).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // contains id, username and role
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// role based access control - only admin can pass
function isAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin only' });
  }
  next();
}

module.exports = { verifyToken, isAdmin };
