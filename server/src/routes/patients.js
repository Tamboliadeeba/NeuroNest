const express = require('express');
const multer = require('multer');
const Patient = require('../models/Patient');
const Image = require('../models/Image');
const authMiddleware = require('../middleware/auth');
const { isDescriptor } = require('../face');

const router = express.Router();

// Photo uploads are held in memory, then saved in the database.
// Only raster images: an uploaded .html or .svg file could run scripts.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, /^image\/(jpeg|png|gif|webp)$/.test(file.mimetype));
  }
});

const saveImage = async (file) => {
  const image = await Image.create({ data: file.buffer, contentType: file.mimetype });
  return `/uploads/${image._id}`;
};

// GET /api/patients/me — patient fetches their own profile (used in games)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Patients only' });
    }
    const patient = await Patient.findById(req.user.id).select('-password');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/patients — list all patients for caregiver
router.get('/', authMiddleware, async (req, res) => {
  try {
    const patients = await Patient.find({ caregiverId: req.user.id }).sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/patients/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOne({ _id: req.params.id, caregiverId: req.user.id });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/patients
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, age, language, diagnosisStage, notes, password } = req.body;
    if (!name || !age) return res.status(400).json({ message: 'Name and age are required' });
    const patient = await Patient.create({
      caregiverId: req.user.id,
      name,
      age,
      language: language || 'en',
      diagnosisStage: diagnosisStage || 'mild',
      notes: notes || '',
      password: password || '1234'
    });
    const Caregiver = require('../models/Caregiver');
    await Caregiver.findByIdAndUpdate(req.user.id, { $push: { patients: patient._id } });
    res.status(201).json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/patients/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, age, language, diagnosisStage, notes, password, currentDifficulty } = req.body;
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { name, age, language, diagnosisStage, notes, password, currentDifficulty },
      { new: true, runValidators: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/patients/:id/face — register Face ID
router.put('/:id/face', authMiddleware, async (req, res) => {
  try {
    const { descriptor } = req.body;
    if (!isDescriptor(descriptor)) return res.status(400).json({ message: 'Invalid face data' });
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { faceDescriptor: descriptor, hasFace: true },
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/patients/:id/face — remove Face ID
router.delete('/:id/face', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { $unset: { faceDescriptor: 1 }, hasFace: false },
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/patients/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOneAndDelete({ _id: req.params.id, caregiverId: req.user.id });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    const Caregiver = require('../models/Caregiver');
    await Caregiver.findByIdAndUpdate(req.user.id, { $pull: { patients: patient._id } });
    await require('../models/Reminder').deleteMany({ patientId: patient._id });
    await require('../models/GameSession').deleteMany({ patientId: patient._id });
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/patients/:id/photo — upload main patient photo
router.post('/:id/photo', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a JPG, PNG, GIF or WEBP image' });
    const photoUrl = await saveImage(req.file);
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { photo: photoUrl },
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ photo: photoUrl, patient });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/patients/:id/loved-ones — add a new loved one photo
router.post('/:id/loved-ones', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Please upload a JPG, PNG, GIF or WEBP image' });
    const { label } = req.body;
    const photoUrl = await saveImage(req.file);
    const patient = await Patient.findOneAndUpdate(
      { _id: req.params.id, caregiverId: req.user.id },
      { $push: { lovedOnesPhotos: { url: photoUrl, label: label || 'Loved One' } } },
      { new: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ url: photoUrl, patient });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/patients/:id/loved-ones/:photoId — update photo/label on an existing entry
router.put('/:id/loved-ones/:photoId', authMiddleware, upload.single('photo'), async (req, res) => {
  try {
    const { label } = req.body;
    const patient = await Patient.findOne({ _id: req.params.id, caregiverId: req.user.id });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });

    const entry = patient.lovedOnesPhotos.id(req.params.photoId);
    if (!entry) return res.status(404).json({ message: 'Photo entry not found' });

    if (req.file) entry.url = await saveImage(req.file);
    if (label) entry.label = label;
    await patient.save();
    res.json({ patient });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/patients/:id/loved-ones/:photoId — remove a loved one photo entry
router.delete('/:id/loved-ones/:photoId', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findOne({ _id: req.params.id, caregiverId: req.user.id });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    patient.lovedOnesPhotos = patient.lovedOnesPhotos.filter(
      lp => lp._id.toString() !== req.params.photoId
    );
    await patient.save();
    res.json({ patient });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
