const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema(
    {
        title: { type: String },
        name: { type: String }, // author name if provided
        category: { type: String },
        status: {
            type: String,
            enum: ['Draft', 'Published'],
            default: 'Draft'
        },
        image: { type: String },
        content: { type: String },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        isDelete: {
            type: Boolean,
            default: false
        }
    },
    {
        versionKey: false,
        timestamps: true
    }
);

module.exports = mongoose.model('Blog', blogSchema);
