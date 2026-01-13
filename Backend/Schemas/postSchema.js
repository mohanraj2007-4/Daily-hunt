const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    imageUrl: { type: String, required: true },
    caption: { type: String, required: false },
    createdAt: { type: Date, default: Date.now },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    likes: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    ],
    comments: [
        {
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
            text: { type: String, required: true },
            createdAt: { type: Date, default: Date.now }
        }
    ]
});

module.exports = mongoose.model('Post', postSchema);