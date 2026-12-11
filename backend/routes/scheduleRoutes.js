const express = require("express");
const { createSchedule, viewDoctorSchedule, updateSchedule, viewAllScheduleAdmin, updateScheduleStatus, viewMySchedule } = require("../controllers/scheduleController");
const { verifyToken, AutherizeUser } = require("../middlewares/auth");

const router = express.Router();

router.route("/create-schedule").post(verifyToken,AutherizeUser(["admin"]),createSchedule);

router.route("/doctor-schedules/:id").get(verifyToken,AutherizeUser(["admin","doctor"]),viewDoctorSchedule);

router.route("/public-doctor-schedules/:id").get(viewDoctorSchedule);

router.route("/my-schedules").get(verifyToken,AutherizeUser(["doctor"]),viewMySchedule)

router.route("/all-schedules-admin").get(verifyToken,AutherizeUser(["admin"]),viewAllScheduleAdmin);

router.route("/update-schedule/:id").patch(verifyToken,AutherizeUser(["admin"]),updateSchedule);

router.route("/update-schedule-status/:id").patch(verifyToken,AutherizeUser(["admin"]),updateScheduleStatus);

module.exports = router;