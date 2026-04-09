const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register user (Admin setup only usually)
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email, and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters' });
    }

    // Check if email already taken
    const checkEmail = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (checkEmail.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'This email is already registered' });
    }

    // Check if phone already taken (if provided)
    if (phone) {
      const checkPhone = await db.query('SELECT id FROM users WHERE phone = $1', [phone]);
      if (checkPhone.rows.length > 0) {
        return res.status(400).json({ success: false, error: 'This phone number is already registered' });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const result = await db.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
      [name, email, phone || null, hashedPassword, 'user']
    );

    const user = result.rows[0];

    res.status(201).json({
      success: true,
      data: {
         ...user,
         token: generateToken(user.id)
      }
    });
  } catch (err) {
    console.error('Error in registerUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    // Check for user
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const user = result.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Check if banned
    if (user.is_banned) {
      return res.status(403).json({ success: false, error: 'Your account has been suspended. Contact support for assistance.' });
    }

    // Fetch favorites
    const favResult = await db.query('SELECT property_id FROM favorites WHERE user_id = $1', [user.id]);
    const favourites = favResult.rows.map(r => String(r.property_id));

    res.status(200).json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        bio: user.bio || "",
        avatar_url: user.avatar_url || "",
        role: user.role,
        lang: user.lang || "en",
        dark_mode: user.dark_mode || false,
        favourites,
        token: generateToken(user.id)
      }
    });
  } catch (err) {
    console.error('Error in loginUser:', err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  try {
    const [result, favResult] = await Promise.all([
      db.query('SELECT id, name, email, phone, bio, avatar_url, role, lang, dark_mode FROM users WHERE id = $1', [req.user.id]),
      db.query('SELECT property_id FROM favorites WHERE user_id = $1', [req.user.id]),
    ]);
    const user = result.rows[0];
    user.favourites = favResult.rows.map(r => String(r.property_id));
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
};
