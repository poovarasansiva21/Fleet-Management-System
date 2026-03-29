require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
(async () => {
  try {
    const mongoUrl = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fleet';
    await mongoose.connect(mongoUrl, { useNewUrlParser: true, useUnifiedTopology: true });
    const owner = await User.findOne({ username: 'owner' });
    console.log('owner id:', owner ? owner._id.toString() : 'not found');
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();