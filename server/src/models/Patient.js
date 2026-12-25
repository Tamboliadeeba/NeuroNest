const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  caregiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'Caregiver', required: true },
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  photo: { type: String, default: '' },
  lovedOnesPhotos: [{ url: String, label: String }],
  language: { type: String, default: 'en', enum: ['en', 'es', 'fr', 'ar'] },
  diagnosisStage: { type: String, default: 'mild', enum: ['mild', 'moderate', 'severe'] },
  password: { type: String, default: '' },
  notes: { type: String, default: '' },
  // Face ID: 128 numbers describing the face; never sent back to the browser
  faceDescriptor: { type: [Number], select: false, default: undefined },
  hasFace: { type: Boolean, default: false },
  currentDifficulty: { type: String, default: 'easy', enum: ['easy', 'medium', 'hard'] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Patient', patientSchema);
