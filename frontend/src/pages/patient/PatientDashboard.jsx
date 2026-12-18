import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import api from "../../services/api";

function PatientDashboard() {

    const {user} = useSelector((state) => state.auth);

    const [appointments,setAppointments] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //fetch patient appointments..
    useEffect(() => {

        const fetchAppointments = async() => {

            try {

                const response = await api.get("/appointment/view-patient-appointments");

                setAppointments(response.data.appointment || []);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load dashboard details"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchAppointments();

    },[]);

    //current date and time..
    const indiaDateTime = new Intl.DateTimeFormat("en-GB",{
        timeZone:"Asia/Kolkata",
        year:"numeric",
        month:"2-digit",
        day:"2-digit",
        hour:"2-digit",
        minute:"2-digit",
        hourCycle:"h23"
    }).formatToParts(new Date());

    const currentDateTime = {};

    indiaDateTime.forEach((part) => {
        if(part.type !== "literal"){
            currentDateTime[part.type] = part.value;
        }
    });

    const today = `${currentDateTime.year}-${currentDateTime.month}-${currentDateTime.day}`;

    const currentMinutes =
        Number(currentDateTime.hour) * 60 +
        Number(currentDateTime.minute);

    //upcoming appointments..
    const upcomingAppointments = appointments.filter((appointment) => {

        if(
            appointment.status !== "pending" &&
            appointment.status !== "confirmed"
        ){
            return false;
        }

        const appointmentDate = new Date(appointment.appointmentDate)
            .toISOString().slice(0,10);

        const [hour,minute] = appointment.startingTime.split(":").map(Number);

        const appointmentMinutes = hour * 60 + minute;

        return appointmentDate > today ||
            (appointmentDate === today && appointmentMinutes > currentMinutes);

    }).sort((a,b) => {

        const firstDate = new Date(a.appointmentDate).getTime();
        const secondDate = new Date(b.appointmentDate).getTime();

        return firstDate - secondDate ||
            a.startingTime.localeCompare(b.startingTime);

    });

    //appointment statistics..
    const totalAppointments = appointments.length;

    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === "completed"
    ).length;

    const cancelledAppointments = appointments.filter(
        (appointment) => appointment.status === "cancelled"
    ).length;

    const formatDate = (date) => {

        return new Intl.DateTimeFormat("en-IN",{
            day:"numeric",
            month:"long",
            year:"numeric",
            timeZone:"UTC"
        }).format(new Date(date));

    };

    const nextAppointment = upcomingAppointments[0];

    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading dashboard...
                </h2>
            </div>
        );
    }

    return(

        <div className="min-h-screen bg-slate-50 py-8 sm:py-12 px-4 sm:px-6">

            <div className="max-w-6xl mx-auto">

                {/* Welcome Section */}

                <div className="mb-8">

                    <p className="text-blue-600 font-semibold text-sm uppercase tracking-wider">
                        MediSlot / Patient Dashboard
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        Welcome, {user?.name}
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Manage your appointments and healthcare activities.
                    </p>

                </div>

                {/* Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {/* Appointment Statistics */}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-full min-h-[130px] flex flex-col justify-between">

                        <p className="text-sm text-slate-500">
                            Total Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-3 tabular-nums">
                            {totalAppointments}
                        </h2>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Upcoming Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-3 tabular-nums">
                            {upcomingAppointments.length}
                        </h2>

                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">

                        <p className="text-sm text-slate-500">
                            Completed Appointments
                        </p>

                        <h2 className="text-3xl font-bold text-blue-600 mt-3 tabular-nums">
                            {completedAppointments}
                        </h2>

                    </div>

                </div>

                {/* Next Appointment */}

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-8">

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-5">

                        <h2 className="text-xl font-bold text-slate-800">
                            Next Appointment
                        </h2>

                        <Link
                            to="/appointments"
                            className="text-blue-600 font-semibold text-sm hover:text-blue-700"
                        >
                            View All Appointments →
                        </Link>

                    </div>

                    {nextAppointment ? (

                        <div className="bg-blue-50 rounded-xl p-5 sm:p-6">

                            <p className="text-blue-600 text-sm font-medium">
                                {nextAppointment.doctor?.department?.name}
                            </p>

                            <h3 className="text-xl sm:text-2xl font-bold text-slate-800 mt-2 break-words">
                                Dr. {nextAppointment.doctor?.user?.name}
                            </h3>

                            <p className="text-slate-500 text-sm mt-1">
                                {nextAppointment.doctor?.specialization}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

                                <div>

                                    <p className="text-sm text-slate-500">
                                        Appointment Date
                                    </p>

                                    <p className="font-semibold text-slate-800 mt-1">
                                        {formatDate(nextAppointment.appointmentDate)}
                                    </p>

                                </div>

                                <div>

                                    <p className="text-sm text-slate-500">
                                        Appointment Time
                                    </p>

                                    <p className="font-semibold text-slate-800 mt-1">
                                        {nextAppointment.startingTime} - {nextAppointment.endTime}
                                    </p>

                                </div>

                            </div>

                            <div className="mt-5">

                                <span className="bg-white text-blue-600 px-4 py-2 rounded-full text-sm font-semibold capitalize">
                                    {nextAppointment.status}
                                </span>

                            </div>

                        </div>

                    ) : (

                        <div className="bg-slate-50 rounded-xl p-6 text-center">

                            <h3 className="font-semibold text-slate-800">
                                No Upcoming Appointments
                            </h3>

                            <p className="text-sm text-slate-500 mt-2">
                                You don't have any upcoming appointments.
                            </p>

                        </div>

                    )}

                </div>

                {/* Quick Actions */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                    <Link
                        to="/doctors"
                        className="bg-blue-600 text-white rounded-2xl p-6 hover:bg-blue-700 transition-colors h-full min-h-[150px] flex flex-col justify-center"
                    >

                        <h3 className="text-xl font-bold">
                            Find Doctors
                        </h3>

                        <p className="text-blue-100 mt-2 text-sm">
                            Explore doctors and book your next appointment.
                        </p>

                    </Link>

                    <Link
                        to="/appointments"
                        className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-400 transition-colors"
                    >

                        <h3 className="text-xl font-bold text-slate-800">
                            My Appointments
                        </h3>

                        <p className="text-slate-500 mt-2 text-sm">
                            View, cancel and reschedule your appointments.
                        </p>

                    </Link>

                </div>

            </div>

        </div>

    )

}
export default PatientDashboard;