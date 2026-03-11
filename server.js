require('dotenv').config();
const express = require('express');
const path = require('path');
const dbconnection = require('./config/dbconnection');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const blogRoutes = require('./routes/blog.routes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/admin', adminRoutes);
app.use('/user', userRoutes);
app.use('/blog', blogRoutes);

app.use((req, res) => {
    res.status(404).json({ message: 'Not found' });
});

const port = process.env.PORT || 3000;
dbconnection();
app.listen(port, () => console.log(`Server running on ${port}`));
