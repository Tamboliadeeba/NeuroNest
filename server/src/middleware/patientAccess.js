const mongoose = require('mongoose');
const Patient = require('../models/Patient');

// True only if the logged-in user is this patient, or the caregiver who owns them
module.exports = async function canAccessPatient(user, patientId) {
  if (!mongoose.isValidObjectId(patientId)) return false;
  if (user.role === 'patient') return user.id === String(patientId);
  return Boolean(await Patient.exists({ _id: patientId, caregiverId: user.id }));
};
