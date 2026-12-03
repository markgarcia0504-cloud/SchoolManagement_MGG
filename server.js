//MODULE 8
require("dotenv").config();
const express = require('express');
const connectDB = require('./config/database');
const StudentRoute = require('./routes/StudentRoute');
const TeacherRoute = require('./routes/TeacherRoute');
const errorHandler = require('./middleware/errorHandler');

const app = express();

//middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Serve HTML
app.use(express.static('public'));

//Student Routes
app.use('/api/students', StudentRoute);

//Teacher Routes
app.use('/api/teachers', TeacherRoute);

//Error Handler
app.use(errorHandler);

//Start Server
const startServer = async ()=>{
  try{
    await connectDB();
    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}, http://localhost:${PORT}`);
    });
  }catch(error){
    console.log("Unable to start Application:", error.message);
    process.exit(1);
  }
};

startServer();
