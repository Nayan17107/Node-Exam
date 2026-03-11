const User = require('../model/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');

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

const getTokenFromHeader = (req) => {
    const authorization = req.headers.authorization;
    if (!authorization) return null;
    const parts = authorization.split(' ');
    if (parts.length !== 2) return null;
    return parts[1];
};

const requireAdminIfExists = async (req) => {
    const adminCount = await User.countDocuments({ role: 'admin', isDelete: false });
    if (adminCount === 0) return null;

    const token = getTokenFromHeader(req);
    if (!token) {
        return { status: 401, message: 'Unauthorized' };
    }
    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const admin = await User.findById(decode.userId);
        if (!admin || admin.isDelete || admin.role !== 'admin') {
            return { status: 403, message: 'Forbidden: admin only' };
        }
        return null;
    } catch (err) {
        return { status: 401, message: 'Invalid Token' };
    }
};

const removeProfileImageIfExists = (profileImage) => {
    if (!profileImage) return;
    const imagepath = path.join(__dirname, '..', profileImage);
    if (fs.existsSync(imagepath)) {
        fs.unlinkSync(imagepath);
    }
};

const pickUserFields = (body) => ({
    firstname: body.firstname,
    lastname: body.lastname,
    email: body.email,
    mobileNo: body.mobileNo,
    gender: body.gender
});

exports.addAdmin = async (req, res) => {
    try {
        const authError = await requireAdminIfExists(req);
        if (authError) {
            return res.status(authError.status).json({ message: authError.message });
        }

        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const existing = await User.findOne({ email });
        if (existing && !existing.isDelete) {
            return res.status(409).json({ message: 'Admin already exists' });
        }

        let profileImage = '';
        if (req.file) {
            profileImage = `/uploads/${req.file.filename}`;
        }
        const hashPassword = await bcrypt.hash(password, 10);

        const baseData = pickUserFields(req.body);
        let admin;
        if (existing && existing.isDelete) {
            existing.set({
                ...baseData,
                password: hashPassword,
                profileImage,
                role: 'admin',
                isDelete: false
            });
            admin = await existing.save();
        } else {
            admin = await User.create({
                ...baseData,
                password: hashPassword,
                profileImage,
                role: 'admin',
                isDelete: false
            });
        }

        return res.status(201).json({
            message: 'Admin created',
            admin: {
                id: admin._id,
                firstname: admin.firstname,
                lastname: admin.lastname,
                email: admin.email,
                role: admin.role,
                profileImage: admin.profileImage
            }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const admin = await User.findOne({ email, role: 'admin', isDelete: false });
        if (!admin) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const match = await bcrypt.compare(password, admin.password);
        if (!match) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = signToken(admin);
        return res.json({ token, role: admin.role, userId: admin._id });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.viewAdmins = async (req, res) => {
    try {
        const admins = await User.find({ role: 'admin', isDelete: false }).select('-password');
        return res.json({ admins });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.updateAdmin = async (req, res) => {
    try {
        const id = req.params.id;
        const admin = await User.findOne({ _id: id, role: 'admin' });
        if (!admin || admin.isDelete) {
            return res.status(404).json({ message: 'Admin not found' });
        }

        let profileImage = admin.profileImage;
        if (req.file) {
            removeProfileImageIfExists(profileImage);
            profileImage = `/uploads/${req.file.filename}`;
        }

        const update = { ...pickUserFields(req.body), profileImage };
        if (update.password) {
            update.password = await bcrypt.hash(update.password, 10);
        }

        const updated = await User.findByIdAndUpdate(id, update, { new: true }).select('-password');
        return res.json({ message: 'Admin updated', admin: updated });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.deleteAdmin = async (req, res) => {
    try {
        const id = req.params.id;
        const admin = await User.findOne({ _id: id, role: 'admin' });
        if (!admin || admin.isDelete) {
            return res.status(404).json({ message: 'Admin not found' });
        }
        admin.isDelete = true;
        await admin.save();
        return res.json({ message: 'Admin deleted' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const existing = await User.findOne({ email });
        if (existing && !existing.isDelete) {
            return res.status(409).json({ message: 'User already exists' });
        }

        let profileImage = '';
        if (req.file) {
            profileImage = `/uploads/${req.file.filename}`;
        }
        const hashPassword = await bcrypt.hash(password, 10);

        const baseData = pickUserFields(req.body);
        let user;
        if (existing && existing.isDelete) {
            existing.set({
                ...baseData,
                password: hashPassword,
                profileImage,
                role: 'user',
                isDelete: false
            });
            user = await existing.save();
        } else {
            user = await User.create({
                ...baseData,
                password: hashPassword,
                profileImage,
                role: 'user',
                isDelete: false
            });
        }

        return res.status(201).json({
            message: 'User created',
            user: {
                id: user._id,
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage
            }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.viewUsers = async (req, res) => {
    try {
        const users = await User.find({ role: 'user', isDelete: false }).select('-password');
        return res.json({ users });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findOne({ _id: id, role: 'user' });
        if (!user || user.isDelete) {
            return res.status(404).json({ message: 'User not found' });
        }

        let profileImage = user.profileImage;
        if (req.file) {
            removeProfileImageIfExists(profileImage);
            profileImage = `/uploads/${req.file.filename}`;
        }

        const update = { ...pickUserFields(req.body), profileImage };
        if (update.password) {
            update.password = await bcrypt.hash(update.password, 10);
        }

        const updated = await User.findByIdAndUpdate(id, update, { new: true }).select('-password');
        return res.json({ message: 'User updated', user: updated });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await User.findOne({ _id: id, role: 'user' });
        if (!user || user.isDelete) {
            return res.status(404).json({ message: 'User not found' });
        }
        user.isDelete = true;
        await user.save();
        return res.json({ message: 'User deleted' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
