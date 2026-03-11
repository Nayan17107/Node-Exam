const User = require('../model/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const signToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
    }
    return jwt.sign(
        { userId: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
};

exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const user = await User.findOne({ email, role: 'user', isDelete: false });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = signToken(user);
        return res.json({ token, role: user.role, userId: user._id });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.viewAllUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user', isDelete: false }).select('-password');
        return res.json({ users });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
