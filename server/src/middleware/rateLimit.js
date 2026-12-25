// Blocks an address after 10 failed sign-ins in 15 minutes (stops PIN guessing)
const failures = new Map();
const WINDOW = 15 * 60 * 1000;

module.exports = (req, res, next) => {
  const now = Date.now();
  let entry = failures.get(req.ip);
  if (!entry || entry.until < now) entry = { count: 0, until: now + WINDOW };
  if (entry.count >= 10) {
    return res.status(429).json({ message: 'Too many tries. Please wait 15 minutes.' });
  }
  res.on('finish', () => {
    if (res.statusCode === 401) {
      entry.count += 1;
      failures.set(req.ip, entry);
    }
  });
  next();
};
