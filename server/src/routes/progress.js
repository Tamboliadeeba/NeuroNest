const express = require('express');
const GameSession = require('../models/GameSession');
const Patient = require('../models/Patient');
const authMiddleware = require('../middleware/auth');
const canAccessPatient = require('../middleware/patientAccess');

const router = express.Router();

// GET /api/progress/:patientId — aggregated scores for charts
router.get('/:patientId', authMiddleware, async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!(await canAccessPatient(req.user, patientId))) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    // Newest 50, then oldest-first for the charts
    const sessions = (await GameSession.find({ patientId })
      .sort({ timestamp: -1 })
      .limit(50)).reverse();
    const totalSessions = await GameSession.countDocuments({ patientId });

    // Group by date and game type
    const byDate = {};
    sessions.forEach(s => {
      const date = s.timestamp.toISOString().split('T')[0];
      if (!byDate[date]) byDate[date] = { date, scores: [], games: {} };
      byDate[date].scores.push(s.score);
      if (!byDate[date].games[s.gameType]) byDate[date].games[s.gameType] = [];
      byDate[date].games[s.gameType].push(s.score);
    });

    const timeline = Object.values(byDate).map(d => ({
      date: d.date,
      avgScore: Math.round(d.scores.reduce((a, b) => a + b, 0) / d.scores.length),
      photoMatch: d.games['photo-match'] ? Math.round(d.games['photo-match'].reduce((a,b)=>a+b,0)/d.games['photo-match'].length) : null,
      wordRecall: d.games['word-recall'] ? Math.round(d.games['word-recall'].reduce((a,b)=>a+b,0)/d.games['word-recall'].length) : null,
      storySequence: d.games['story-sequence'] ? Math.round(d.games['story-sequence'].reduce((a,b)=>a+b,0)/d.games['story-sequence'].length) : null,
    }));

    const allScores = sessions.map(s => s.score);
    const overallAvg = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
    const trend = allScores.length >= 2
      ? allScores[allScores.length - 1] - allScores[allScores.length - 2]
      : 0;

    res.json({ timeline, overallAvg, trend, totalSessions });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/progress — save a game session
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { patientId, gameType, score, difficulty, duration, correctAnswers, totalQuestions } = req.body;
    if (!(await canAccessPatient(req.user, patientId))) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const session = await GameSession.create({
      patientId,
      gameType,
      score,
      difficulty,
      duration: duration || 0,
      correctAnswers: correctAnswers || 0,
      totalQuestions: totalQuestions || 0
    });

    // Auto-adjust difficulty based on last 3 sessions
    const recent = await GameSession.find({ patientId }).sort({ timestamp: -1 }).limit(3);
    if (recent.length >= 3) {
      const avg = recent.reduce((a, s) => a + s.score, 0) / recent.length;
      let newDifficulty = difficulty;
      if (avg >= 80) newDifficulty = 'hard';
      else if (avg >= 50) newDifficulty = 'medium';
      else newDifficulty = 'easy';
      await Patient.findByIdAndUpdate(patientId, { currentDifficulty: newDifficulty });
    }

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /api/progress/:patientId/alerts — recent activity alerts
router.get('/:patientId/alerts', authMiddleware, async (req, res) => {
  try {
    if (!(await canAccessPatient(req.user, req.params.patientId))) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const sessions = await GameSession.find({ patientId: req.params.patientId })
      .sort({ timestamp: -1 })
      .limit(10);

    const alerts = sessions.map(s => ({
      id: s._id,
      type: 'game',
      message: `Completed ${s.gameType.replace('-', ' ')} with score ${s.score}%`,
      difficulty: s.difficulty,
      timestamp: s.timestamp
    }));

    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
