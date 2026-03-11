const jwt = require('jsonwebtoken');
const User = require('../model/user.model');

const getTokenFromHeader = (req) => {
    const authorization = req.headers.authorization;
    if (!authorization) return null;
    const parts = authorization.split(' ');
    if (parts.length !== 2) return null;
    return parts[1];
};

const verifyAndLoadUser = async (req, res, role) => {
    const token = getTokenFromHeader(req);
    if (!token) {
        return { error: res.status(401).json({ message: 'Unauthorized' }) };
    }
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decode.userId);
        if (!user) {
            return { error: res.status(401).json({ message: 'Invalid Token' }) };
        }
        if (user.isDelete || user.role !== role) {
            return { error: res.status(403).json({ message: `Forbidden: ${role} only` }) };
        }
        return { user };
    } catch (err) {
        return { error: res.status(401).json({ message: 'Invalid Token' }) };
    }
};

exports.verifyTokenAdmin = async (req, res, next) => {
    const { user, error } = await verifyAndLoadUser(req, res, 'admin');
    if (error) return;
    req.admin = user;
    next();
};

exports.verifyTokenUser = async (req, res, next) => {
    const { user, error } = await verifyAndLoadUser(req, res, 'user');
    if (error) return;
    req.user = user;
    next();
};
