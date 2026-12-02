const Appointment = require("../models/appointment");
const Department = require("../models/department");
const Doctor = require("../models/doctor");
const User = require("../models/user");

exports.getDashboardStats = async (req,res) =>{

    try {
        
        // get today's date
        const dateParts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).formatToParts(new Date());

        const year = dateParts.find(part => part.type === "year").value;
        const month = dateParts.find(part => part.type === "month").value;
        const day = dateParts.find(part => part.type === "day").value;
        
        const today = `${year}-${month}-${day}`;

        const startOfDay = new Date(`${today}T00:00:00.000+05:30`);
        const endOfDay = new Date(`${today}T23:59:59.999+05:30`);

        //fetch all dashboard counts
        const [
            totalPatients,
            totalDoctors,
            activeDoctors,
            totalDepartments,
            activeDepartments,
            totalAppointments,
            todaysAppointments,
            pendingAppointments,
            confirmedAppointments,
            completedAppointments,
            cancelledAppointments
        ] = await Promise.all([

            User.countDocuments({ role:"patient" }),

            Doctor.countDocuments(),

            Doctor.countDocuments({status:true}),

            Department.countDocuments(),

            Department.countDocuments({status:true}),

            Appointment.countDocuments(),

             Appointment.countDocuments({
                appointmentDate:{
                    $gte:startOfDay,
                    $lte:endOfDay
                }
             }),

             Appointment.countDocuments({status:"pending"}),

             Appointment.countDocuments({status:"confirmed"}),

             Appointment.countDocuments({status:"completed"}),

             Appointment.countDocuments({status:"cancelled"})

        ]);

        res.status(200).json({
            success:true,
            message:"Dashboard statistics fetched successfully",
            stats:{
                patient:{
                    total: totalPatients
                },

                doctors:{
                    total:totalDoctors,
                    active:activeDoctors
                },

                departments:{
                    total:totalDepartments,
                    active:activeDepartments
                },

                appointments:{
                    total:totalAppointments,
                    today:todaysAppointments
                },

                byStatus:{
                        pending: pendingAppointments,
                        confirmed: confirmedAppointments,
                        completed: completedAppointments,
                        cancelled: cancelledAppointments
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}