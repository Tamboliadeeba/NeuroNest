const mongoose = require('mongoose');

const gameSessionSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  gameType: {
    type: String,
    required: true,
    enum: ['photo-match', 'word-recall', 'story-sequence']
  },
  score: { type: Number, required: true, min: 0, max: 100 },
  difficulty: { type: String, required: true, enum: ['easy', 'medium', 'hard'] },
  duration: { type: Number, default: 0 }, // seconds
  correctAnswers: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GameSession', gameSessionSchema);
