import { useEffect, useState } from "react";
import api from "../../services/api";

function DoctorAppointments (){

    const [appointments,setAppointments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    // filter..
    const [filter,setFilter] = useState("all");
    
    // update appointment..
    const [updateId,setUpdateId] = useState(null);
    const [actionError,setActionError] = useState("");
    const [actionSuccess,setActionSuccess] = useState("");

    useEffect(() =>{
 
        const fetchAppointments = async() =>{

            try {
                            
                const response = await api.get("/appointment/view-doctor-appointments");
                
                setAppointments(response.data.appointments || []);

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

    const formatDate = (date) => {

        return new Intl.DateTimeFormat("en-IN",{
            day:"numeric",
            month:"long",
            year:"numeric",
            timeZone:"UTC"
        }).format(new Date(date));

    };

    //filter appointments..

//filter appointments..

//filter appointments..

const filteredAppointments = appointments.filter((appointment) => {

    if(filter === "all"){
        return true;
    }

    return appointment.status?.toLowerCase() === filter;

});
    
    // update apppointment..
    const handleUpdateStatus = async(appointmentId,status) => {

        const action = status === "confirmed" ? "confirm" : "complete";

        const confirmAction = window.confirm(
            `Are you sure you want to ${action} this appointment?`
        );

        if(!confirmAction){
            return;
        }

        try {
            
            setUpdateId(appointmentId);
            setActionError("");
            setActionSuccess("");

            const response = await api.patch(
                `/appointment/update-appointment-status/${appointmentId}`,

                {
                    status
                }
            );

            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment._id === appointmentId
                        ? {...appointment,status:response.data.appointment.status}
                        : appointment
                )
            );

            setActionSuccess(
                response.data.message || "Appointment status updated successfully"
            );

        } catch(error) {
           
            setActionError(
                error.response?.data?.message || "Failed to update appointment status"
            );

        } finally {
            setUpdateId(null);
        }

        

    };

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
                        MediSlot / Doctor Appointments
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        My Appointments
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View your patient appointments and manage their status.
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

                    {["all","pending","confirmed","completed","cancelled"].map((status)=>(

                        <button
                            key={status}
                            type="button"
                            onClick={()=>setFilter(status)}
                            className={`px-5 py-2 rounded-lg font-semibold text-sm capitalize ${
                                filter === status
                                    ? "bg-blue-600 text-white"
                                    : "bg-white text-slate-600 border border-slate-200"
                            }`}
                        >
                            {status === "all" ? "All Appointments" : status}
                        </button>

                    ))}

                </div>

                {/* Action Messages */}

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

                {/* Appointment List */}

                {!error && filteredAppointments.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                        <h2 className="text-xl font-bold text-slate-800 capitalize">
                            No {filter === "all" ? "" : filter} appointments
                        </h2>

                        <p className="text-slate-500 mt-2">
                            No appointments found in this section.
                        </p>

                    </div>

                ) : (

                    <div className="space-y-5">

                        {filteredAppointments.map((appointment)=>(

                            <div
                                key={appointment._id}
                                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6"
                            >

                                {/* Patient Information */}

                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">

                                    <div>

                                        <p className="text-sm text-blue-600 font-medium">
                                            Patient Details
                                        </p>

                                        <h2 className="text-xl font-bold text-slate-800 mt-1">
                                            {appointment.patient?.name}
                                        </h2>

                                        <p className="text-slate-500 text-sm mt-1">
                                            {appointment.patient?.email}
                                        </p>

                                        <p className="text-slate-500 text-sm mt-1">
                                            {appointment.patient?.phone}
                                        </p>

                                    </div>

                                    <span className={`px-4 py-2 rounded-full text-sm font-semibold w-fit capitalize ${
                                        appointment.status === "cancelled"
                                            ? "bg-red-50 text-red-600"
                                            : appointment.status === "completed"
                                            ? "bg-green-50 text-green-600"
                                            : appointment.status === "confirmed"
                                            ? "bg-blue-50 text-blue-600"
                                            : "bg-yellow-50 text-yellow-600"
                                    }`}>
                                        {appointment.status}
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
                                            Appointment Day
                                        </p>

                                        <p className="font-semibold text-slate-800">
                                            {appointment.schedule?.dayOfWeek || "N/A"}
                                        </p>

                                    </div>

                                </div>

                                {/* Appointment Reason */}

                                <div className="mt-5 bg-slate-50 rounded-xl p-4">

                                    <p className="text-sm text-slate-500 mb-1">
                                        Reason for Appointment
                                    </p>

                                    <p className="text-slate-700">
                                        {appointment.reason}
                                    </p>

                                </div>

                                {/* Appointment Actions */}

                                {(appointment.status === "pending" ||
                                  appointment.status === "confirmed") && (

                                    <div className="mt-5 flex justify-end">

                                        <button
                                            type="button"
                                            onClick={() => handleUpdateStatus(
                                                appointment._id,
                                                    appointment.status === "pending"
                                                    ? "confirmed"
                                                    : "completed"
                                            )}
                                            disabled={updateId !== null}
                                            className={`px-5 py-2.5 rounded-lg font-semibold text-sm disabled:opacity-50 ${
                                                appointment.status === "pending"
                                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                                    : "bg-green-600 text-white hover:bg-green-700"
                                            }`}
                                        >
                                            {updateId === appointment._id
                                                ? "Updating..."
                                                : appointment.status === "pending"
                                                ? "Confirm Appointment"
                                                : "Mark as Completed"}
                                        </button>

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>

    )

};

export default DoctorAppointments;