const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const userpath = require('./Routes/userRoute');
const postpath = require('./Routes/postRoute');



const app = express();

app.use(cors());
app.use(express.json());
app.use(userpath);
app.use(postpath);

if (require.main === module) {
  mongoose.connect('mongodb://localhost:27017/insta').then(() => {
    console.log('Connected to MongoDB');
    app.listen(5000, () => {
      console.log('Server is running on port 5000');
    });
  }).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
  });
}

module.exports = app;