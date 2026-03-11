const express = require('express');
const routes = express.Router();
const { loginUser, viewAllUsers } = require('../controller/user.controller');
const { verifyTokenUser } = require('../middleware/verifyToken');

routes.post('/login', loginUser);
routes.get('/users', verifyTokenUser, viewAllUsers);

module.exports = routes;
