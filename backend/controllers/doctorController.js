const Department = require("../models/department");
const Doctor = require("../models/doctor");
const User = require("../models/user");

exports.createDoctor = async(req,res)=>{

    try {
        
        const {user ,department ,specialization, qualification, 
                experienceYears, consultationFee , bio} = req.body;

        if(!user ||
           !department ||
           !specialization ||
           !qualification ||
           !experienceYears == null || 
           !consultationFee == null ||
           !bio
        ){
            return res.status(400).json({
                success:false,
                message:"Please Provide All Required Details"
            })
        }

        const doctorUser = await User.findById(user);
        if(!doctorUser){
            return res.status(404).json({
                success:false,
                message:"User Not Found"
            })
        }

        if(doctorUser.role !== "doctor"){
            return res.status(400).json({
                success:false,
                message:"User Does Not Have Doctor Role"
            })
        }

        const doctorDepartment = await Department.findById(department); 
        
        if(!doctorDepartment){
            return res.status(404).json({
                success:false,
                message:"Department Not Found"
            });
        }

        if(!doctorDepartment.status === "false"){
             return res.status(400).json({
                success:false,
                message:"Department is Inactive"
            })
        }

        const existingDoctor = await Doctor.findOne({
            user:user
        })

        if(existingDoctor){
            return res.status(409).json({
                success:false,
                message:"doctor profile already exists"
            })
        }

        const doctor = new Doctor({
            user,
            department,
            specialization,
            qualification,
            experienceYears,
            consultationFee,
            bio
        });

        await doctor.save();

        res.status(200).json({
            success:true,
            message:"Doctor Created Successfully",
            doctor
        });


    } catch (error) {
        res.status(400).json({
            success:false,
            message:error.message
            
          });
    }

};

const escapeRegex = (value) =>{
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

exports.viewAllDoctors = async(req,res)=>{

    try {

        const {
            search,
            department,
            specialization,
            page=1,
            limit=10,
            sortBy,
            order="asc"
        } = req.query;

        //validating page
        const currentPage = Number(page)
        const doctorsPerPage = Number(limit)

        if(
            !Number.isInteger(currentPage) ||
            !Number.isInteger(doctorsPerPage) ||
            currentPage < 1 ||
            doctorsPerPage > 50 ||
            doctorsPerPage > 50
        ){
             return res.status(400).json({
                success:false,
                message:"Invalid pagination details"
            })
        }
        
        const doctors = await Doctor.find({status:true}).populate("user", "name status role")
                                                        .populate("department", "name status");
                                                    
            if(!doctors){
            return res.status(404).json({
                success:false,
                message:"doctor not found"
            });
        }
        
            let activeDoctors = doctors.filter((doctor) =>{
            return doctor.user && 
                   doctor.user.status === true &&
                   doctor.user.role === "doctor" &&
                   doctor.department &&
                   doctor.department.status === true

        });

        // search for doctors(department,specialization)
        if(search && search.trim()){

            const searchRegex = new RegExp(
                escapeRegex(search.trim()), 
                "i"
            );

            activeDoctors = activeDoctors.filter((doctor)=>{
                return searchRegex.test(doctor.user.name || "") ||
                        searchRegex.test(doctor.specialization || "") ||
                        searchRegex.test(doctor.department.name || "") 
            });

        }

        //filter (department)
        if(department){

            activeDoctors = activeDoctors.filter((doctor)=>{
                return doctor.department._id.toString() === department;
            
            });

        }

        //filter (specialization)
        if(specialization && specialization.trim()){

            const specializationRegex = new RegExp(
                escapeRegex(specialization.trim()), 
                "i"
            );

            activeDoctors = activeDoctors.filter((doctor)=>{
                
                return specializationRegex.test(doctor.specialization || "")

            });

        }

        if (sortBy === "name") {

            if (!["asc", "desc"].includes(order)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid sorting order"
                });
            }

            activeDoctors.sort((a, b) => {

                const nameA = (a.user?.name || "").toLowerCase();
                const nameB = (b.user?.name || "").toLowerCase();

                if (order.toLowerCase() === "asc") {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }

            });
        }

        //page
        const totalDoctors = activeDoctors.length;

        const totalPages = Math.ceil(
            totalDoctors / doctorsPerPage
        );

        const skip = (currentPage - 1) * doctorsPerPage;

        const  paginatedDoctor = activeDoctors.slice(
            skip,
            skip + doctorsPerPage
        );



        
        res.status(200).json({
            success:true,
            totalDoctors,
            currentPage,
            totalPages,
            limit:doctorsPerPage,
            order,
            count:paginatedDoctor.length,
            doctors:paginatedDoctor
        });

        } catch (error) {
         res.status(400).json({
            success:false,
            message:error.message
        });
    }

};

