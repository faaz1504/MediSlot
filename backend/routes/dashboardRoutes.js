const express = require("express");
const { verifyToken, AutherizeUser } = require("../middlewares/auth");
const { getDashboardStats } = require("../controllers/DashboardController");

const router = express.Router();

router.route("/dashboard-stat").get(verifyToken,AutherizeUser(["admin"]),getDashboardStats);

module.exports = router;