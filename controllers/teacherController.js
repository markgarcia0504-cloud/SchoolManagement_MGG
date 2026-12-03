const Teacher = require('../models/Teacher');
const mongoose = require('mongoose');

// CREATE - Add Teacher
exports.createTeacher = async (req, res) => {
    try {
        const newTeacher = new Teacher({
            name: req.body.name,
            email: req.body.email,
            department: req.body.department,
            subject: req.body.subject
        });

        const teacher = await newTeacher.save();
        console.log('Teacher successfully Added!');
        res.status(201).json({ message: 'Teacher successfully Added!', teacher });
    } catch (error) {
        console.log('Error:', error.message);
        res.status(400).json({ message: 'Error adding teacher!', error: error.message });
    }
};

// READ - GET All Teachers
exports.getAllTeachers = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
        const totalTeachers = await Teacher.countDocuments();
        const teachers = await Teacher.find()
            .sort({ _id: 1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            teachers,
            currentPage: page,
            totalPages: Math.ceil(totalTeachers / limit),
            totalTeachers
        });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving teachers!', error: error.message });
    }
};

// READ - GET One Teacher by ID
exports.getTeacherById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Teacher ID!' });
        }

        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) return res.status(404).json({ message: 'Teacher not found!' });
        res.status(200).json(teacher);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving teacher!', error: error.message });
    }
};

// UPDATE - Update Teacher
exports.updateTeacher = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Teacher ID!' });
        }

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            {
                name: req.body.name,
                email: req.body.email,
                department: req.body.department,
                subject: req.body.subject
            },
            { new: true, runValidators: true }
        );

        if (!updatedTeacher) return res.status(404).json({ message: 'Teacher not found!' });
        console.log('Teacher successfully Updated!');
        res.status(200).json({ message: 'Teacher successfully Updated!', teacher: updatedTeacher });
    } catch (error) {
        console.log('Error:', error.message);
        res.status(400).json({ message: 'Error updating teacher!', error: error.message });
    }
};

// DELETE - Delete Teacher
exports.deleteTeacher = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Invalid Teacher ID!' });
        }

        const deletedTeacher = await Teacher.findByIdAndDelete(req.params.id);
        if (!deletedTeacher) return res.status(404).json({ message: 'Teacher not found!' });
        console.log('Teacher successfully Deleted!');
        res.status(200).json({ message: 'Teacher successfully Deleted!' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting teacher!', error: error.message });
    }
};

// SEARCH - Search Teacher
exports.searchTeacher = async (req, res) => {
    try {
        const search = req.query.search;
        if (!search || search.trim() === '') {
            return res.status(400).json({ message: 'Please enter a search keyword!' });
        }

        const teachers = await Teacher.find({
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { department: { $regex: search, $options: 'i' } },
                { subject: { $regex: search, $options: 'i' } }
            ]
        });

        if (teachers.length === 0) return res.status(404).json({ message: 'No teacher found!' });
        res.status(200).json(teachers);
    } catch (error) {
        console.log('Error:', error.message);
        res.status(500).json({ message: 'Error searching teacher!', error: error.message });
    }
};

// FILTER - Find Teacher by ID
exports.filterTeacherById = async (req, res) => {
    try {
        const id = req.query.id;
        if (!id || !mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: 'Please enter a valid Teacher ID!' });
        }

        const teacher = await Teacher.findById(id);
        if (!teacher) return res.status(404).json({ message: 'No teacher found!' });
        res.status(200).json({ teachers: [teacher], currentPage: 1, totalPages: 1, totalTeachers: 1 });
    } catch (error) {
        res.status(500).json({ message: 'Error filtering teacher by ID!', error: error.message });
    }
};
