const express = require('express')
const Patient = require('../models/Patient')

const router = express.Router()

// GET /api/public/patients — list all patients (for patient login selector)
// In production this would be protected by a caregiver code/QR
router.get('/patients', async (req, res) => {
  try {
    const patients = await Patient.find({}).select('name age photo language currentDifficulty').limit(20)
    res.json(patients)
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message })
  }
})

module.exports = router
