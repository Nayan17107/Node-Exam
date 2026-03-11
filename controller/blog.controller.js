const BlogModel = require("../model/blog.model");
const path = require('path');
const fs = require('fs');

const removeBlogImageIfExists = (image) => {
    if (!image) return;
    const imagepath = path.join(__dirname, "..", image);
    if (fs.existsSync(imagepath)) {
        fs.unlinkSync(imagepath);
    }
};

const pickBlogFields = (body) => ({
    title: body.title,
    name: body.name,
    category: body.category,
    status: body.status,
    content: body.content
});

exports.addblog = async (req, res) => {
    try {
        let imagepath = "";
        if (req.file) {
            imagepath = `/uploads/${req.file.filename}`;
        }

        const baseData = pickBlogFields(req.body);
        const blog = await BlogModel.create({
            ...baseData,
            image: imagepath,
            createdBy: req.user._id,
            isDelete: false
        });

        return res.status(201).json({ message: 'Blog created', blog });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.viewblog = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;

        const filter = {
            createdBy: req.user._id,
            isDelete: false
        };

        if (req.query.search) {
            filter.$or = [
                { title: { $regex: req.query.search, $options: 'i' } },
                { name: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        if (req.query.category && req.query.category !== '') {
            filter.category = req.query.category;
        }

        if (req.query.status === 'draft') {
            filter.status = 'Draft';
        } else if (req.query.status === 'published') {
            filter.status = 'Published';
        }

        const totalBlogs = await BlogModel.countDocuments(filter);
        const totalPages = Math.ceil(totalBlogs / limit);
        const blogs = await BlogModel.find(filter).limit(limit).skip(skip);

        return res.json({
            blogs,
            currentPage: page,
            totalPages,
            totalBlogs
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.viewSingleblog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await BlogModel.findOne({
            _id: id,
            createdBy: req.user._id,
            isDelete: false
        });

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        return res.json({ blog });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.deleteblog = async (req, res) => {
    try {
        const id = req.params.id;
        const blog = await BlogModel.findOne({
            _id: id,
            createdBy: req.user._id,
            isDelete: false
        });

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        blog.isDelete = true;
        await blog.save();
        return res.json({ message: 'Blog deleted' });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

exports.updateblog = async (req, res) => {
    try {
        const id = req.params.id;
        const blog = await BlogModel.findOne({
            _id: id,
            createdBy: req.user._id,
            isDelete: false
        });

        if (!blog) {
            return res.status(404).json({ message: 'Blog not found' });
        }

        let imagepath = blog.image;
        if (req.file) {
            removeBlogImageIfExists(blog.image);
            imagepath = `/uploads/${req.file.filename}`;
        }

        const baseData = pickBlogFields(req.body);
        const updated = await BlogModel.findByIdAndUpdate(
            id,
            { ...baseData, image: imagepath },
            { new: true }
        );

        return res.json({ message: 'Blog updated', blog: updated });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
