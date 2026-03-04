import express from 'express';
import Project from '../models/Project.js';
import User from '../models/User.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// @desc Upload File
// @route POST /api/projects/:id/upload
router.post('/:id/upload', upload.single('file'), async (req, res) => {
    try {
        const { type } = req.body; // 'code' or 'report'
        const project = await Project.findById(req.params.id);

        if (project) {
            // Restriction: Cannot upload if already submitted
            if (['PROJECT_SUBMITTED', 'DOCUMENTS_VERIFIED', 'PROJECT_COMPLETED'].includes(project.status)) {
                return res.status(400).json({ message: 'Cannot upload files after submission. Request changes from guide first.' });
            }

            const filePath = `uploads/${req.file.filename}`;

            if (!project.repository) project.repository = {};

            if (type === 'code') {
                project.repository.code = filePath;
            } else if (type === 'report') {
                project.repository.report = filePath;
            }
            project.repository.lastUpdated = new Date();

            const updatedProject = await project.save();
            res.json(updatedProject);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Middleware to protect routes (Simulated for now, would use middleware)
// For speed, let's just implement the logic directly or reuse a middleware function if we had one.
// We will assume the frontend sends a header 'x-auth-user' or we can add real JWT middleware.
// For this iteration, let's assume we implement a basic `protect` middleware later or check explicitly.

// @desc    Get all projects
// @route   GET /api/projects
router.get('/', async (req, res) => {
    try {
        const projects = await Project.find({});
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create or Update Project
// @route   POST /api/projects
router.post('/', async (req, res) => {
    const { studentId, studentName, guideId, guideName, title, domain, techStack, abstract, id } = req.body;

    // "One Project" Rule Check
    if (!id) {
        const existingProject = await Project.findOne({
            studentId,
            status: { $ne: 'TITLE_REJECTED' }
        });
        if (existingProject) {
            return res.status(400).json({ message: 'You already have an active project.' });
        }
    }

    // Generate Ticket ID if new
    let ticketId;
    if (!id) {
        const year = new Date().getFullYear();
        const count = await Project.countDocuments({ ticketId: { $regex: `^EDU-PRJ-${year}` } });
        const sequence = String(count + 1).padStart(3, '0');
        ticketId = `EDU-PRJ-${year}-${sequence}`;
    }

    if (id) {
        // Update existing (RESUBMIT?)
        const project = await Project.findById(id);
        if (project) {
            project.title = title || project.title;
            project.domain = domain || project.domain;
            project.techStack = techStack || project.techStack;
            project.abstract = abstract || project.abstract;
            if (guideId) {
                project.guideId = guideId;
                project.guideName = guideName;
            }

            // Logic for Resubmission status change
            if (['CHANGES_REQUESTED', 'TITLE_REJECTED'].includes(project.status)) {
                project.status = 'RESUBMITTED';
            }

            project.history.push({
                date: new Date(),
                action: 'RESUBMITTED',
                by: 'Student',
                comment: 'Project details updated.'
            });

            const updatedProject = await project.save();
            return res.json(updatedProject);
        } else {
            return res.status(404).json({ message: 'Project not found' });
        }
    } else {
        // Create New
        const project = new Project({
            ticketId,
            studentId,
            studentName,
            guideId,
            guideName,
            title,
            domain,
            techStack,
            abstract,
            status: 'TITLE_PENDING',
            history: [{
                date: new Date(),
                action: 'SUBMITTED',
                by: 'Student',
                comment: 'Project details submitted for approval.'
            }]
        });

        const createdProject = await project.save();
        res.status(201).json(createdProject);
    }
});

// @desc    Update Project Status
// @route   PUT /api/projects/:id/status
router.put('/:id/status', async (req, res) => {
    const { status, comment, actorName, actorRole, actorId } = req.body;

    try {
        const project = await Project.findById(req.params.id);

        if (project) {
            // 1. Admin Restriction
            if (actorRole === 'admin') {
                return res.status(403).json({ message: 'Admins have VIEW ONLY access.' });
            }

            // 2. Guide Restriction
            if (project.guideId.toString() !== actorId) {
                // Exception: Student can mark as PROJECT_SUBMITTED
                if (status === 'PROJECT_SUBMITTED' && actorRole === 'student' && project.studentId === actorId) {
                    // Allowed
                } else {
                    return res.status(403).json({ message: 'Unauthorized: You are not the assigned guide.' });
                }
            }

            project.status = status;
            project.history.push({
                date: new Date(),
                action: status,
                by: actorName,
                comment: comment || 'Status updated.'
            });

            const updatedProject = await project.save();
            res.json(updatedProject);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
