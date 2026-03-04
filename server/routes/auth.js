import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Generate Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'secret123', {
        expiresIn: '30d',
    });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
    const { loginId, password } = req.body;
    console.log('--- LOGIN REQUEST ---');
    console.log('Login ID:', loginId);
    console.log('Password (Plaintext):', password); // DEBUG ONLY
    console.log('---------------------');

    // Check for email or name (support admin_001 etc)
    const user = await User.findOne({
        $or: [
            { email: loginId },
            { name: loginId },
            { _id: loginId.match(/^[0-9a-fA-F]{24}$/) ? loginId : null } // Try object ID if valid
        ]
    });

    if (user && (await user.matchPassword(password))) {
        if (!user.isActive) {
            return res.status(401).json({ message: 'Account is disabled' });
        }
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid email or password' });
    }
});

// @desc    Register a new user (Admin only, essentially)
// @route   POST /api/auth/register
// @access  Public (for initial seeding, usually protected)
router.post('/register', async (req, res) => {
    const { name, email, password, role } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
        role
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
});

export default router;
