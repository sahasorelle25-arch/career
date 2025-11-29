const express = require('express');
const router = express.Router();
const { School } = require('../models/School');
const adminOnly = require('../middleware/admin');
const { auth } = require('../middleware/auth');
const Application = require('../models/Application');

// Admin: create school
router.post('/', auth, adminOnly, async (req, res) => {
    try {
        const data = req.body;
        const school = new School(data);
        await school.save();
        res.json({ success: true, school });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// Admin: update school
router.put('/:id', auth, adminOnly, async (req, res) => {
    try {
        const updated = await School.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updated) return res.status(404).json({ success: false, message: 'Not found' });
        res.json({ success: true, school: updated });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
});

// Admin: delete school
router.delete('/:id', auth, adminOnly, async (req, res) => {
    try {
        const removed = await School.findByIdAndDelete(req.params.id);
        if (!removed) return res.status(404).json({ success: false, message: 'Not found' });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;

// Admin: list applications for a school
router.get('/:id/applications', auth, adminOnly, async (req, res) => {
    try {
        const apps = await Application.find({ school: req.params.id }).sort({ submittedAt: -1 }).exec();
        res.json({ success: true, applications: apps });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Admin: list all applications
router.get('/applications/all', auth, adminOnly, async (req, res) => {
    try {
        const apps = await Application.find().sort({ submittedAt: -1 }).populate('school', 'name shortName');
        res.json({ success: true, applications: apps });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Admin: update application status
router.put('/applications/:appId', auth, adminOnly, async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['submitted', 'reviewing', 'accepted', 'rejected'];
        if (!allowed.includes(status)) return res.status(400).json({ success: false, message: 'Invalid status' });
        const app = await Application.findByIdAndUpdate(req.params.appId, { status }, { new: true });
        if (!app) return res.status(404).json({ success: false, message: 'Application not found' });
        res.json({ success: true, application: app });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});
