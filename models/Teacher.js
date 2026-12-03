const mongoose = require('mongoose');

//Define Schema
const teacherSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    department: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    }
});

//Create Model
const Teacher = mongoose.model('Teacher', teacherSchema);

//Export Model
module.exports = Teacher;
