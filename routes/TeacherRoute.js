const express = require('express');
const router = express.Router();

const {
    createTeacher,
    getAllTeachers,
    getTeacherById,
    updateTeacher,
    deleteTeacher,
    searchTeacher,
    filterTeacherById
} = require('../controllers/teacherController');

// CREATE - Add Teacher
router.post('/addTeacher', createTeacher);

// READ - Display All Teachers
router.get('/getTeachers', getAllTeachers);

// FILTER - Find Teacher by ID
router.get('/filterTeacherById', filterTeacherById);

// SEARCH - Search Teacher
router.get('/searchTeacher', searchTeacher);

// READ - Display One Teacher
router.get('/getTeacher/:id', getTeacherById);

// UPDATE - Update Teacher
router.put('/updateTeacher/:id', updateTeacher);

// DELETE - Delete Teacher
router.delete('/deleteTeacher/:id', deleteTeacher);

module.exports = router;
