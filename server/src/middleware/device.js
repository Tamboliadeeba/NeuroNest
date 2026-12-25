const jwt = require('jsonwebtoken');

// A "device token" proves a caregiver set up this browser for patient sign-in
module.exports = (req, res, next) => {
  try {
    const decoded = jwt.verify(req.headers['x-device-token'], process.env.JWT_SECRET);
    if (decoded.role !== 'device') throw new Error('wrong token');
    req.device = decoded;
    next();
  } catch {
    res.status(403).json({ message: 'A caregiver needs to set up this device' });
  }
};
