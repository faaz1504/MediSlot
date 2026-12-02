const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.urlencoded({extended:true}));
app.use(cookieParser());
app.use(express.json());

const userRoutes = require("./routes/userRoutes");

const departmentRoutes = require("./routes/departmentRoutes");

const doctorRoutes = require("./routes/doctorRoutes");

const scheduleRoutes = require("./routes/scheduleRoutes");

const appointmentRoutes = require("./routes/appointmentRoutes");

const dashboardRoutes = require("./routes/dashboardRoutes");

app.use("/api/v1/user",userRoutes);

app.use("/api/v1/department",departmentRoutes);

app.use("/api/v1/doctor",doctorRoutes);

app.use("/api/v1/schedule",scheduleRoutes);

app.use("/api/v1/appointment",appointmentRoutes);

app.use("/api/v1/dashboard",dashboardRoutes);

module.exports = app;
