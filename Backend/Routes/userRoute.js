const express = require('express');
const router = express.Router();
const User = require('../Schemas/userSchema');

router.post('/login', async (req, res) => {
  try {
    const { usermail, userpass, place } = req.body;
    console.log("Login Request Body:", req.body);

    const user = await User.findOne({ usermail: usermail });

    if (user) {
      // User exists, this is a login attempt.
      // IMPORTANT: You should be comparing hashed passwords, not plaintext.
      if (user.userpass !== userpass) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      // Note: 'place' must be defined in your User Schema for this to be saved
      // Update user's status and place on successful login
      const updatedUser = await User.findByIdAndUpdate(
        user._id,
        { status: 'active', place: place },
        { new: true }
      );
      console.log("User updated after login:", updatedUser);

      res.status(200).json({ message: 'User logged in successfully', user: updatedUser });
    } else {
      // User does not exist, this is a registration attempt.
      // IMPORTANT: You should hash the password before saving.
      const newUser = new User({
        usermail,
        userpass, // Storing plaintext password is a major security risk.
        place,
        status: 'active'
      });
      await newUser.save();
      res.status(201).json({ message: 'User created and logged in successfully', user: newUser });
    }
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: err.message });
  }
});

router.put('/logout/:id', async (req, res) => {
  try {
    const userId = req.params.id;
    console.log(userId);
    const updatedUser = await User.findByIdAndUpdate(userId, { status: 'inactive' }, { new: true });

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: 'User logged out successfully', user: updatedUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;