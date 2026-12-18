import { useEffect, useState } from "react";
import api from "../../services/api";

function MySchedule(){

    

       const [doctor,setDoctor] = useState(null);
    const [schedules,setSchedules] = useState([]);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState("");

    //fetch my schedule..
    useEffect(() => {

        const fetchMySchedule = async() => {

            try {

                const response = await api.get("/schedule/my-schedules");

                setDoctor(response.data.doctor);
                setSchedules(response.data.schedules || []);

            } catch(error) {
                console.error(error);

                setError(
                    error.response?.data?.message || "Failed to load schedule"
                );

            } finally {
                setLoading(false);
            }

        };

        fetchMySchedule();

    },[]);

    if(loading){
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <h2 className="text-xl font-semibold text-blue-600">
                    Loading your schedule...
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
                        MediSlot / My Schedule
                    </p>

                    <h1 className="text-3xl font-bold text-slate-800 mt-2">
                        My Weekly Schedule
                    </h1>

                    <p className="text-slate-500 mt-2">
                        View your weekly availability and consultation sessions.
                    </p>

                </div>

                {/* Error */}

                {error && (

                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                        {error}
                    </div>

                )}

                {!error && doctor && (

                    <>

                        {/* Doctor Information */}

                        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 mb-8">

                            <h2 className="text-xl font-bold text-slate-800">
                                Dr. {doctor.user?.name}
                            </h2>

                            <p className="text-slate-500 mt-2">
                                {doctor.specialization}
                            </p>

                            <p className="text-sm text-slate-500 mt-1">
                                {doctor.department?.name}
                            </p>

                        </div>

                        {/* Schedule Count */}

                        <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">

                            <p className="text-sm text-slate-500">
                                Total Scheduled Days
                            </p>

                            <h2 className="text-3xl font-bold text-blue-600 mt-2">
                                {schedules.length}
                            </h2>

                        </div>

                        {/* Weekly Schedule */}

                        <div className="mb-6">

                            <h2 className="text-xl font-bold text-slate-800">
                                Weekly Availability
                            </h2>

                            <p className="text-slate-500 text-sm mt-2">
                                Your consultation days, sessions and slot durations.
                            </p>

                        </div>

                        {schedules.length === 0 ? (

                            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">

                                <h3 className="text-xl font-bold text-slate-800">
                                    No Schedule Found
                                </h3>

                                <p className="text-slate-500 mt-2">
                                    No weekly schedule has been assigned to you yet.
                                </p>

                            </div>

                        ) : (

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

                                {schedules.map((schedule)=>(

                                    <div
                                        key={schedule._id}
                                        className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6"
                                    >

                                        {/* Day and Availability */}

                                        <div className="flex justify-between items-center gap-3">

                                            <h3 className="text-xl font-bold text-slate-800">
                                                {schedule.dayOfWeek}
                                            </h3>

                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                schedule.isAvailable
                                                    ? "bg-green-50 text-green-600"
                                                    : "bg-red-50 text-red-600"
                                            }`}>
                                                {schedule.isAvailable ? "Available" : "Unavailable"}
                                            </span>

                                        </div>

                                        {/* Sessions */}

                                        <div className="mt-5">

                                            <h4 className="text-sm font-semibold text-slate-700 mb-3">
                                                Consultation Sessions
                                            </h4>

                                            {schedule.sessions?.length > 0 ? (

                                                <div className="space-y-3">

                                                    {schedule.sessions.map((session,index)=>(

                                                        <div
                                                            key={index}
                                                            className="bg-slate-50 rounded-xl p-4"
                                                        >

                                                            <p className="font-semibold text-slate-800">
                                                                {session.startingTime} - {session.endTime}
                                                            </p>

                                                            <p className="text-sm text-slate-500 mt-2">
                                                                Slot Duration: {session.slotDuration} minutes
                                                            </p>

                                                        </div>

                                                    ))}

                                                </div>

                                            ) : (

                                                <p className="text-sm text-slate-500">
                                                    No sessions configured.
                                                </p>

                                            )}

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                    </>

                )}

            </div>

        </div>

    )

}

export default MySchedule;