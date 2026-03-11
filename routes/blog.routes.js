const express = require('express');
const routes = express.Router();
const upload = require('../middleware/ImageUpload');
const { addblog, viewblog, viewSingleblog, deleteblog, updateblog } = require('../controller/blog.controller');
const { verifyTokenUser } = require('../middleware/verifyToken');

routes.post('/', verifyTokenUser, upload.single('image'), addblog);
routes.get('/', verifyTokenUser, viewblog);
routes.get('/:id', verifyTokenUser, viewSingleblog);
routes.patch('/:id', verifyTokenUser, upload.single('image'), updateblog);
routes.delete('/:id', verifyTokenUser, deleteblog);

module.exports = routes;
