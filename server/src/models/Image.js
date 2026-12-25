const mongoose = require('mongoose');

// Photos live in the database, so they survive server restarts on free hosting
const imageSchema = new mongoose.Schema({
  data: { type: Buffer, required: true },
  contentType: { type: String, required: true }
});

module.exports = mongoose.model('Image', imageSchema);
