require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Caregiver = require('./models/Caregiver');
const Patient = require('./models/Patient');
const Reminder = require('./models/Reminder');
const GameSession = require('./models/GameSession');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/neuronest';

const generateSessions = (patientId, days = 14) => {
  const sessions = [];
  const gameTypes = ['photo-match', 'word-recall', 'story-sequence'];
  const difficulties = ['easy', 'medium', 'hard'];

  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // 1-2 sessions per day
    const numSessions = Math.floor(Math.random() * 2) + 1;
    for (let j = 0; j < numSessions; j++) {
      const gameType = gameTypes[Math.floor(Math.random() * gameTypes.length)];
      const difficulty = difficulties[Math.floor(Math.random() * 2)]; // mostly easy/medium
      const baseScore = 40 + i * 2; // improving trend over time
      const score = Math.min(100, Math.max(10, baseScore + Math.floor(Math.random() * 20) - 10));
      const totalQuestions = 5 + Math.floor(Math.random() * 5);
      sessions.push({
        patientId,
        gameType,
        score,
        difficulty,
        duration: 60 + Math.floor(Math.random() * 120),
        correctAnswers: Math.round((score / 100) * totalQuestions),
        totalQuestions,
        timestamp: date
      });
    }
  }
  return sessions;
};

// Fills the connected database with sample data (erases what is there first)
const seed = async () => {
    // Clear existing data
    await Promise.all([
      Caregiver.deleteMany({}),
      Patient.deleteMany({}),
      Reminder.deleteMany({}),
      GameSession.deleteMany({})
    ]);
    console.log('🧹 Cleared existing data');

    // Create demo caregiver
    const passwordHash = await bcrypt.hash('Demo1234', 12);
    const caregiver = await Caregiver.create({
      name: 'Sarah Johnson',
      email: 'demo@neuronest.com',
      passwordHash,
      phone: '+1-555-0100'
    });
    console.log('👤 Created caregiver:', caregiver.email);

    // Create Patient 1
    const patient1 = await Patient.create({
      caregiverId: caregiver._id,
      name: 'Margaret Thompson',
      age: 78,
      language: 'en',
      diagnosisStage: 'mild',
      notes: 'Responds well to photo-based activities. Enjoys music from the 1960s.',
      password: '1234',
      currentDifficulty: 'medium',
      lovedOnesPhotos: [
        { url: '', label: 'Daughter Emily' },
        { url: '', label: 'Son Robert' },
        { url: '', label: 'Husband George' }
      ]
    });

    // Create Patient 2
    const patient2 = await Patient.create({
      caregiverId: caregiver._id,
      name: 'Harold Martinez',
      age: 82,
      language: 'es',
      diagnosisStage: 'moderate',
      notes: 'Prefers Spanish language. Has difficulty with new memories but recalls past events well.',
      password: '5678',
      currentDifficulty: 'easy',
      lovedOnesPhotos: [
        { url: '', label: 'Wife Carmen' },
        { url: '', label: 'Daughter Sofia' }
      ]
    });
    console.log('🧑‍⚕️ Created patients:', patient1.name, ',', patient2.name);

    // Update caregiver with patient refs
    await Caregiver.findByIdAndUpdate(caregiver._id, {
      patients: [patient1._id, patient2._id]
    });

    // Create reminders for patient 1
    await Reminder.insertMany([
      {
        patientId: patient1._id,
        caregiverId: caregiver._id,
        type: 'medicine',
        label: 'Donepezil 10mg',
        time: '08:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        notes: 'Take with breakfast'
      },
      {
        patientId: patient1._id,
        caregiverId: caregiver._id,
        type: 'medicine',
        label: 'Vitamin D supplement',
        time: '12:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        notes: 'Take with lunch'
      },
      {
        patientId: patient1._id,
        caregiverId: caregiver._id,
        type: 'checkup',
        label: 'Monthly Neurologist Visit',
        time: '10:00',
        days: ['Mon'],
        notes: 'Dr. Williams at City Medical Center'
      }
    ]);

    // Create reminders for patient 2
    await Reminder.insertMany([
      {
        patientId: patient2._id,
        caregiverId: caregiver._id,
        type: 'medicine',
        label: 'Memantine 10mg',
        time: '09:00',
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        notes: 'Take after breakfast'
      },
      {
        patientId: patient2._id,
        caregiverId: caregiver._id,
        type: 'checkup',
        label: 'Bi-weekly Check-up',
        time: '14:00',
        days: ['Wed'],
        notes: 'Dr. Rodriguez'
      }
    ]);
    console.log('⏰ Created reminders');

    // Create game sessions
    const sessions1 = generateSessions(patient1._id, 14);
    const sessions2 = generateSessions(patient2._id, 14);
    await GameSession.insertMany([...sessions1, ...sessions2]);
    console.log(`🎮 Created ${sessions1.length + sessions2.length} game sessions`);

    console.log('\n🌱 Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Caregiver Login:');
    console.log('  Email:    demo@neuronest.com');
    console.log('  Password: Demo1234');
    console.log('\nPatient 1 Login:');
    console.log('  Name:     Margaret Thompson');
    console.log('  Password: 1234');
    console.log('\nPatient 2 Login:');
    console.log('  Name:     Harold Martinez');
    console.log('  Password: 5678');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
};

module.exports = seed;

// `npm run seed`
if (require.main === module) {
  mongoose.connect(MONGODB_URI)
    .then(seed)
    .then(() => process.exit(0))
    .catch(err => {
      console.error('❌ Seed failed:', err);
      process.exit(1);
    });
}
