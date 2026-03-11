const express = require('express');
const {
    addAdmin,
    loginAdmin,
    viewAdmins,
    updateAdmin,
    deleteAdmin,
    createUser,
    viewUsers,
    updateUser,
    deleteUser
} = require('../controller/admin.controller');
const upload = require('../middleware/ImageUpload');
const { verifyTokenAdmin } = require('../middleware/verifyToken');
const route = express.Router();

route.post('/login', loginAdmin);
route.post('/add-admin', upload.single('profileImage'), addAdmin);
route.get('/admins', verifyTokenAdmin, viewAdmins);
route.patch('/admins/:id', verifyTokenAdmin, upload.single('profileImage'), updateAdmin);
route.delete('/admins/:id', verifyTokenAdmin, deleteAdmin);

route.post('/users', verifyTokenAdmin, upload.single('profileImage'), createUser);
route.get('/users', verifyTokenAdmin, viewUsers);
route.patch('/users/:id', verifyTokenAdmin, upload.single('profileImage'), updateUser);
route.delete('/users/:id', verifyTokenAdmin, deleteUser);

module.exports = route;
