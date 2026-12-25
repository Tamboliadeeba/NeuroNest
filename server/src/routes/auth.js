const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Caregiver = require('../models/Caregiver');
const authMiddleware = require('../middleware/auth');
const deviceMiddleware = require('../middleware/device');
const rateLimit = require('../middleware/rateLimit');
const { isDescriptor, sameFace } = require('../face');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const existing = await Caregiver.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const caregiver = await Caregiver.create({ name, email, passwordHash, phone: phone || '' });
    const token = jwt.sign(
      { id: caregiver._id, email: caregiver.email, role: 'caregiver' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.status(201).json({
      token,
      user: { id: caregiver._id, name: caregiver.name, email: caregiver.email, role: 'caregiver' }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', rateLimit, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const caregiver = await Caregiver.findOne({ email });
    if (!caregiver) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const valid = await bcrypt.compare(password, caregiver.passwordHash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: caregiver._id, email: caregiver.email, role: 'caregiver' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    const deviceToken = jwt.sign(
      { caregiverId: caregiver._id, role: 'device' },
      process.env.JWT_SECRET,
      { expiresIn: '90d' }
    );
    res.json({
      token,
      deviceToken,
      user: { id: caregiver._id, name: caregiver.name, email: caregiver.email, role: 'caregiver' }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/auth/patient-login
router.post('/patient-login', rateLimit, deviceMiddleware, async (req, res) => {
  try {
    const { patientId, password, descriptor } = req.body;
    const Patient = require('../models/Patient');
    const query = Patient.findOne({ _id: patientId, caregiverId: req.device.caregiverId });
    const patient = await (descriptor ? query.select('+faceDescriptor') : query);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    if (descriptor) {
      if (!patient.hasFace) {
        return res.status(400).json({ message: 'Face ID is not set up. Ask your caregiver, or use your PIN.' });
      }
      if (!isDescriptor(descriptor) || !sameFace(descriptor, patient.faceDescriptor)) {
        return res.status(401).json({ message: 'Face not recognised. Try again or use your PIN.' });
      }
    } else if (patient.password && patient.password !== password) {
      return res.status(401).json({ message: 'Wrong PIN' });
    }
    const token = jwt.sign(
      { id: patient._id, name: patient.name, role: 'patient', caregiverId: patient.caregiverId },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({
      token,
      user: {
        id: patient._id,
        name: patient.name,
        language: patient.language,
        currentDifficulty: patient.currentDifficulty,
        photo: patient.photo,
        role: 'patient'
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'caregiver') {
      const caregiver = await Caregiver.findById(req.user.id).select('-passwordHash');
      return res.json(caregiver);
    }
    const Patient = require('../models/Patient');
    const patient = await Patient.findById(req.user.id).select('-password');
    return res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
