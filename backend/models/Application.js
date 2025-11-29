const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    program: String,
    documents: [
        {
            filename: String,
            url: String,
            uploadedAt: Date
        }
    ],
    status: { type: String, enum: ['submitted', 'reviewing', 'accepted', 'rejected'], default: 'submitted' },
    submittedAt: { type: Date, default: Date.now },
    meta: Object
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
