// testdb.js
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/myblog')
  .then(() => console.log('✅ Local MongoDB connected!'))
  .catch(err => console.error('❌ Failed:', err.message));