exports.viewDoctorById = async (req,res) =>{

    try {
        
        const {id} = req.params;

        if(!id){
            return res.status(400).json({
                success:false,
                message:"missing doctor ID"
            });
        }

        const doctor = await Doctor.findById(id).populate("user", "name role status")
                                                .populate("department", "name status")
        
        if(!doctor){
            return res.status(404).json({
                success:false,
                message:"doctor not found"
            });
        }

        if(doctor.status === false ||
            !doctor.user ||
            doctor.user.status === false ||
            doctor.user.role !== "doctor" ||
            !doctor.department ||
            doctor.department.status === "false"
        ){
            return res.status(404).json({
                success:false,
                message:"doctor not found or inactive"
            });
        }

        res.status(200).json({
            success:true,
            message:"doctor retrieved successfully",
            doctor
        });

    } catch (error) {
        res.status(400).json({
            success:false,
            message:error.message
        });
    }

};

exports.viewDoctorsAdmin = async (req,res) =>{

    try {
        
        const doctors = await Doctor.find()
                .populate("user", "name email status role")
                .populate("department", "name status");

        if(!doctors){
            return res.status(404).json({
                success:false,
                message:"doctor not found"
            });
        }
        
        res.status(200).json({
            success:true,
            count:doctors.length,
            doctors
        })

    } catch (error) {
        res.status(400).json({
            success:false,
            message:error.message
        });
    }

};

exports.updateDoctor = async (req,res) =>{
    
    try {
        
        const {id} = req.params;

        if(!id){
            return res.status(400).json({
                success:false,
                message:"missing doctor ID"
            });
        }

        const {department,specialization,qualification,experienceYears,consultationFee,bio} = req.body;

        if(!department ||
            !specialization ||
            !qualification ||
            !experienceYears ||
            !experienceYears ||
            !consultationFee ||
            !bio
        ){
            return res.status(400).json({
                success: false,
                message: "Please fill all required details"
            });
        }

        const doctorDepartment = await Department.findById(department);

        if(!doctorDepartment || doctorDepartment.status === false){

             return res.status(404).json({
                success:false,
                message:"department not found or inactive"
            });

        }

        const doctor = await Doctor.findByIdAndUpdate(
            id,
            {   
                department,
                specialization,
                qualification,
                experienceYears,
                consultationFee,
                bio
            },
            {
                new:true,
                runValidators:true
            }
        );

        if(!doctor){
             return res.status(404).json({
                success:false,
                message:"doctor not found"
            });
        }

        await doctor.populate("user", "name");
        await doctor.populate("department", "name");

        res.status(200).json({
            success:true,
            message:"doctor updated successfully",
            doctor
        });

    } catch (error) {
         res.status(400).json({
            success:false,
            message:error.message
        });
    }
    
};

exports.updateDoctorStatus = async(req,res) =>{

    try {
        
        const {id} = req.params;

        if(!id){
            return res.status(400).json({
                success:false,
                message:"missing doctor ID"
            });
        }

        const doctor = await Doctor.findById(id);

        if(!doctor){
             return res.status(404).json({
                success:false,
                message:"doctor not found"
            });
        }

        doctor.status = !doctor.status;

        await doctor.save();

        res.status(200).json({
            success:true,
            message:doctor.status
                    ? "doctor activated successfully"
                    : "doctor deactivated successfully",
            doctor

        });

    } catch (error) {
        res.status(400).json({
            success:false,
            message:error.message
        });
    }

};

exports.viewDoctorByDepartment = async (req,res) =>{

    try {
        
        const {id} = req.params;

        if(!id){
            return res.status(400).json({
                success:false,
                message:"missing doctor ID"
            });
        }

        const department = await Department.findById(id);

        if(!department){
            return res.status(400).json({
                success:false,
                message:"Department not found"
            });
        }

        if(department.status === false){
            return res.status(400).json({
                success:false,
                message:"Department is inactive"
            });
        }

        const doctors = await Doctor.find({
            department:id,
            status:true
        })
        
        .populate("user", "name email status role")
        .populate("department", "name")

        const activeDoctors = doctors.filter((doctor) =>{
            return doctor.user &&
                   doctor.user.status === true &&
                   doctor.user.role === "doctor";
        });

        res.status(200).json({
            success:true,
            count:activeDoctors.length,
            doctors:activeDoctors
        })


    } catch (error) {
        res.status(400).json({
            success:false,
            message:error.message
        });
    }

}