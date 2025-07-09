
import express from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Ensure Node.js globals are recognized by ESLint
/* eslint-env node */
dotenv.config();

const app = express();
app.use(express.json());
app.use(passport.initialize());

// Configure Google OAuth strategy
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,        // Set in .env
  clientSecret: process.env.GOOGLE_CLIENT_SECRET, // Set in .env
  callbackURL: process.env.GOOGLE_CALLBACK_URL    // Set in .env
}, (accessToken, refreshToken, profile, done) => {
  // Here you would look up or create the user in your DB
  // For demo, just pass profile
  return done(null, profile);
}));

// Google OAuth login route
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Google OAuth callback route
app.get('/auth/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failure' }),
  (req, res) => {
    // Assign role based on your logic (here, default to 'owner')
    const user = {
      id: req.user.id,
      displayName: req.user.displayName,
      email: req.user.emails?.[0]?.value,
      role: 'owner' // TODO: assign based on your DB or logic
    };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  }
);

// Authentication middleware
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  const token = authHeader.split(' ')[1];
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user; // Attach user to request
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Role-based authorization middleware
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role' });
    }
    next();
  };
}

app.get('/auth/failure', (req, res) => {
  res.status(401).json({ error: 'Authentication failed' });
});

// Health check
app.get('/health', (req, res) => res.send('OK'));

// JWT-protected route example
app.get('/protected', authenticateJWT, (req, res) => {
  res.json({ message: 'Protected data', user: req.user });
});

// Role-protected routes
app.get('/admin', authenticateJWT, authorizeRoles('owner'), (req, res) => {
  res.json({ message: 'Welcome, owner!', user: req.user });
});

// Example: allow both owner and subowner
app.get('/dashboard', authenticateJWT, authorizeRoles('owner', 'subowner'), (req, res) => {
  res.json({ message: 'Dashboard access', user: req.user });
});

// Use PORT from environment or default to 4001
const PORT = process.env.PORT || 4001;
app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));
