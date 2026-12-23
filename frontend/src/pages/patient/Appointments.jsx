import { useEffect, useState } from "react";
import api from "../../services/api";

function Appointments() {
    
    // appointment state...
    const [appointments,setAppointments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //filter appointments state..
    const [filter,setFilter] = useState("upcoming");

    //cancelling state..
    const [cancellingId,setCancellingId] = useState(null);
    const [actionError,setActionError] = useState("");
    const [actionSuccess,setActionSuccess] = useState("");

    //Reschedule states..
        const [reschedulingId,setReschedulingId] = useState(null);
        const [rescheduleDoctorId,setRescheduleDoctorId] = useState("");
        const [rescheduleDate,setRescheduleDate] = useState("");
        const [rescheduleSlots,setRescheduleSlots] = useState([]);
        const [selectedRescheduleSlot,setSelectedRescheduleSlot] = useState(null);
        const [rescheduleSchedule,setRescheduleSchedule] = useState("");
        const [rescheduleLoading,setRescheduleLoading] = useState(false);
        const [rescheduleError,setRescheduleError] = useState("");
        const [rescheduleMessage,setRescheduleMessage] = useState("");
        const [rescheduleSubmitting,setRescheduleSubmitting] = useState(false);

    

    //fetch patient appointments..
    useEffect(()=>{

        const fetchAppointments = async() =>{

            try {
                
                const response = await api.get("/appointment/view-patient-appointments");

                setAppointments(response.data.appointment || []);

            } catch (error) {
                 console.error(error);
   
                setError(
                    error.response?.data?.message || "Failed to load appointments"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchAppointments();


    },[]);

            // available slot fetch for reschedule
            useEffect(() =>{

                if(!reschedulingId || !rescheduleDoctorId || !rescheduleDate){

                    setRescheduleSlots([]);
                    setSelectedRescheduleSlot(null);
                    setRescheduleSchedule("");
                    setRescheduleLoading(false);
                    setRescheduleError("");
                    setRescheduleMessage("")
                    return;

                }

                let isActive = true;

                const fetchRescheduleSlots = async() =>{

                    try {
                        
                        setRescheduleLoading(true);
                        setRescheduleError("");
                        setRescheduleMessage("");
                        setRescheduleSlots([]);
                        setSelectedRescheduleSlot(null);
                        setRescheduleSchedule("");

                        const response = await api.get(`/appointment/available-slots/${rescheduleDoctorId}`,

                                {
                                    params:{
                                        date:rescheduleDate
                                    }
                                }

                        );

                        if(isActive){

                            const slots = response.data.availableSlots || [];

                            setRescheduleSlots(slots)
                            setRescheduleSchedule(response.data.schedule || "");

                            if(slots.length === 0) {
                            setRescheduleMessage(
                                response.data.message === "Available slots fetched successfully"
                                    ? "No available slots for this date."
                                    : response.data.message || "No available slots for this date."
                    );
                }

                        }

                    } catch (error) {
                        console.error(error);

                        if(isActive) {
                            setRescheduleError(
                                error.response?.data?.message || "Failed to load available slots"
                            );
                        }

                    }finally{
                         if(isActive) {
                            setRescheduleLoading(false);
                        }
                    }

                }  

                    fetchRescheduleSlots();
                        return ()=>{
                            isActive = false
                        }

            },[reschedulingId,rescheduleDoctorId,rescheduleDate])

        //format appointment date..
        const formatDate = (date) => {

        return new Intl.DateTimeFormat("en-IN",{
            day:"numeric",
            month:"long",
            year:"numeric",
            timeZone:"UTC"
        }).format(new Date(date));

    };

    //filtering appointment
    const filteredAppointments = appointments.filter((appointment) =>{

        if(filter === "upcoming"){
            return appointment.status === "pending" ||
                    appointment.status === "confirmed";
        }

        if(filter === "completed"){
            return appointment.status === "completed"
        }

        if(filter === "cancelled"){
            return appointment.status === "cancelled"
        }

    });

        //cancel appointment..
        const handleCancel = async(appointmentId)=>{

            const confirmCancel = window.confirm("Are you sure you want to cancel this appointment?");

            if(!confirmCancel){
                return;
            }

            try {
                
                setCancellingId(appointmentId);
                setActionError("")
                setActionSuccess("")

                const response = await api.patch(`/appointment/cancel-appointment/${appointmentId}`);

                setAppointments((previous) =>
                    previous.map((appointment) => 
                        appointment._id === appointmentId
                            ?{...appointment, status:"cancelled"}
                            :appointment
                )
            );

            setActionSuccess(response.data.message || "Appointment cancelled successfully");

            } catch (error) {
                
                console.error(error);

                setActionError(error.response?.data?.message || "failed to cancel appointment")

            } finally{
                setCancellingId(null)
            }

        }

        //reschedule handler..
        const handleOpenReschedule = (appointment)=>{

            if(reschedulingId === appointment._id){
                setReschedulingId(null);
                setRescheduleDoctorId("");
                setRescheduleDate("")
                setSelectedRescheduleSlot(null)
                setRescheduleError("")
                return;
            }

            setReschedulingId(appointment._id);
            setRescheduleDoctorId(appointment.doctor?._id || "");
            setRescheduleDate("")
            setRescheduleSlots([])
            setSelectedRescheduleSlot(null)
            setRescheduleSchedule("");
            setRescheduleError("");
            setRescheduleMessage("");
            setActionError("");

        };

        //Reschedule Appointment..
        const handleReschedule = async(appointmentId) =>{
            
            const confirmReschedule = window.confirm(
                "Are you sure you want to reschedule this appointment?"
            )

            if(!confirmReschedule){
                return;
            }

            try {
                
                setRescheduleSubmitting(true);
                setActionError("");
                setActionSuccess("");

                const response = await api.patch(
                    `/appointment/reschedule-appointment/${appointmentId}`,
                    {
                        schedule:rescheduleSchedule,
                        appointmentDate:rescheduleDate,
                        startingTime:selectedRescheduleSlot.startingTime
                    }
                
                );

                const updatedAppointment = response.data.appointment;

                setAppointments((previousAppointment) =>
                    previousAppointment.map((appointment) =>
                        appointment._id === appointment._id

                        ?{
                            ...appointment,
                            schedule:rescheduleSchedule,
                            appointmentDate:updatedAppointment.appointmentDate,
                            startingTime:selectedRescheduleSlot.startingTime,
                            endTime:selectedRescheduleSlot.endTime,
                            status:updatedAppointment.status
                        }

                        :appointment

                
                    )

                );


                setActionSuccess( response.data.message || "Appointment rescheduled successfully");

                setReschedulingId(null);
                setRescheduleDate("");
                setSelectedRescheduleSlot(null);
                setRescheduleSlots([]);
                setRescheduleSchedule("");

            } catch (error) {
                console.error(error);

                setActionError(
                    error.response?.data?.message || "Failed to reschedule appointment"
                );

            }finally{
                setRescheduleSubmitting(false);
            }

        }

            //current date..
            const currentDate = new Date();

            const today = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1)
                            .padStart(2,"0")}-${String(currentDate.getDate()).padStart(2,"0")}`;    

        
        if(loading){
             return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading appointments...
                </h2>
            </div>
             );
         }

    return(

        <div className="min-h-screen bg-slate-50 py-12 px-6">

            <div className="max-w-6xl mx-auto">

                {/* Page Heading */}

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / My Appointments
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        My Appointments
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View and manage your doctor appointments.
                    </p>

                </div>

                {/* Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {/* Appointment Count */}

                {!error && (

                    <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">

                        <p className="text-sm text-slate-500">
                            Total Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-2">
                            {appointments.length}
                        </h2>

                    </div>

                        

                )}

                        {/* Appointment Filters */}

                <div className="flex flex-wrap gap-3 mb-6">

                    <button
                        onClick={()=>setFilter("upcoming")}
                        className={`px-5 py-2 rounded-lg font-semibold border-blue-600 text-sm ${
                            filter === "upcoming"
                                ? "bg-blue-600 text-white"
                                : "bg-white text-slate-600 border border-slate-200 hover:border-blue-500 hover:text-blue-600"
                        }`}
                    >
                        Upcoming
                    </button>

                    <button
                        onClick={()=>setFilter("completed")}
                        className={`px-5 py-2 rounded-lg font-semibold text-sm ${
                            filter === "completed"
                                ? "bg-blue-600 text-white"
                                : "bg-white text-slate-600 border border-slate-200 hover:border-blue-500 hover:text-blue-600"
                        }`}
                    >
                        Completed
                    </button>

                    <button
                        onClick={()=>setFilter("cancelled")}
                        className={`px-5 py-2 rounded-lg font-semibold text-sm ${
                            filter === "cancelled"
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-slate-600 border border-slate-200 hover:border-blue-500 hover:text-blue-600"
                        }`}
                    >
                        Cancelled
                    </button>

                     {actionError && (

                        <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-5">
                            {actionError}
                        </div>

                    )}

                    {actionSuccess && (

                        <div className="bg-green-50 text-green-600 p-4 rounded-xl mb-5">
                            {actionSuccess}
                        </div>

                    )}

                </div>

                       

                {/* Appointment List */}

                {!error && filteredAppointments.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                        <h2 className="text-xl font-bold text-slate-800">
                            No {filter} appointments
                        </h2>

                        <p className="text-slate-500 mt-2">
                            You haven't booked any {filter} appointments yet.
                        </p>

                    </div>

                ) : (

                    !error && (

                        <div className="space-y-5">

                            {filteredAppointments.map((appointment)=>(

                                <div
                                    key={appointment._id}
                                    className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6"
                                >

                                    {/* Doctor Information */}

                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                                        <div>

                                            <p className="text-sm text-blue-600 font-medium">
                                                {appointment.doctor?.department?.name}
                                            </p>

                                            <h2 className="text-xl font-bold text-slate-800 mt-1">
                                                Dr. {appointment.doctor?.user?.name}
                                            </h2>

                                            <p className="text-slate-500 text-sm mt-1">
                                                {appointment.doctor?.specialization}
                                            </p>

                                        </div>

                                        <span className={`px-4 py-2 rounded-full text-sm font-semibold w-fit ${
                                            appointment.status?.toLowerCase() === "cancelled"
                                                ? "bg-red-50 text-red-600"
                                                : appointment.status?.toLowerCase() === "completed"
                                                ? "bg-green-50 text-green-600"
                                                : "bg-blue-50 text-blue-600"
                                        }`}>
                                            {appointment.status || "Status unavailable"}
                                        </span>

                                    </div>

                                    <div className="border-t border-slate-100 my-5"></div>

                                    {/* Appointment Details */}

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                                        <div>

                                            <p className="text-sm text-slate-500 mb-1">
                                                Appointment Date
                                            </p>

                                            <p className="font-semibold text-slate-800">
                                                {formatDate(appointment.appointmentDate)}
                                            </p>

                                        </div>

                                        <div>

                                            <p className="text-sm text-slate-500 mb-1">
                                                Appointment Time
                                            </p>

                                            <p className="font-semibold text-slate-800">
                                                {appointment.startingTime} - {appointment.endTime}
                                            </p>

                                        </div>

                                        <div>

                                            <p className="text-sm text-slate-500 mb-1">
                                                Consultation Fee
                                            </p>

                                            <p className="font-semibold text-slate-800">
                                                ₹{appointment.doctor?.consultationFee}
                                            </p>

                                        </div>

                                    </div>

                                    {/* Reason */}

                                    <div className="mt-5 bg-slate-50 rounded-xl p-4">

                                        <p className="text-sm text-slate-500 mb-1">
                                            Reason for Appointment
                                        </p>

                                        <p className="text-slate-700">
                                            {appointment.reason}
                                        </p>

                                    </div>

                            {(appointment.status === "pending" ||
                            appointment.status === "confirmed") && (

                                <>

                                    {/* Appointment Actions */}

                                    <div className="mt-5 flex flex-wrap justify-end gap-3">

                                        <button
                                            type="button"
                                            onClick={() => handleOpenReschedule(appointment)}
                                            disabled={cancellingId !== null || rescheduleSubmitting}
                                            className="px-5 py-2.5 bg-blue-50 text-blue-600 rounded-lg font-semibold text-sm hover:bg-blue-100 disabled:opacity-50"
                                        >
                                            {reschedulingId === appointment._id
                                                ? "Close Reschedule"
                                                : "Reschedule"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleCancel(appointment._id)}
                                            disabled={cancellingId !== null || rescheduleSubmitting}
                                            className="px-5 py-2.5 bg-red-50 text-red-600 rounded-lg font-semibold text-sm hover:bg-red-100 disabled:opacity-50"
                                        >
                                            {cancellingId === appointment._id
                                                ? "Cancelling..."
                                                : "Cancel Appointment"}
                                        </button>

                                    </div>

                                    {/* Reschedule Form */}

                                    {reschedulingId === appointment._id && (

                                        <div className="mt-6 border-t border-slate-100 pt-5">

                                            <h3 className="text-lg font-bold text-slate-800 mb-4">
                                                Reschedule Appointment
                                            </h3>

                                            <div className="mb-5">

                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Select New Appointment Date
                                                </label>

                                                <input
                                                    type="date"
                                                    min={today}
                                                    value={rescheduleDate}
                                                    onChange={(e) => setRescheduleDate(e.target.value)}
                                                    className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                                />

                                            </div>

                                            {/* Available Slots */}

                                            {rescheduleDate && (

                                                <div className="mb-5">

                                                    <h4 className="font-semibold text-slate-800 mb-3">
                                                        Available Time Slots
                                                    </h4>

                                                    {rescheduleLoading ? (

                                                        <p className="text-sm text-blue-600">
                                                            Loading available slots...
                                                        </p>

                                                    ) : rescheduleError ? (

                                                        <p className="text-sm text-red-500">
                                                            {rescheduleError}
                                                        </p>

                                                    ) : rescheduleSlots.length === 0 ? (

                                                        <p className="text-sm text-slate-500">
                                                            {rescheduleMessage || "No available slots for this date."}
                                                        </p>

                                                    ) : (

                                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

                                                            {rescheduleSlots.map((slot,index) => (

                                                                <button
                                                                    key={index}
                                                                    type="button"
                                                                    onClick={() => setSelectedRescheduleSlot(slot)}
                                                                    className={`border rounded-lg p-3 text-sm font-medium transition-colors ${
                                                                        selectedRescheduleSlot?.startingTime === slot.startingTime
                                                                            ? "bg-blue-600 text-white border-blue-600"
                                                                            : "bg-white text-slate-700 border-slate-200 hover:border-blue-500 hover:text-blue-600"
                                                                    }`}
                                                                >
                                                                    {slot.startingTime} - {slot.endTime}
                                                                </button>

                                                            ))}

                                                        </div>

                                                    )}

                                                </div>

                                            )}

                                {/* Selected Slot */}

                                {selectedRescheduleSlot && (

                                    <div className="bg-blue-50 rounded-xl p-4 mb-5">

                                        <p className="text-sm text-blue-700 font-medium">
                                            New Appointment Time
                                        </p>

                                        <p className="text-lg font-bold text-blue-800 mt-1">
                                            {selectedRescheduleSlot.startingTime} - {selectedRescheduleSlot.endTime}
                                        </p>

                                    </div>

                                )}

                                {/* Confirm Reschedule */}

                                <button
                                    type="button"
                                    onClick={() => handleReschedule(appointment._id)}
                                    disabled={
                                        !selectedRescheduleSlot ||
                                        !rescheduleSchedule ||
                                        rescheduleLoading ||
                                        rescheduleSubmitting
                                    }
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
                                >
                                    {rescheduleSubmitting
                                        ? "Rescheduling..."
                                        : "Confirm Reschedule"}
                                </button>

                            </div>

                        )}

                    </>

                )}

                                </div>

                            ))}

                        </div>

                    )

                )}

            </div>

        </div>


    )

}
export default Appointments;