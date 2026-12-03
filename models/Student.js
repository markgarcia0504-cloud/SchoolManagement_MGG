const mongoose = require('mongoose');
//Define Schema
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    course: {
        type: String,
        required: true
    },
    yearLevel: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    }
});
//Create Model
const Student = mongoose.model('Student', studentSchema);
//Export Model
module.exports = Student;
