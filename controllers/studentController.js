const Student = require('../models/Student');
const mongoose = require('mongoose');

//CREATE - Add Student
exports.createStudent = async (req, res, next)=>{
    try {
        const newStudent = new Student({
            name: req.body.name,
            email: req.body.email,
            course: req.body.course,
            yearLevel: req.body.yearLevel
        });

        const student = await newStudent.save();

        console.log("Student successfully Added!");

        res.status(201).json({
            message: "Student successfully Added!",
            student
        });

    } catch (error) {
        console.log("Error:", error.message);

        res.status(400).json({
            message: "Error adding student!",
            error: error.message
        });
    }
};

// READ - GET All Students
exports.getAllStudents = async (req, res, next)=>{
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
        const totalStudents = await Student.countDocuments();
        const students = await Student.find()
            .sort({ _id: 1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            students,
            currentPage: page,
            totalPages: Math.ceil(totalStudents / limit),
            totalStudents
        });
    
        } catch (error) {
            res.status(500).json({
                message: "Error retrieving students!",
                error: error.message
            });
        }
};

// READ - GET OneStudent by ID
exports.getStudentById = async (req, res, next)=>{
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
           return res.status(400).json({
                message: "Invalid Student ID!"
            });
        }
    
        const student = await Student.findById(req.params.id);
    
        if (!student) {
            return res.status(404).json({
                message: "Student not found!"
            });
        }
    
        res.status(200).json(student);
    
        } catch (error) {
            res.status(500).json({
                message: "Error retrieving student!",
                error: error.message
            });
        }
};

// UPDATE - Update Student
exports.updateStudent = async (req, res, next)=>{
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Student ID!"
            });
        }
    
           const updatedStudent = await Student.findByIdAndUpdate(
               req.params.id,
            {
                name: req.body.name,
                email: req.body.email,
                course: req.body.course,
                yearLevel: req.body.yearLevel
            },
            {
                new: true,
                runValidators: true
            }
        );
    
        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found!"
            });
        }
    
        console.log("Student successfully Updated!");
    
        res.status(200).json({
            message: "Student successfully Updated!",
            student: updatedStudent
        });
    
    } catch (error) {
        console.log("Error:", error.message);
    
        res.status(400).json({
            message: "Error updating student!",
            error: error.message
        });
    }
};

// DELETE - Delete Student
exports.deleteStudent = async (req, res, next)=>{
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid Student ID!"
            });
        }

        const deletedStudent = await Student.findByIdAndDelete(
            req.params.id
        );

        if (!deletedStudent) {
            return res.status(404).json({
                message: "Student not found!"
            });
        }

        console.log("Student successfully Deleted!");

        res.status(200).json({
            message: "Student successfully Deleted!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting student!",
            error: error.message
        });
    }
};

//SEARCH Student
exports.searchStudent = async (req, res, next)=>{
    try {
        const search = req.query.search;

        if (!search || search.trim() === "") {
            return res.status(400).json({
                message: "Please enter a search keyword!"
            });
        }

        const students = await Student.find({
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { course: { $regex: search, $options: "i" } },
                {
                    yearLevel: !isNaN(search)
                        ? Number(search)
                        : null
                }
            ].filter(condition =>
                condition.yearLevel !== null ||
                condition.name ||
                condition.email ||
                condition.course
            )
        });

        if (students.length === 0) {
            return res.status(404).json({
                message: "No student found!"
            });
        }

        res.status(200).json(students);

    } catch (error) {
        console.log("Error:", error.message);

        res.status(500).json({
            message: "Error searching student!",
            error: error.message
        });
    }
}

// FILTER - Find Student by ID
exports.filterStudentById = async (req, res, next)=>{
    try {
        const id = req.query.id;

        if (!id || !mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Please enter a valid Student ID!"
            });
        }

        const student = await Student.findById(id);

        if (!student) {
            return res.status(404).json({
                message: "No student found!"
            });
        }

        res.status(200).json({
            students: [student],
            currentPage: 1,
            totalPages: 1,
            totalStudents: 1
        });
    } catch (error) {
        res.status(500).json({
            message: "Error filtering student by ID!",
            error: error.message
        });
    }
};
