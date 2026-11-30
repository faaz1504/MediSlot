const Appointment = require("../models/appointment");
const Department = require("../models/department");
const Doctor = require("../models/doctor");
const Schedule = require("../models/schedule");
const User = require("../models/user");



exports.bookAppointment = async (req,res) =>{

    try {
        
        const {doctor ,schedule, appointmentDate, startingTime, reason} = req.body;

        // get patient id--->
        const patient = req.userId;

        if(!patient || !doctor || !schedule || !appointmentDate || !startingTime || !reason){
            return res.status(400).json({
                success:false,
                message:"Please provide all required details"
            });
        }

        // check patient account--->
        const patientUser = await User.findById(patient);

        if(!patientUser || patientUser.role !== "patient" || patientUser.status !== true){
            return res.status(403).json({
                success:false,
                message:"Invalid or inactive patient account"
            });
        }


        // check doctor----->
        const doctorDetails = await Doctor.findById(doctor);
        
        if(!doctorDetails || doctorDetails.status !== true){
            return res.status(404).json({
                success:false,
                message:"Doctor not found or inactive"
            });
        }

        // check doctor's user account----->
        
        const userId = doctorDetails.user.toString();

        const doctorUser = await User.findById(userId)
            .select("_id name email role status");



        // if(!doctorUser || doctorUser.role !== "doctor" || doctorUser.status === false){
        //      return res.status(400).json({
        //         success:false,
        //         message:"Doctor account is inactive"
        //     });
        // }

        if (!doctorUser) {
            return res.status(404).json({
                success: false,
                message: "Doctor user account not found"
            });
        }

        if (doctorUser.role !== "doctor") {
            return res.status(400).json({
                success: false,
                message: "User role is not doctor"
            });
        }

        if (doctorUser.status === false) {
            return res.status(400).json({
                success: false,
                message: "Doctor user account is inactive"
            });
        }

        //check department----->
        const department = await Department.findById(doctorDetails.department);

        if(!department || department.status !== true){
            return res.status(404).json({
                success:false,
                message:"Doctor's department  is inactive"
            });
        }

        //checks doctor's schedule----->
        const doctorSchedule = await Schedule.findById(schedule);

        if(!doctorSchedule || doctorSchedule.isAvailable !== true){
             return res.status(404).json({
                success: false,
                message: "Schedule not found or unavailable"
            });
        }

        //checks if the schedule is selected doctor's---->
        if(doctorSchedule.doctor.toString() !== doctor){
            return res.status(400).json({
                success: false,
                message: "This schedule does not belong to the selected doctor"
            });
        }

        // validating  appointment date----> 
        const date = new Date(`${appointmentDate}T00:00:00.000Z`);

        if(
            ! /^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== appointmentDate
        ){
             return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

        //check if the appointment is in the future--->
         const nowParts = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date());

        const now = {};
        nowParts.forEach(part => {
            if (part.type !== "literal") {
                now[part.type] = part.value;
            }
        });

        const today = `${now.year}-${now.month}-${now.day}`;
        const currentTime = `${now.hour}:${now.minute}`;

        if (
            appointmentDate < today ||
            (appointmentDate === today && startingTime <= currentTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a future appointment time"
            });
        }

        //check selected day is correct--->
        const dayOfWeek = new Intl.DateTimeFormat("en-Us",{
            weekday: "long",
            timeZone: "UTC"
        }).format(date);

//         console.log("Appointment Date:", appointmentDate);
// console.log("Calculated Day:", dayOfWeek);
// console.log("Schedule Day:", doctorSchedule.dayOfWeek);

        if(doctorSchedule.dayOfWeek !== dayOfWeek){
             return res.status(400).json({
                success: false,
                message: "Doctor is not available on this day"
            });
        }

        // validates requested time---->
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startingTime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid starting time"
            });
        }

        const requestedMinutes =
            Number(startingTime.split(":")[0]) * 60 +
            Number(startingTime.split(":")[1]);

        let selectedEndTime = null;

         for (const session of doctorSchedule.sessions) {

            const sessionStart =
                Number(session.startingTime.split(":")[0]) * 60 +
                Number(session.startingTime.split(":")[1]);

            const sessionEnd =
                Number(session.endTime.split(":")[0]) * 60 +
                Number(session.endTime.split(":")[1]);

            const slotDuration = Number(session.slotDuration || 30);

            const selectedEnd = requestedMinutes + slotDuration;

            if (
                requestedMinutes >= sessionStart &&
                selectedEnd <= sessionEnd &&
                (requestedMinutes - sessionStart) % slotDuration === 0
            ) {
                const hours = Math.floor(selectedEnd / 60);
                const minutes = selectedEnd % 60;

                selectedEndTime =
                    `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;

                break;
            }

        }

        if (!selectedEndTime) {
            return res.status(400).json({
                success: false,
                message: "Selected time is outside available sessions"
            });
        }

        // checks for duplicate bookings---->
        const existingApppointment = await Appointment.findOne({
            doctor,
            appointmentDate:date,
            startingTime,
            status: {$ne: "cancelled"}
        });
        
        if(existingApppointment){
            return res.status(409).json({
                success: false,
                message: "This appointment slot is already booked"
            });
        }

        //create appointment---->
        const appointment = new Appointment({
            patient,
            doctor,
            schedule,
            appointmentDate:date,
            startingTime,
            endTime:selectedEndTime,
            reason
        })

        await appointment.save();

            await appointment.populate({
    path: "doctor",
    select: "user department specialization qualification consultationFee",
    populate: [
        {
            path: "user",
            select: "name email"
        },
        {
            path: "department",
            select: "name"
        }
    ]
});

await appointment.populate("schedule");

        res.status(200).json({
            success:true,
            message:"Appointment booked successfully",
            appointment
        })


    } catch (error) {
       res.status(500).json({
            success:false,
            message:error.message
        });  
    }

}

exports.viewAllAppointmentsAdmin = async (req,res)=>{

    try {
        
        const appointment = await Appointment.find()
            .populate("patient", "name email phone")
            .populate({
                path:"doctor",
                select:"user department specialization qualification",

                populate:[
                    {
                        path:"user",
                        select:"name email"
                    },
                    {
                        path:"department",
                        select:"name"
                    }
                ]
            })

            .populate("schedule", "dayOfWeek sessions")
            .sort({appointmentDate: -1})

            res.status(200).json({
                success:true,
                count:appointment.length,
                appointment
            })

    } catch (error) {
         res.status(500).json({
            success:false,
            message:error.message
        });
    }

}

exports.viewPatientAppointment = async (req,res)=>{

    try {
        
        const patient = req.userId;

        if(!patient){
            return res.status(401).json({
                success: false,
                message: "Patient authentication required"
            });
        }

        const appointment = await Appointment.find(
            {
                patient:patient
            }
        )

        .populate({
            path:"doctor",
            select:"user department specialization qualification consultationFee",
            populate:[
                {
                    path:"user",
                    select:"name email"
                },

                {
                    path:"department",
                    select:"name"
                }
            ]
        })
        .populate("schedule", "dayOfWeek sessions")
        .sort({appointmentDate: -1});

        res.status(200).json({
            success:true,
            count:appointment.length,
            appointment
        })

    } catch (error) {
        res.status(500).json({
            success:false,
            message:error.message
        });
    }

}

exports.viewDoctorAppointments = async (req,res)=>{

    try {
        
        const userId = req.userId;

        if(!userId){
            return res.status(401).json({
                success: false,
                message: "authentication required"
            });
        }

        const doctor = await Doctor.findOne({
            user:userId
        })

        

        if(!doctor){
            return res.status(401).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        console.log("Logged-in User ID:", userId);
console.log("Logged-in Doctor ID:", doctor._id);
         

        const appointments = await Appointment.find({
                doctor:doctor._id
            })

            

        .populate("patient", "name email phone")
        .populate("schedule", "dayOfWeek sessions")
        .sort({
            appointmentDate: 1,
            startingTime: 1
        });
        console.log("Matched Appointments:", appointments);

        res.status(200).json({
            success:true,
            count:appointments.length,
            appointments    
        })

    } catch (error) {
         console.log("Controller Error:", error);

        res.status(500).json({
            success:false,
            message:error.message
        });
    }

}

exports.viewAppointmentById = async (req,res)=>{

    try {
        
        const {id} = req.params;

        if(!id){
            return res.status(401).json({
                success: false,
                message: "Appointment ID is missing"
            });
        }

        const appointment = await Appointment.findById(id)

        .populate("patient", "name email phone")

        .populate({
            path:"doctor",
            select:"user department specialization qualification consultationFee",
            populate:[
                {
                    path:"user",
                    select:"name email"
                },

                {
                    path:"department",
                    select:"name"
                }
            ]
        })
        .populate("schedule", "dayOfWeek sessions")

        if(!appointment){
            return res.status(401).json({
                success: false,
                message: "Appointment not found"
            });
        }
        

        res.status(200).json({
            success:true,
             message: "Appointment retrieved successfully",
            appointment
        })

    } catch (error) {
        res.status(500).json({
            success:false,
            message:error.message
        });
    }

}

exports.cancelAppointment = async (req,res) =>{

    try {
        
        const {id} = req.params;
        const userId = req.userId;
        const userRole = req.userRole;

        if(!id){
            return res.status(401).json({
                success: false,
                message: "Appointment ID is missing"
            });
        }

        const appointment = await Appointment.findById(id);

        if(!appointment){
            return res.status(401).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if(
            userRole === "patient" && appointment.patient.toString() !== userId.toString()
        ){
            return res.status(403).json({
                success: false,
                message: "You cannot cancel another patient's appointment"
            });
        }

        //check status of the appointment
        if(
            appointment.status === "cancelled" || 
            appointment.status === "completed" 
        ){
             return res.status(400).json({
                success: false,
                message: "this appointment cannot be cancelled"
            });
        }

        appointment.status = "cancelled";

        await appointment.save();

        res.status(200).json({
            success:true,
             message: "Appointment cancelled successfully",
            appointment
        })


    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message
        });

    }

}

exports.rescheduleAppointment = async (req,res)=>{

    try {
        
        const {id} = req.params;
        const userId = req.userId;
        const userRole = req.userRole;

        const {schedule ,appointmentDate, startingTime} = req.body;

        if(!id || !schedule || !appointmentDate || !startingTime){
            return res.status(400).json({
                success: false,
                message: "Please provide all required details"
            });
        }

        const appointment = await Appointment.findById(id);

        if(!appointment){
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if(
            userRole === "patient" && appointment.patient.toString() !== userId.toString()
        ){
            return res.status(403).json({
                success: false,
                message: "You cannot reschedule another patient's appointment"
            });
        }

        if(
            appointment.status === "cancelled" || 
            appointment.status === "completed" 
        ){
             return res.status(400).json({
                success: false,
                message: "this appointment is completed or cancelled"
            });
        }

        const doctorSchedule = await Schedule.findOne({
            _id:schedule,
            doctor:appointment.doctor,
            isAvailable:true
        });

        

        if(!doctorSchedule){
            return res.status(404).json({
                success: false,
                message: "Schedule not found or unavailable"
            });
        }

        const date = new Date(`${appointmentDate}T00:00:00.000Z`);

        if(
            ! /^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== appointmentDate
        ){
             return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

        const dayOfWeek = new Intl.DateTimeFormat("en-Us",{
            weekday: "long",
            timeZone: "UTC"
        }).format(date);

        if(doctorSchedule.dayOfWeek !== dayOfWeek){
             return res.status(400).json({
                success: false,
                message: "Doctor is not available on this day"
            });
        }

        if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(startingTime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid starting time"
            });
        }

        const nowParts = new Intl.DateTimeFormat("en-GB", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23"
        }).formatToParts(new Date());

        const now = {};

        nowParts.forEach(part => {
            if (part.type !== "literal") {
                now[part.type] = part.value;
            }
        });

        const today = `${now.year}-${now.month}-${now.day}`;
        const currentTime = `${now.hour}:${now.minute}`;

        if (
            appointmentDate < today ||
            (appointmentDate === today && startingTime <= currentTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a future appointment time"
            });
        }

        
        let endTime = null;

        // check available session
        for(const session of doctorSchedule.sessions){

            const [startHour , startMinute] = session.startingTime.split(":").map(Number);

            const [endHour , endMinute] = session.endTime.split(":").map(Number);

            const [selectedHour , selectedMinute] = startingTime.split(":").map(Number);

            const sessionStart = startHour * 60 + startMinute;

            const sessionEnd = endHour * 60 + endMinute;

            const selectedStart = selectedHour * 60 + selectedMinute;

            const slotDuration = Number(session.slotDuration || 30);

            const selectedEnd = selectedStart + slotDuration

            if(
                 selectedStart >= sessionStart &&
                selectedEnd <= sessionEnd &&
                (selectedStart - sessionStart) % slotDuration === 0
            ){
                endTime = `${String(Math.floor(selectedEnd / 60))
                          .padStart(2, "0")}:${String(selectedEnd % 60).padStart(2, "0")}`
                
                break;
            }

        }

        if(!endTime){
            return res.status(400).json({
                success: false,
                message: "Selected time is outside available sessions"
            });
        }

        
        const existingAppointment = await Appointment.findOne({
            _id: { $ne: appointment._id },
            doctor: appointment.doctor,
            appointmentDate: date,
            startingTime: { $lt: endTime },
            endTime: { $gt: startingTime },
            status: { $ne: "cancelled" }
        });

        if(existingAppointment){
            
            return res.status(409).json({
                success: false,
                message: "This appointment slot is already booked"
            });
        }

       

        //update appointment
        appointment.schedule = schedule;
        appointment.appointmentDate = date;
        appointment.startingTime = startingTime;
        appointment.endTime = endTime;

        appointment.status = "pending";
        
        await appointment.save()

        res.status(200).json({
            success:true,
             message: "Appointment rescheduled successfully",
            appointment
        })

    } catch (error) { 
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}

exports.updateAppointmentStatus = async(req,res) =>{

    try {
        
        const {id} = req.params;
        const {status} = req.body;

        if(!id || !status){
             return res.status(400).json({
                success: false,
                message: "Please provide appointment id & status"
            });

           
        }

         const allowedStatus = ["confirmed","completed"];

         if(!allowedStatus.includes(status)){
            return res.status(400).json({
                success: false,
                message: "invalid appointment status"
            });
         }

         const appointment = await Appointment.findById(id);

         if(!appointment){
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        if(appointment.status === "cancelled" || 
            appointment.status === "completed"){
                
                return res.status(400).json({
                success: false,
                message: "Appointment status cannot be changed"
            });

            }
            
            if(req.userRole === "doctor"){

                const doctor = await Doctor .findOne({
                    user:req.userId
                });

                if(!doctor ||
                    appointment.doctor.toString() !== doctor._id.toString()
                ){

                    return res.status(403).json({
                    success: false,
                    message: "you cannot update another doctor's appointment"
                    }); 

                }

            }

            if(status === "completed" && appointment.status !== "confirmed"){
                
                return res.status(400).json({
                success: false,
                message: "Only confirmed appointments can be completed"
                });
            }

            appointment.status = status;

            await appointment.save();

             res.status(200).json({
            success: true,
            message: "Appointment status updated successfully",
            appointment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}

exports.getAvailableSlots = async (req,res) =>{

    try {
        
        const {doctorId} = req.params;
        const {date:appointmentDate} = req.query;

        if(!doctorId || !appointmentDate ){
            return res.status(400).json({
                success: false,
                message: "Please provide dr ID and appointment date"
                });
        }

        const date = new Date(`${appointmentDate}T00:00:00.000Z`);

        if(
            ! /^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== appointmentDate
        ){
             return res.status(400).json({
                success: false,
                message: "Invalid appointment date"
            });
        }

         const doctorDetails = await Doctor.findById(doctorId);
        
            if (!doctorDetails || !doctorDetails.status) {
                return res.status(404).json({
                    success: false,
                    message: "Doctor not found or inactive"
                });
            }

            const doctorUser = await User.findById(doctorDetails.user)

            if(!doctorUser || doctorUser.role !== "doctor" || doctorUser.status === false){
             return res.status(400).json({
                success:false,
                message:"Doctor account is inactive"
            });
            }

             const department = await Department.findById(doctorDetails.department);

                if(!department || department.status !== true){
                    return res.status(404).json({
                        success:false,
                        message:"Doctor's department  is inactive"
                    });
                }

            const dayOfWeek = new Intl.DateTimeFormat("en-Us",{
                weekday: "long",
                timeZone: "UTC"
                }).format(date);

            const doctorSchedule = await Schedule.findOne({
                doctor:doctorId,
                dayOfWeek
            });

            if(!doctorSchedule){
                return res.status(200).json({
                    success: false,
                    message: "Doctor has no schedule on this day",
                    availableSlots:[]
                });
            }

            if (!doctorSchedule.isAvailable) {
                return res.status(200).json({
                    success: true,
                    message: "Doctor is unavailable on this day",
                    availableSlots: []
                });
            }

            const existingAppointments = await Appointment.find({
                
                doctor: doctorId,
                appointmentDate: date,
                status: { $ne: "cancelled" }
            }).select("startingTime endTime");

            const now = new Date();

            const indiaParts = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Kolkata",
                year: "numeric",
                month: "2-digit",
                day: "2-digit"
            }).formatToParts(now);

            const getPart = (parts, type) =>
                parts.find(part => part.type === type).value;

            const today = `${getPart(indiaParts, "year")}-${getPart(indiaParts, "month")}-${getPart(indiaParts, "day")}`;

            const timeParts = new Intl.DateTimeFormat("en-GB", {
                timeZone: "Asia/Kolkata",
                hour: "2-digit",
                minute: "2-digit",
                hourCycle: "h23"
            }).formatToParts(now);

            const currentMinutes =
                Number(getPart(timeParts, "hour")) * 60 +
                Number(getPart(timeParts, "minute"));

            if (appointmentDate < today) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot check availability for a past date"
                });
        }

        //generate available slots for patients

        const availableSlots = [];

        const formatTime = (minutes) => {
            return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
        };

        for (const session of doctorSchedule.sessions) {

            const [startHour, startMinute] =
                session.startingTime.split(":").map(Number);

            const [endHour, endMinute] =
                session.endTime.split(":").map(Number);

            const sessionStart = startHour * 60 + startMinute;
            const sessionEnd = endHour * 60 + endMinute;

            const slotDuration = Number(session.slotDuration || 30);

            for (
                let slotStart = sessionStart;
                slotStart + slotDuration <= sessionEnd;
                slotStart += slotDuration
            ) {

                const slotEnd = slotStart + slotDuration;

                const startingTime = formatTime(slotStart);
                const endTime = formatTime(slotEnd);

                // Check whether this slot overlaps an existing appointment

                const isBooked = existingAppointments.some(appointment => {

                    const [bookedStartHour, bookedStartMinute] =
                        appointment.startingTime.split(":").map(Number);

                    const [bookedEndHour, bookedEndMinute] =
                        appointment.endTime.split(":").map(Number);

                    const bookedStart =
                        bookedStartHour * 60 + bookedStartMinute;

                    const bookedEnd =
                        bookedEndHour * 60 + bookedEndMinute;

                    return slotStart < bookedEnd && slotEnd > bookedStart;
                });

                // Skip slots that have already booked today
                const isPastSlot =
                    appointmentDate === today && slotStart <= currentMinutes;

                if (!isBooked && !isPastSlot) {
                    availableSlots.push({
                        startingTime,
                        endTime
                    });
                }
            }
        }

         res.status(200).json({
            success: true,
            doctorDetails:{
                 _id: doctorDetails._id,
                name: doctorUser.name,
                department: doctorDetails.department.name,
                specialization: doctorDetails.specialization,
                qualification: doctorDetails.qualification,
                experienceYears: doctorDetails.experienceYears,
                consultationFee: doctorDetails.consultationFee,
                bio: doctorDetails.bio
            },
            appointmentDate,
            schedule: doctorSchedule._id,
            message: "Available slots fetched successfully",
            availableSlots
        });

    } catch (error) {
         res.status(500).json({
            success: false,
            message: error.message
        });
    
    }

}
