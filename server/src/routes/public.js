const express = require('express')
const Patient = require('../models/Patient')
const deviceMiddleware = require('../middleware/device')

const router = express.Router()

// GET /api/public/patients — only the patients of the caregiver who set up this device
router.get('/patients', deviceMiddleware, async (req, res) => {
  try {
    const patients = await Patient.find({ caregiverId: req.device.caregiverId })
      .select('name photo hasFace')
      .limit(20)
    res.json(patients)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
