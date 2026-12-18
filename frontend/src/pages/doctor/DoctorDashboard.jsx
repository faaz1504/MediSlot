import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api from "../../services/api";

function DoctorDashboard() {

    const {user} = useSelector((state) => state.auth);

    const [appointments,setAppointments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //fetch doctor appointments..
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

     const indiaParts = new Intl.DateTimeFormat("en-GB",{
        timeZone:"Asia/Kolkata",
        year:"numeric",
        month:"2-digit",
        day:"2-digit",
        hour:"2-digit",
        minute:"2-digit",
        hourCycle:"h23"
    }).formatToParts(new Date());

    const currentDateTime = {};

    indiaParts.forEach((part) => {
        if(part.type !== "literal"){
            currentDateTime[part.type] = part.value;
        }
    });

    const today = `${currentDateTime.year}-${currentDateTime.month}-${currentDateTime.day}`;

    const currentMinutes =
        Number(currentDateTime.hour) * 60 +
        Number(currentDateTime.minute);

    
        // get appointment date..
    const getAppontmentDate = (date) =>{
        return new Date(date).toISOString().slice(0,10);
    };

    // active appointment..
    const activeAppointment = appointments.filter((appointment) =>{
        return appointment.status === "pending" ||
                appointment.status === "confirmed" 
    });

    const todaysAppointments = activeAppointment.filter((appointment) =>{

        return getAppontmentDate(appointment.appointmentDate) === today;

    }).sort((a,b) => a.startingTime.localCompare(b.startingTime));

    const upcomingAppointments = activeAppointment.filter((appointment) =>{

        const appointmentDate = getAppontmentDate(appointment.appointmentDate);

        const [hour,minute] = appointment.startingTime.split(":").map(Number);

        const appointmentMinutes = hour * 60 + minute;

        return appointmentDate > today || 
        (appointmentDate === today && appointmentMinutes < currentMinutes);

    }).sort((a,b) =>{
        
        const firstDate = new Date(a.appointmentDate).getTime();
        const secondDate = new Date(b.appointmentDate).getTime();

        return firstDate - secondDate ||
            a.startingTime.localeCompare(b.startingTime);

    });

    //completed appointments..
    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === "completed"
    );

     //recent patient bookings..
    const recentAppointments = [...appointments].sort((a,b) => {

        const firstDate = new Date(a.createdAt || a.appointmentDate).getTime();
        const secondDate = new Date(b.createdAt || b.appointmentDate).getTime();

        return secondDate - firstDate;

    }).slice(0,5);

    //format date..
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
                    Loading doctor dashboard...
                </h2>
            </div>
        );
    }

    return(
        <div className="min-h-screen bg-slate-50 py-12 px-6">

            <div className="max-w-6xl mx-auto">

                {/* Welcome Section */}

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Doctor Dashboard
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Welcome, Dr. {user?.name}
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage your appointments and patient consultations.
                    </p>

                </div>

                {/* Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {/* Dashboard Statistics */}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Total Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-3">
                            {appointments.length}
                        </h2>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Today's Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-teal-600 mt-3">
                            {todaysAppointments.length}
                        </h2>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Upcoming Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-orange-600 mt-3">
                            {upcomingAppointments.length}
                        </h2>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Completed Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-green-600 mt-3">
                            {completedAppointments.length}
                        </h2>

                    </div>

                </div>

                {/* Today's Appointments */}

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-8">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-bold text-slate-800">
                            Today's Appointments
                        </h2>

                    </div>

                    {todaysAppointments.length === 0 ? (

                        <div className="bg-slate-50 rounded-xl p-6 text-center">

                            <p className="font-semibold text-slate-800">
                                No Appointments Today
                            </p>

                            <p className="text-sm text-slate-500 mt-2">
                                You don't have any appointments scheduled for today.
                            </p>

                        </div>

                    ) : (

                        <div className="space-y-4">

                            {todaysAppointments.map((appointment)=>(

                                <div
                                    key={appointment._id}
                                    className="bg-slate-50 rounded-xl p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
                                >

                                    <div>

                                        <h3 className="font-bold text-slate-800">
                                            {appointment.patient?.name}
                                        </h3>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {appointment.patient?.email}
                                        </p>

                                    </div>

                                    <div className="flex items-center gap-4">

                                        <p className="font-semibold text-blue-600">
                                            {appointment.startingTime} - {appointment.endTime}
                                        </p>

                                        <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-semibold capitalize">
                                            {appointment.status}
                                        </span>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

                {/* Upcoming Appointments */}

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-8">

                    <div className="flex justify-between items-center mb-5">

                        <h2 className="text-xl font-bold text-slate-800">
                            Upcoming Appointments
                        </h2>

                    </div>

                    {upcomingAppointments.length === 0 ? (

                        <p className="text-center text-slate-500 bg-slate-50 rounded-xl p-6">
                            No upcoming appointments.
                        </p>

                    ) : (

                        <div className="space-y-4">

                            {upcomingAppointments.slice(0,5).map((appointment)=>(

                                <div
                                    key={appointment._id}
                                    className="border border-slate-200 rounded-xl p-5"
                                >

                                    <div className="flex flex-col sm:flex-row sm:justify-between gap-3">

                                        <div>

                                            <h3 className="font-bold text-slate-800">
                                                {appointment.patient?.name}
                                            </h3>

                                            <p className="text-sm text-slate-500 mt-1">
                                                {appointment.patient?.email}
                                            </p>

                                        </div>

                                        <span className="text-sm font-semibold text-blue-600">
                                            {appointment.status}
                                        </span>

                                    </div>

                                    <div className="flex flex-wrap gap-5 mt-4 text-sm">

                                        <p className="text-slate-600">
                                            **Date:** {formatDate(appointment.appointmentDate)}
                                        </p>

                                        <p className="text-slate-600">
                                            **Time:** {appointment.startingTime} - {appointment.endTime}
                                        </p>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

                {/* Recent Patient Bookings */}

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">

                    <h2 className="text-xl font-bold text-slate-800 mb-5">
                        Recent Patient Bookings
                    </h2>

                    {recentAppointments.length === 0 ? (

                        <p className="text-center text-slate-500 bg-slate-50 rounded-xl p-6">
                            No patient bookings yet.
                        </p>

                    ) : (

                        <div className="space-y-4">

                            {recentAppointments.map((appointment)=>(

                                <div
                                    key={appointment._id}
                                    className="border-b border-slate-100 pb-4 last:border-0"
                                >

                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">

                                        <div>

                                            <h3 className="font-semibold text-slate-800">
                                                {appointment.patient?.name}
                                            </h3>

                                            <p className="text-sm text-slate-500 mt-1">
                                                {appointment.patient?.email}
                                            </p>

                                        </div>

                                        <div className="text-sm text-slate-600">

                                            {formatDate(appointment.appointmentDate)}

                                            <span className="mx-2">|</span>

                                            {appointment.startingTime}

                                        </div>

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
export default DoctorDashboard;