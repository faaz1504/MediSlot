import { useEffect, useState } from "react";
import api from "../services/api";

function Appointments() {

    const [appointments,setAppointments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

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

        //format appointment date..
        const formatDate = (date) => {

        return new Intl.DateTimeFormat("en-IN",{
            day:"numeric",
            month:"long",
            year:"numeric",
            timeZone:"UTC"
        }).format(new Date(date));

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

                {/* Appointment List */}

                {!error && appointments.length === 0 ? (

                    <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                        <h2 className="text-xl font-bold text-slate-800">
                            No Appointments Yet
                        </h2>

                        <p className="text-slate-500 mt-2">
                            You haven't booked any appointments yet.
                        </p>

                    </div>

                ) : (

                    !error && (

                        <div className="space-y-5">

                            {appointments.map((appointment)=>(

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