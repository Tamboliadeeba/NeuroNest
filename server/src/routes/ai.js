const express = require('express');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

let openai = null;
const initOpenAI = () => {
  if (!openai && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    const OpenAI = require('openai');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

// POST /api/ai/story — generate memory story
router.post('/story', authMiddleware, async (req, res) => {
  try {
    const { patientName, memories, lovedOnes, language } = req.body;
    const client = initOpenAI();

    if (!client) {
      // Mock response when no API key
      return res.json({
        story: `Once upon a time, ${patientName || 'our dear friend'} had a wonderful day filled with joy and cherished memories. ${lovedOnes && lovedOnes.length ? `Surrounded by ${lovedOnes.join(', ')}, the day was full of warmth and laughter.` : ''} Every moment was precious, and every smile was a treasure to be remembered forever. The garden was blooming, the birds were singing, and the heart was full of peace.`,
        mock: true
      });
    }

    const memoriesText = memories && memories.length ? memories.join(', ') : 'happy moments';
    const lovedOnesText = lovedOnes && lovedOnes.length ? lovedOnes.join(', ') : 'family members';
    const langMap = { en: 'English', es: 'Spanish', fr: 'French', ar: 'Arabic' };
    const lang = langMap[language] || 'English';

    const prompt = `Write a warm, gentle, short memory story (3-4 paragraphs) for an elderly patient named ${patientName}. 
Include references to their loved ones: ${lovedOnesText}.
Include these memories: ${memoriesText}.
The story should be comforting, positive, and help them recall happy moments.
Write in ${lang}. Use simple, clear language suitable for elderly readers.`;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You are a compassionate memory care specialist who writes gentle, uplifting stories to help dementia patients recall positive memories.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 600
    });

    res.json({ story: completion.choices[0].message.content, mock: false });
  } catch (err) {
    res.status(500).json({ message: 'Story generation failed', error: err.message });
  }
});

// POST /api/ai/face-check — mock face recognition
router.post('/face-check', authMiddleware, async (req, res) => {
  try {
    // Simulate processing delay and mock result
    await new Promise(r => setTimeout(r, 800));
    const confidence = Math.floor(Math.random() * 30) + 70; // 70-100%
    res.json({
      matched: confidence > 75,
      confidence,
      message: confidence > 75 ? 'Face recognized successfully' : 'Face not clearly recognized',
      mock: true
    });
  } catch (err) {
    res.status(500).json({ message: 'Face check failed', error: err.message });
  }
});

// POST /api/ai/video-preview — mock video generation
router.post('/video-preview', authMiddleware, async (req, res) => {
  try {
    await new Promise(r => setTimeout(r, 1200));
    res.json({
      videoUrl: null,
      status: 'ready',
      message: 'Memory video compiled from uploaded photos',
      slideshow: true,
      mock: true
    });
  } catch (err) {
    res.status(500).json({ message: 'Video generation failed', error: err.message });
  }
});

// POST /api/ai/difficulty — suggest next difficulty
router.post('/difficulty', authMiddleware, async (req, res) => {
  try {
    const { recentScores } = req.body;
    if (!recentScores || recentScores.length === 0) {
      return res.json({ difficulty: 'easy', reason: 'Starting level' });
    }
    const avg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
    let difficulty, reason;
    if (avg >= 80) {
      difficulty = 'hard';
      reason = `Excellent performance! Average score: ${Math.round(avg)}%`;
    } else if (avg >= 50) {
      difficulty = 'medium';
      reason = `Good progress! Average score: ${Math.round(avg)}%`;
    } else {
      difficulty = 'easy';
      reason = `Keep practicing! Average score: ${Math.round(avg)}%`;
    }
    res.json({ difficulty, reason, avg: Math.round(avg) });
  } catch (err) {
    res.status(500).json({ message: 'Difficulty check failed', error: err.message });
  }
});

module.exports = router;
