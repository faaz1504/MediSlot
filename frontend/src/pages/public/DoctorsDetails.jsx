
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import { useSelector } from "react-redux";

function DoctorsDetails() {

    //doctor fetch..
    const {id} = useParams();

    const [doctor,setDoctor] = useState(null);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //doctor schedules fetch..
    const [schedules,setSchedules] = useState([]);
    const [scheduleLoading,setScheduleLoading] = useState(true);
    const [scheduleError,setScheduleError] = useState("");

    //appointment state..
    const {user,isAuthenticated} = useSelector((state) => state.auth);

    // const [selectedDate,setSelectedDate] = useState("");
    // const [availableSlots,setAvailableSlots] = useState([]);
    // const [slotsLoading,setSlotsLoading] = useState(false);
    // const [slotsError,setSlotsError] = useState("");
    // const [selectedSlot,setSelectedSlot] = useState(null);

    // fetch available slots..
    // useEffect(()=>{

    //     if(!selectedDate || !isAuthenticated || user?.role !== "patient") {
    //     setAvailableSlots([]);
    //     setSelectedSlot(null);
    //     return;
    // }

    // let isActive = true;

    // const fetchAvailableSlots = async() =>{
    //         try {
                
    //             setSlotsLoading(true)
    //             setSlotsError("")
    //             setAvailableSlots([])
    //             setSelectedSlot(null)

    //             const response = await  api.get(`/appointment/available-slots/${id}`,{

    //                 params:{
    //                         date:selectedDate
    //                 }

    //             }
    //         );

    //         if(isActive){
    //             setAvailableSlots(response.data.availableSlots || [])
    //         }

    //         } catch (error) {
    //             console.error(error);

    //             if(isActive){
                    
    //                 setSlotsError(error.response?.data?.message || "Failed to load available slots")
                
    //             }

    //         } finally{

    //             if(isActive){
    //                 setSlotsLoading(false)
    //             }

    //         }
    //     };

    //     fetchAvailableSlots();

    //     return ()=>{
    //         isActive = false;
    //     }
    // },[id,selectedDate,isAuthenticated,user?.role]);

    

    // fetch doctors..
    useEffect(() =>{

        const fetchDoctor = async()=>{

            try {
                
                const response = await api.get(`/doctor/view-doctor-profile/${id}`);

                setDoctor(response.data.doctor)

            } catch (error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "failed to load doctor details"
                )

            }finally{
                setLoading(false);
            }

        };

        fetchDoctor();

    },[id]);

    
    //schedule fetch..
        useEffect(() =>{

        const fetchDoctorSchedule = async()=>{

            try {
                
                const response = await api.get(`/schedule/public-doctor-schedules/${id}`);

                setSchedules(response.data.schedules)

            } catch (error) {
                console.error(error);

                setScheduleError(
                    error.response?.data?.message || "failed to load  schedules"
                )

            }finally{
                setScheduleLoading(false);
            }

        };

        fetchDoctorSchedule();

    },[id]);

    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading doctor details...
                </h2>
            </div>
        );
    }

    if(error){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
                <p className="bg-red-50 text-red-600 p-5 rounded-xl">
                    {error}
                </p>
            </div>
        );
    }

    if(!doctor){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <p className="text-lg text-gray-600">Doctor not found</p>
            </div>
        );
    }

        const currentDate = new Date();

        const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1)
                        .padStart(2,"0")}-${String(currentDate.getDate()).padStart(2,"0")}`;

    return(

        <div className="min-h-screen bg-slate-50 py-12 px-6">

            <div className="max-w-6xl mx-auto">

                {/* Page Heading */}

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Doctor Profile
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Doctor Profile
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Get to know your doctor and their professional background.
                    </p>

                </div>


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Doctor Information */}

                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                        {/* Profile Header */}

                        <div className="bg-blue-600 p-8">

                            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">

                                <div className="w-24 h-24 rounded-full bg-white text-blue-600 flex items-center justify-center text-4xl font-bold shadow-sm">

                                    {doctor.user?.name?.charAt(0)?.toUpperCase()}

                                </div>

                                <div className="text-center sm:text-left">

                                    <p className="text-blue-100 text-sm font-medium mb-2">
                                        {doctor.department?.name}
                                    </p>

                                    <h2 className="text-3xl font-bold text-white">
                                        {doctor.user?.name}
                                    </h2>

                                    <p className="text-blue-100 mt-2">
                                        {doctor.specialization}
                                    </p>

                                </div>

                            </div>

                        </div>


                        {/* Professional Details */}

                        <div className="p-6 sm:p-8">

                            <h3 className="text-xl font-bold text-slate-800 mb-6">
                                Professional Information
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 auto-rows-fr">

                                <div className="bg-slate-50 rounded-xl p-5 h-full">
                                    <p className="text-sm text-slate-500 mb-2">
                                        Specialization
                                    </p>

                                    <h4 className="font-semibold text-slate-800">
                                        {doctor.specialization}
                                    </h4>
                                </div>


                                <div className="bg-slate-50 rounded-xl p-5 h-full">
                                    <p className="text-sm text-slate-500 mb-2">
                                        Department
                                    </p>

                                    <h4 className="font-semibold text-slate-800">
                                        {doctor.department?.name}
                                    </h4>
                                </div>


                                <div className="bg-slate-50 rounded-xl p-5 h-full">
                                    <p className="text-sm text-slate-500 mb-2">
                                        Qualification
                                    </p>

                                    <h4 className="font-semibold text-slate-800">
                                        {doctor.qualification}
                                    </h4>
                                </div>


                                <div className="bg-slate-50 rounded-xl p-5 h-full">
                                    <p className="text-sm text-slate-500 mb-2">
                                        Experience
                                    </p>

                                    <h4 className="font-semibold text-slate-800">
                                        {doctor.experienceYears} Years
                                    </h4>
                                </div>

                            </div>


                            {/* Doctor Bio */}

                            <div className="mt-8">

                                <h3 className="text-xl font-bold text-slate-800 mb-3">
                                    About Doctor
                                </h3>

                                <p className="text-slate-600 leading-7">
                                    {doctor.bio}
                                </p>

                            </div>

                        </div>

                    </div>


                    {/* Consultation Information */}

                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 h-fit">

                        <h3 className="text-xl font-bold text-slate-800 mb-6">
                            Consultation Details
                        </h3>

                        <div className="bg-blue-50 rounded-xl p-5 mb-6">

                            <p className="text-sm text-slate-500 mb-2">
                                Consultation Fee
                            </p>

                            <h2 className="text-3xl font-bold text-blue-600">
                                ₹{doctor.consultationFee}
                            </h2>

                        </div>


                        <div className="space-y-5">

                            <div className="flex justify-between items-center border-b border-slate-100 pb-4">

                                <p className="text-slate-500 text-sm">
                                    Doctor
                                </p>

                                <p className="font-semibold text-slate-800">
                                    {doctor.user?.name}
                                </p>

                            </div>


                            <div className="flex justify-between items-center border-b border-slate-100 pb-4">

                                <p className="text-slate-500 text-sm">
                                    Department
                                </p>

                                <p className="font-semibold text-slate-800">
                                    {doctor.department?.name}
                                </p>

                            </div>


                            <div className="flex justify-between items-center">

                                <p className="text-slate-500 text-sm">
                                    Experience
                                </p>

                                <p className="font-semibold text-slate-800">
                                    {doctor.experienceYears} Years
                                </p>

                            </div>

                        </div>


                        <div className="mt-8 bg-slate-50 rounded-xl p-5">

                            <h3 className="text-lg font-bold text-slate-800 mb-3">
                                Book Appointment
                            </h3>

                            <p className="text-sm text-slate-600 mb-5">
                                Choose your preferred date and time to schedule an appointment with this doctor.
                            </p>

                            <Link
                                to={`/doctors/${id}/book`}
                                className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                            >
                                Book Appointment
                            </Link>

                        </div>

                    </div>

                    

                    

                </div>

                {/* Doctor Schedule */}

        
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mt-8">

        <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Doctor Availability
        </h2>

        <p className="text-slate-500 mb-6">
            Check the doctor's available days and consultation sessions.
        </p>

        {scheduleLoading ? (

            <p>Loading schedules...</p>

        ) : scheduleError ? (

            <p className="text-red-500">{scheduleError}</p>

        ) : schedules.length === 0 ? (

            <p className="text-slate-500">
                No schedules available.
            </p>

        ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 auto-rows-fr">

                {schedules.map((schedule)=>(

                    <div
                        key={schedule._id}
                        className="border border-slate-200 rounded-xl p-5 h-full flex flex-col"
                    >

                        <h3 className="font-bold text-lg text-slate-800">
                            {schedule.dayOfWeek}
                        </h3>

                        <p className={`text-sm font-medium mt-2 ${
                            schedule.isAvailable
                                ? "text-green-600"
                                : "text-red-500"
                        }`}>
                            {schedule.isAvailable ? "Available" : "Unavailable"}
                        </p>

                        <div className="mt-4 space-y-2">

                            {schedule.sessions.map((session,index)=>(

                                <div
                                key={index}
                                className="bg-slate-50 rounded-lg p-3 text-sm text-slate-600 flex justify-between items-center gap-2"
                            >
                                <span>
                                    {session.startingTime} - {session.endTime}
                                </span>

                                <span className="text-xs text-slate-400 whitespace-nowrap">
                                    {session.slotDuration} min slots
                                </span>
                            </div>

                            ))}

                        </div>

                    </div>

                ))}

            </div>

    )}

</div>

            </div>

        </div>

        
       

    )

}
export default DoctorsDetails;
