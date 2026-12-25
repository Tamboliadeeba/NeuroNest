const express = require('express');
const Reminder = require('../models/Reminder');
const authMiddleware = require('../middleware/auth');
const canAccessPatient = require('../middleware/patientAccess');

const router = express.Router();

// GET /api/reminders?patientId=...
router.get('/', authMiddleware, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') {
      // Patient can only see their own reminders
      query.patientId = req.user.id;
    } else {
      // Caregiver sees their patients' reminders
      query.caregiverId = req.user.id;
      if (req.query.patientId) query.patientId = req.query.patientId;
    }
    const reminders = await Reminder.find(query).populate('patientId', 'name').sort({ time: 1 });
    res.json(reminders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/reminders
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { patientId, type, label, time, days, notes } = req.body;
    if (!patientId || !type || !label || !time) {
      return res.status(400).json({ message: 'patientId, type, label, and time are required' });
    }
    if (req.user.role !== 'caregiver' || !(await canAccessPatient(req.user, patientId))) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const reminder = await Reminder.create({
      patientId,
      caregiverId: req.user.id,
      type,
      label,
      time,
      days: days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      notes: notes || ''
    });
    res.status(201).json(await reminder.populate('patientId', 'name'));
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/reminders/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { type, label, time, days, active, notes } = req.body;
    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { type, label, time, days, active, notes },
      { new: true, runValidators: true }
    ).populate('patientId', 'name');
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    res.json(reminder);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/reminders/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, caregiverId: req.user.id });
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    res.json({ message: 'Reminder deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
