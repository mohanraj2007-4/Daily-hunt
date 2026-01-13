const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: false },
  usermail: { type: String, required: true },
  userpass : { type: String, required: true },
  place: { type: String, required: false },
  status: { type: String, enum :['active', 'inactive'], default: 'active' }
});

module.exports = mongoose.model('User', userSchema);