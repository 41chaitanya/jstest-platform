const express = require('express');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (user) =>
  jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '24h',
  });

// ── Verify GIS credential and sign in / sign up ───────────────────────────────
router.post('/google', async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Missing credential' });
    }

    // Verify the ID token issued by Google
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();

    const { sub: googleId, name, email, picture: avatar } = payload;

    // Find or create user
    let user = await User.findOne({ googleId });
    if (!user) {
      const adminEmails = (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase());

      user = await User.create({
        googleId,
        name,
        email: email.toLowerCase(),
        avatar: avatar || '',
        role: adminEmails.includes(email.toLowerCase()) ? 'admin' : 'student',
      });
    }

    res.json({ token: generateToken(user) });
  } catch (err) {
    console.error('Google token verification failed:', err.message);
    res.status(401).json({ message: 'Invalid Google credential' });
  }
});

// ── Get current user ──────────────────────────────────────────────────────────
router.get('/me', requireAuth, (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    avatar: req.user.avatar,
    role: req.user.role,
  });
});

// ── Logout ────────────────────────────────────────────────────────────────────
router.post('/logout', requireAuth, (req, res) => {
  res.json({ message: 'Logged out' });
});

module.exports = router;
