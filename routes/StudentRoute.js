const express = require('express');
const router = express.Router();

const {
    createStudent,
    getAllStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    searchStudent,
    filterStudentById
} = require('../controllers/studentController');

// CREATE - Add Student
router.post('/addStudent', createStudent);

// READ - Display All Students
router.get('/getStudents', getAllStudents);

// FILTER - Find Student by ID
router.get('/filterStudentById', filterStudentById);

// SEARCH - Search Student
router.get('/searchStudent', searchStudent);

// READ - Display One Student
router.get('/getStudent/:id', getStudentById);

// UPDATE - Update Student
router.put('/updateStudent/:id', updateStudent);

// DELETE - Delete Student
router.delete('/deleteStudent/:id', deleteStudent);

module.exports = router;
